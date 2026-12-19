/**
 * Pure data helpers for SIBA NEWS (dsh-siba-news).
 * No filesystem, network or DSH imports: every function here is testable
 * with plain Node and can safely be reused by the host adapter.
 */
import { createHash } from "node:crypto";

export const INTERVAL_MS = 12 * 60 * 60 * 1000;
export const RETRY_MS = 30 * 60 * 1000;
export const MAX_AGE_DAYS = 45;
export const MAX_PER_IDOL = 4;
export const MAX_ITEMS = 80;

export const GROUP_INFO = [
  { gid: 10, code: "SNH48", raw: "SNH", name: "SNH48", feedGid: 1 },
  { gid: 20, code: "BEJ48", raw: "BEJ", name: "BEJ48", feedGid: 2 },
  { gid: 30, code: "GNZ48", raw: "GNZ", name: "GNZ48", feedGid: 3 },
  { gid: 50, code: "CKG48", raw: "CKG", name: "CKG48", feedGid: 5 },
  { gid: 60, code: "CGT48", raw: "CGT", name: "CGT48", feedGid: 6 },
  { gid: 40, code: "SHY48", raw: "SHY", name: "SHY48（历史）", feedGid: null },
  { gid: 70, code: "IDFT", raw: "IDFT", name: "IDFT", feedGid: null },
];
export const GROUP_BY_GID = new Map(GROUP_INFO.map((g) => [g.gid, g]));
export const TRACKED_GIDS = new Set(GROUP_INFO.map((g) => g.gid));
export const FEEDS = GROUP_INFO.filter((g) => g.feedGid);

export const SOURCE_DEFS = [
  { id: "bilibili", name: "B站", detail: "B站视频搜索（公开 UGC）" },
  { id: "toutiao", name: "今日头条", detail: "头条资讯搜索" },
  { id: "so360", name: "360资讯", detail: "360 全网资讯（补充新闻源）" },
  { id: "weibo", name: "微博", detail: "微博公开热榜（仅扫描成员命中）" },
  { id: "douyin", name: "抖音", detail: "抖音公开热榜（仅扫描成员命中）" },
];
export const SOURCE_NAME = Object.fromEntries(SOURCE_DEFS.map((s) => [s.id, s.name]));
const SOURCE_PRIORITY = ["so360", "toutiao", "bilibili", "weibo", "douyin"];

export const BUCKETS = [
  { id: "all", name: "全部动态" },
  { id: "active", name: "现役" },
  { id: "honor", name: "荣誉毕业" },
  { id: "alumni", name: "毕业档案" },
];

const HTML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Strip tags/entities and invisible characters from an upstream string. */
export function cleanText(value) {
  let s = value == null ? "" : String(value);
  s = s.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  s = s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, " ");
  s = s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, code) => {
    const k = code.toLowerCase();
    if (k.startsWith("#x")) { try { return String.fromCodePoint(parseInt(k.slice(2), 16)); } catch { return " "; } }
    if (k.startsWith("#")) { try { return String.fromCodePoint(parseInt(k.slice(1), 10)); } catch { return " "; } }
    return HTML_ENTITIES[k] ?? " ";
  });
  return s.replace(/[\u200b-\u200d\ufeff\u2060\u00ad]/g, "").replace(/\s+/g, " ").trim();
}

export function cleanTitle(value) {
  return cleanText(value).replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim().slice(0, 220);
}

/** Parses both cb({...}) and bare JSONP / JSON envelopes. */
export function parseJsonp(text) {
  const raw = String(text ?? "").trim();
  if (!raw) throw new Error("上游返回空响应");
  if (raw.startsWith("{") || raw.startsWith("[")) return JSON.parse(raw);
  const first = raw.indexOf("(");
  const last = raw.lastIndexOf(")");
  if (first < 0 || last <= first) throw new Error("上游不是有效的 JSONP");
  return JSON.parse(raw.slice(first + 1, last));
}

export function bigrams(s) {
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

export function dice(a, b) {
  const A = bigrams(a); const B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let overlap = 0;
  for (const x of A) if (B.has(x)) overlap++;
  return (2 * overlap) / (A.size + B.size);
}

export function normTitle(s) {
  return String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

export function hashId(s) {
  return createHash("sha1").update(String(s)).digest("hex").slice(0, 12);
}

export function safeUrl(value, fallback = "") {
  if (!value || typeof value !== "string") return fallback;
  let v = value.trim();
  if (v.startsWith("//")) v = "https:" + v;
  try {
    const u = new URL(v);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch { /* ignore */ }
  return fallback;
}

/* ---------------------------- roster ---------------------------------- */

const PREP_TIDS = new Set(["150", "210", "305", "510", "610"]);

const TEAM_GROUPS = ["SNH48", "BEJ48", "GNZ48", "CKG48", "CGT48", "SHY48", "IDFT"];
const TEAM_ALIASES = { S: "SII", N: "NII", H: "HII" };

/** "SNH48 · Team SII" — the label used by roster cards and drafts. */
export function teamCodeLabel(group, code) {
  return [group, code && code !== group ? `Team ${code}` : ""].filter(Boolean).join(" · ");
}

/**
 * Extract dated team assignments from the official member biography.
 * The official text contains both current teams and dissolved teams
 * (Team XII / Team H etc.), so this deliberately keeps every team it sees.
 */
export function extractTeamHistory(experience) {
  const source = String(experience ?? "").replace(/<br\s*\/?>/gi, "\n");
  const rows = [];
  const seen = new Set();
  for (const rawLine of source.split(/\r?\n/)) {
    const line = cleanText(rawLine);
    const dm = line.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\s+(.*)$/);
    if (!dm || !/Team/i.test(dm[4]) || !/(加入|升格|移籍|兼任|转至|调入|调任)/.test(dm[4])) continue;
    const rest = dm[4];
    const group = rest.match(new RegExp(`(${TEAM_GROUPS.join("|")})`, "i"))?.[1]?.toUpperCase();
    if (!group) continue;
    const paren = [...rest.matchAll(/[（(]\s*Team\s*([A-Za-z0-9]+)\s*[）)]/gi)];
    let rawCode = paren.length ? paren[paren.length - 1][1] : rest.match(/Team\s*([A-Za-z0-9]+)/i)?.[1];
    if (!rawCode) continue;
    rawCode = rawCode.toUpperCase();
    const team = group === "SNH48" && TEAM_ALIASES[rawCode] ? TEAM_ALIASES[rawCode] : rawCode;
    const date = `${dm[1]}-${String(dm[2]).padStart(2, "0")}-${String(dm[3]).padStart(2, "0")}`;
    const key = `${group}:${team}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      date, group, team, label: teamCodeLabel(group, team),
      action: rest.match(/加入|升格到?|移籍至?|兼任|转至|调入|调任/)?.[0] || "",
    });
  }
  return rows;
}

/** The official biography carries an explicit date on the graduation line. */
export function graduationDayFrom(experience) {
  const lines = String(experience ?? "").replace(/<br\s*\/?>/gi, "\n").split(/\r?\n/).map(cleanText).filter(Boolean);
  for (const pattern of [/荣誉毕业生/, /毕业/]) {
    for (const line of lines) {
      if (!pattern.test(line)) continue;
      const m = line.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/);
      if (m) return `${m[1]}-${String(m[2]).padStart(2, "0")}-${String(m[3]).padStart(2, "0")}`;
    }
  }
  return "";
}

/** Official all-members JSONP → normalized, de-identified-to-UI tracking roster. */
export function normalizeRoster(rows) {
  if (!Array.isArray(rows)) throw new Error("官方名册 rows 不是数组");
  const rawMembers = [];
  const seen = new Set();
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const sid = String(r.sid ?? "").trim();
    const gid = Number(r.gid);
    // Keep the whole official roster, including the IDFT trainee brand.
    if (!sid || seen.has(sid) || !TRACKED_GIDS.has(gid)) continue;
    const info = GROUP_BY_GID.get(gid);
    if (!info) continue;
    // Official JSONP uses short prefixes (SNH/BEJ/GNZ/CKG/CGT/SHY). Accept the
    // full code too so the adapter survives a harmless upstream spelling fix.
    const gname = String(r.gname ?? "").trim().toUpperCase();
    if (gname !== info.raw && gname !== info.code) continue;
    const sname = cleanText(r.sname);
    if (sname.length < 2) continue;
    const tid = String(r.tid ?? "").trim();
    const rawTeam = cleanText(r.tname);
    const tname = gid === 70 ? rawTeam.toUpperCase() : rawTeam;
    const status = String(r.status ?? "").trim();
    const honor = tid === "199" || tid === "399" || /荣誉毕业/.test(tname);
    const prep = !honor && status === "99" && (PREP_TIDS.has(tid) || /预备/.test(tname));
    // "active" is the whole current roster (regular members + trainees).
    // isPrep stays available for the UI badge and the schedule attribution.
    const bucket = honor ? "honor" : (status === "99" ? "active" : "alumni");
    const rawExperience = String(r.experience ?? "");
    const rawBirthday = cleanText(r.birth_day);
    const bm = rawBirthday.match(/^(\d{1,2})[.\-/月](\d{1,2})/);
    const birthday = bm ? `${String(bm[1]).padStart(2, "0")}-${String(bm[2]).padStart(2, "0")}` : rawBirthday;
    seen.add(sid);
    rawMembers.push({
      sid,
      name: sname,
      pinyin: cleanText(r.pinyin).toLowerCase(),
      nickname: cleanText(r.nickname),
      abbr: cleanText(r.abbr).toUpperCase(),
      gid,
      group: info.code,
      groupName: info.name,
      tid,
      team: tname,
      pname: cleanText(r.pname),
      status,
      bucket,
      bucketLabel: bucket === "honor" ? "荣誉毕业生" : bucket === "active" ? (prep ? `${tname || "预备生"} · 预备生` : (tname || "现役成员")) : "历届成员档案",
      isPrep: prep,
      joinDay: cleanText(r.join_day),
      birthday,
      zodiac: cleanText(r.star_sign_12),
      birthplace: cleanText(r.birth_place),
      height: cleanText(r.height),
      company: cleanText(r.company),
      graduationDay: graduationDayFrom(rawExperience),
      teamHistory: extractTeamHistory(rawExperience),
      hobby: cleanText(r.hobby),
      specialty: cleanText(r.speciality),
      ranking: Number(r.ranking) > 0 ? Number(r.ranking) : null,
      avatar: `https://www.snh48.com/images/member/zp_${encodeURIComponent(sid)}.jpg`,
      weiboUid: /^\d+$/.test(String(r.weibo_uid ?? "")) && String(r.weibo_uid) !== "0" ? String(r.weibo_uid) : "",
      pocketId: String(r.pocket_id ?? "") !== "0" ? String(r.pocket_id ?? "") : "",
      experience: cleanText(rawExperience.replace(/<br\s*\/?>/gi, "\n")).slice(0, 1400),
      phase: cleanText(r.phase ?? r.period ?? ""),
      affiliations: [{ sid, gid, group: info.code, team: tname, isPrep: prep, bucket }],
    });
  }
  // The official feed lists some members more than once while they hold a
  // concurrent post / 兼任. They are ONE person: merge by name, keep every
  // affiliation for team attribution, and prefer a current record as primary.
  const rank = { active: 0, honor: 1, alumni: 2 };
  const byName = new Map();
  for (const m of rawMembers) {
    const prev = byName.get(m.name);
    if (!prev) { byName.set(m.name, m); continue; }
    const merged = [...prev.affiliations];
    for (const a of m.affiliations) if (!merged.some((x) => x.sid === a.sid)) merged.push(a);
    const chooseNew = (rank[m.bucket] ?? 9) < (rank[prev.bucket] ?? 9);
    const primary = chooseNew ? { ...m } : { ...prev };
    primary.affiliations = merged;
    byName.set(m.name, primary);
  }
  const out = [...byName.values()].map(({ affiliations, ...m }) => {
    const activeAffiliations = affiliations.filter((a) => a.bucket === "active" && !a.isPrep && a.team);
    const currentTeams = [];
    const currentKeys = new Set();
    for (const a of activeAffiliations) {
      const code = a.group === "SNH48" && TEAM_ALIASES[a.team.toUpperCase()] ? TEAM_ALIASES[a.team.toUpperCase()] : a.team.toUpperCase();
      const key = `${a.group}:${code}`;
      if (currentKeys.has(key)) continue;
      currentKeys.add(key);
      currentTeams.push({ group: a.group, team: code, label: teamCodeLabel(a.group, code) });
    }
    const formerTeams = [];
    const formerKeys = new Set();
    for (const h of m.teamHistory || []) {
      const key = `${h.group}:${h.team}`;
      if (currentKeys.has(key) || formerKeys.has(key)) continue;
      formerKeys.add(key);
      formerTeams.push({ ...h });
    }
    return {
      ...m,
      graduated: m.bucket !== "active",
      alsoIn: affiliations.filter((a) => a.sid !== m.sid).map((a) => `${a.group}${a.team ? ` · ${a.team}` : ""}`),
      teamCodes: [...new Set(activeAffiliations.map((a) => a.team).filter(Boolean))],
      currentTeams,
      formerTeams,
    };
  });
  return out;
}

export function rosterStats(roster) {
  const counts = { total: roster.length, active: 0, prep: 0, honor: 0, alumni: 0, concurrent: 0, groups: {} };
  for (const m of roster) {
    counts[m.bucket] = (counts[m.bucket] || 0) + 1;
    if (m.isPrep) counts.prep++;
    if (m.alsoIn?.length) counts.concurrent++;
    const g = counts.groups[m.gid] || { code: m.group, total: 0, active: 0, prep: 0, honor: 0, alumni: 0 };
    g.total++;
    g[m.bucket]++;
    counts.groups[m.gid] = g;
  }
  return counts;
}

/* --------------------------- time parsing ------------------------------ */

const TZ_OFFSET = "+08:00";
function localDate(ts, now = Date.now()) {
  return new Date(Number(ts) + 8 * 3600e3).toISOString().slice(0, 10);
}

/** Extract epoch ms from numbers, unix seconds/ms, or Chinese/ISO display strings. */
export function parseTime(value, now = Date.now()) {
  if (value == null || value === "") return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value <= 0) return null;
    return value < 1e12 ? value * 1000 : value;
  }
  let s = cleanText(value).trim();
  if (!s) return null;
  if (/^\d{10}$/.test(s)) return Number(s) * 1000;
  if (/^\d{13}$/.test(s)) return Number(s);
  s = s.replace(/[年/]/g, "-").replace(/月/g, "-").replace(/日/g, " ");
  let m;
  if (/刚刚|刚才/.test(s)) return now;
  if ((m = s.match(/(\d+)\s*秒前/))) return now - Number(m[1]) * 1000;
  if ((m = s.match(/(\d+)\s*分钟前/))) return now - Number(m[1]) * 60e3;
  if ((m = s.match(/(\d+)\s*小时前/))) return now - Number(m[1]) * 3600e3;
  if ((m = s.match(/(\d+)\s*天前/))) return now - Number(m[1]) * 86400e3;
  if (s.includes("昨天")) {
    const hm = s.match(/(\d{1,2}):(\d{2})/);
    const base = Date.parse(`${localDate(now - 86400e3, now)}T${hm ? hm[1].padStart(2, "0") + ":" + hm[2] : "12:00"}:00${TZ_OFFSET}`);
    return Number.isFinite(base) ? base : now - 86400e3;
  }
  if (s.includes("前天")) return now - 2 * 86400e3;
  if (s.includes("今天")) {
    const hm = s.match(/(\d{1,2}):(\d{2})/);
    const base = Date.parse(`${localDate(now)}T${hm ? hm[1].padStart(2, "0") + ":" + hm[2] : "12:00"}:00${TZ_OFFSET}`);
    return Number.isFinite(base) ? base : now;
  }
  if ((m = s.match(/(\d{4})\s*-\s*(\d{1,2})\s*-\s*(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2}))?/))) {
    const iso = `${m[1]}-${String(m[2]).padStart(2, "0")}-${String(m[3]).padStart(2, "0")}T${m[4] ? m[4].padStart(2, "0") + ":" + m[5] : "12:00"}:00${TZ_OFFSET}`;
    const t = Date.parse(iso);
    return Number.isFinite(t) ? t : null;
  }
  if ((m = s.match(/(\d{1,2})\s*-\s*(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2}))?/))) {
    const y = Number(localDate(now, now).slice(0, 4));
    let iso = `${y}-${String(m[1]).padStart(2, "0")}-${String(m[2]).padStart(2, "0")}T${m[3] ? m[3].padStart(2, "0") + ":" + m[4] : "12:00"}:00${TZ_OFFSET}`;
    let t = Date.parse(iso);
    if (Number.isFinite(t) && t > now + 36 * 3600e3) {
      iso = `${y - 1}-${String(m[1]).padStart(2, "0")}-${String(m[2]).padStart(2, "0")}T${m[3] ? m[3].padStart(2, "0") + ":" + m[4] : "12:00"}:00${TZ_OFFSET}`;
      t = Date.parse(iso);
    }
    return Number.isFinite(t) ? t : null;
  }
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
}

/** Build an epoch for an official event's year + "MM.DD" + "HH:mm" in Asia/Shanghai. */
export function shanghaiTime(year, md, hhmm) {
  const mm = String(md ?? "").match(/(\d{1,2})\s*[.\-/月]\s*(\d{1,2})/);
  const hh = String(hhmm ?? "").match(/(\d{1,2}):(\d{2})/);
  if (!mm || !hh || !year) return null;
  return Date.parse(`${Number(year)}-${String(mm[1]).padStart(2, "0")}-${String(mm[2]).padStart(2, "0")}T${String(hh[1]).padStart(2, "0")}:${hh[2]}:00+08:00`) || null;
}

export function formatCN(ts) {
  if (!ts) return "";
  const d = new Date(Number(ts) + 8 * 3600e3);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

export function relativeTime(ts, now = Date.now()) {
  if (!ts) return "";
  const diff = Math.max(0, now - Number(ts));
  if (diff < 60e3) return "刚刚";
  if (diff < 3600e3) return `${Math.floor(diff / 60e3)} 分钟前`;
  if (diff < 86400e3) return `${Math.floor(diff / 3600e3)} 小时前`;
  if (diff < 7 * 86400e3) return `${Math.floor(diff / 86400e3)} 天前`;
  const d = new Date(Number(ts) + 8 * 3600e3);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

/* ------------------------- matching & filtering ------------------------ */

const SIBA_CONTEXT = /(?:SNH|GNZ|BEJ|CKG|CGT|SHY)\s*48|IDFT|丝芭|塞纳河|48系|SNH\s*GROUP|星梦剧院|丝芭传媒|总决选|总选举|年度金曲|金曲大赏|偶像团体|女团|小偶像|握手会|生日公演|MVP|《[^》]{1,24}》\s*公演/i;

export function hasSibaContext(text) {
  return SIBA_CONTEXT.test(String(text ?? ""));
}

export function buildNameIndex(roster) {
  const map = new Map();
  for (const m of roster) {
    const arr = map.get(m.name) || [];
    arr.push(m);
    map.set(m.name, arr);
  }
  return map;
}

const TEAM_PATTERNS = {
  SII: /Team\s*SII(?![A-Za-z])|\bSII\b/i,
  NII: /Team\s*NII(?![A-Za-z])|\bNII\b/i,
  HII: /Team\s*HII(?![A-Za-z])|\bHII\b/i,
  X: /Team\s*X(?![A-Za-z])|(?<![A-Za-z])X\s*队/i,
  NIII: /Team\s*NIII(?![A-Za-z])|\bNIII\b/i,
  B: /Team\s*B(?![A-Za-z])|(?<![A-Za-z])B\s*队/i,
  E: /Team\s*E(?![A-Za-z])|(?<![A-Za-z])E\s*队/i,
  J: /Team\s*J(?![A-Za-z])|(?<![A-Za-z])J\s*队/i,
  G: /Team\s*G(?![A-Za-z])|(?<![A-Za-z])G\s*队/i,
  Z: /Team\s*Z(?![A-Za-z])|(?<![A-Za-z])Z\s*队/i,
  K: /Team\s*K(?![A-Za-z])|(?<![A-Za-z])K\s*队/i,
  C: /Team\s*C(?![A-Za-z])|(?<![A-Za-z])C\s*队/i,
  CII: /Team\s*CII(?![A-Za-z])|\bCII\b/i,
  GII: /Team\s*GII(?![A-Za-z])|\bGII\b/i,
};
const GROUP_TEAM_SETS = {
  SNH48: ["SII", "NII", "HII", "X"],
  BEJ48: ["B", "E", "J"],
  GNZ48: ["G", "NIII", "Z"],
  CKG48: ["C", "K"],
  CGT48: ["CII", "GII"],
};

/** Find team codes named explicitly in a title/snippet. */
export function detectTeams(text) {
  const s = String(text ?? "");
  const found = [];
  for (const [code, re] of Object.entries(TEAM_PATTERNS)) if (re.test(s)) found.push(code);
  return found;
}

export function teamMatchesMember(text, member) {
  if (!member || !member.team) return false;
  const valid = GROUP_TEAM_SETS[member.group] || [];
  if (!valid.includes(member.team)) return false;
  return !!TEAM_PATTERNS[member.team]?.test(String(text ?? ""));
}

function disambiguate(options, haystack) {
  if (options.length === 1) return options[0];
  const text = String(haystack ?? "");
  let best = null; let bestScore = -1; let tied = false;
  for (const m of options) {
    let score = 0;
    if (text.includes(m.group)) score += 6;
    if (m.team && teamMatchesMember(text, m)) score += 4;
    if (m.bucket === "active" || m.bucket === "prep") score += 1;
    if (score > bestScore) { best = m; bestScore = score; tied = false; }
    else if (score === bestScore) tied = true;
  }
  return bestScore >= 4 && !tied ? best : null;
}

/**
 * Find roster members mentioned in text. Longest names win overlapping spans.
 * `context` is optional extra platform/query material (tags, search keyword).
 */
export function matchMembers(text, index, context = "") {
  let remaining = String(text ?? "");
  const hits = [];
  const names = [...index.keys()].filter((n) => n.length >= 2).sort((a, b) => b.length - a.length);
  for (const name of names) {
    let pos = remaining.indexOf(name);
    if (pos < 0) continue;
    const opts = index.get(name);
    const chosen = opts.length === 1 ? opts[0] : disambiguate(opts, text + " " + context);
    if (!chosen) continue;
    hits.push({ member: chosen, pos, name });
    while (pos >= 0) {
      remaining = remaining.slice(0, pos) + "\u0000".repeat(name.length) + remaining.slice(pos + name.length);
      pos = remaining.indexOf(name, pos + name.length);
    }
  }
  return hits.sort((a, b) => a.pos - b.pos);
}

const STRONG_AD = /(广告|商业推广|推广合作|软文|优惠券|优惠码|领券|抢券|满减|满赠|限时特惠|限时优惠|到手价|直播带货|带货榜|立即购买|点击购买|点击下单|下单立减|买一送一|招商加盟|兼职日结|加微信|私信咨询|稳赚|返现|代金券|免费领取|领红包|现金红包|新客专享|新人专享|专属优惠|下载APP领|邀请码|开户送|充值送|团购价|专属福利价|下单备注|咨询客服|保过班|包就业)/i;
const WEAK_AD_ACTION = /(领取|抢购|下单|购买|预约|注册|下载|扫码|报名|加入购物车|进群)/;
const WEAK_AD_COMMERCE = /(优惠|折扣|特价|包邮|赠品|0元|体验课|新用户|返利|低价|福利价|代金券)/;

export function isLikelyAd(text) {
  const s = String(text ?? "");
  if (STRONG_AD.test(s)) return true;
  return WEAK_AD_ACTION.test(s) && WEAK_AD_COMMERCE.test(s);
}

/** Does an upstream card actually belong to this tracked idol? */
export function classifyCandidate(raw, index, rosterBySid) {
  const title = raw.title;
  const context = [raw.excerpt, raw.tags, raw.author].filter(Boolean).join(" ");
  const titleHits = matchMembers(title, index);
  let hits = titleHits;
  // UGC search often returns a video about someone else because its
  // description/tag mentions the queried idol. Require the title to name the
  // idol on video platforms. Editorial sources may mention the idol in the
  // lead paragraph when the headline is about the group.
  if (!hits.length && raw.sourceId !== "bilibili" && raw.sourceId !== "weibo" && raw.sourceId !== "douyin") {
    const contextHits = matchMembers(context, index);
    if (contextHits.length && hasSibaContext(`${title} ${context}`)) hits = contextHits;
  }
  if (!hits.length) return null;
  const primary = hits[0];
  const member = primary.member || rosterBySid?.get(primary.member);
  if (!member) return null;
  const haystack = `${title} ${context}`;
  const query = String(raw.query || "");
  const irrelevantUgc = !titleHits.length && raw.sourceId === "bilibili";
  const contextOk = !irrelevantUgc && (
    raw.sourceId === "bilibili" || raw.sourceId === "weibo" || raw.sourceId === "douyin" ||
    hasSibaContext(haystack) || query === member.name || hits.length >= 2
  );
  if (!contextOk) return null;
  // Drop content whose headline is essentially just the idol's name or a
  // generic fandom word: there is nothing a reader can learn from it.
  if (isLowValueTitle(title, member)) return null;
  return { member, pos: primary.pos, matchedName: member.name };
}

const LOW_VALUE_TOKENS = ["snh48", "gnz48", "bej48", "ckg48", "cgt48", "丝芭", "塞纳河", "偶像", "女团", "公演", "直拍", "focus", "4k", "高清", "饭拍", "混剪", "安利", "剪辑", "切片", "cut", "合集", "直播", "录播", "vlog", "可爱", "漂亮", "美女", "舞台", "唱歌", "跳舞", "颜值", "神颜", "笑死", "泪目", "太好哭", "请多关照", "善意引导", "安利向", "心动", "名场面", "整活"].sort((a, b) => b.length - a.length);

/** True when removing the idol name leaves no meaningful headline. */
export function isLowValueTitle(title, member) {
  let rest = cleanTitle(title).replace(/[#＃]/g, " ");
  if (member?.name) rest = rest.split(member.name).join(" ");
  for (const name of ["SNH48", "GNZ48", "BEJ48", "CKG48", "CGT48"]) rest = rest.replace(new RegExp(name, "gi"), " ");
  rest = rest.replace(/[【】\[\]（）()《》<>“”"'‘’、，。.!！?？:：;；|｜_\-—~·\s/\\]+/g, " ").trim();
  if (!rest) return true;
  let generic = rest.replace(/\s+/g, "").toLowerCase();
  for (const token of LOW_VALUE_TOKENS) generic = generic.split(token).join("");
  if (!generic) return true;
  // Count meaningful characters (CJK, letters, digits), ignoring lone emoji.
  const meaningful = (rest.match(/[\p{L}\p{N}]/gu) || []).length;
  return meaningful < 4;
}

/** Recognise an explicit archive date in a repost title (e.g. 250812 / 2025年6月). */
export function titleArchiveDate(title) {
  const t = String(title ?? "");
  let m = t.match(/(?:^|[^\d])(20\d{2})[-/.年](\d{1,2})(?:[-/.月](\d{1,2}))?/);
  if (m) {
    const d = `${m[1]}-${String(m[2]).padStart(2, "0")}-${String(m[3] || 1).padStart(2, "0")}T00:00:00+08:00`;
    const v = Date.parse(d);
    if (Number.isFinite(v)) return v;
  }
  // Compact archive stamps appear both as YYYYMMDD (20260831) and YYMMDD.
  m = t.match(/(?:^|[^\d])(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[^\d]|$)/);
  if (m) {
    const v = Date.parse(`${m[1]}-${m[2]}-${m[3]}T00:00:00+08:00`);
    if (Number.isFinite(v)) return v;
  }
  m = t.match(/(?:^|[^\d])(2\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[^\d]|$)/);
  if (m) {
    const v = Date.parse(`20${m[1]}-${m[2]}-${m[3]}T00:00:00+08:00`);
    if (Number.isFinite(v)) return v;
  }
  return null;
}

/* ----------------------------- clustering ------------------------------ */

export function engagementScore(sources) {
  let best = 0;
  for (const s of sources) {
    const m = s.metrics || {};
    let v = 0;
    const lg = (n, w) => Math.log10(Math.max(0, Number(n) || 0) + 1) * w;
    if (s.id === "bilibili") v = lg(m.play, 11) + lg(m.like, 4) + lg(m.comment, 2);
    else if (s.id === "toutiao") v = lg(m.read, 11) + lg(m.digg, 4) + lg(m.comment, 2);
    else if (s.id === "weibo" || s.id === "douyin") v = lg(m.hotValue, 6);
    else if (s.id === "so360") v = 4;
    best = Math.max(best, v);
  }
  return best;
}

function sourceRank(id) { return SOURCE_PRIORITY.indexOf(id); }

function makeSource(c) {
  return { id: c.sourceId, name: SOURCE_NAME[c.sourceId] || c.sourceId, url: c.url, metrics: c.metrics || {}, author: c.author || "", rank: sourceRank(c.sourceId) };
}

function mergeInto(cluster, c) {
  // Prefer an editorial headline over UGC titles with hashtag noise.
  const curEd = cluster.sources.some((s) => s.id === "so360" || s.id === "toutiao");
  const newEd = c.sourceId === "so360" || c.sourceId === "toutiao";
  if ((newEd && !curEd) || (newEd === curEd && c.title.length > cluster.title.length)) {
    cluster.title = c.title;
    cluster.url = c.url;
  }
  if (c.excerpt && c.excerpt.length > cluster.excerpt.length) cluster.excerpt = c.excerpt.slice(0, 320);
  const existing = cluster.sources.find((s) => s.id === c.sourceId);
  if (existing) {
    if ((c.metrics?.play || 0) + (c.metrics?.read || 0) > (existing.metrics?.play || 0) + (existing.metrics?.read || 0)) {
      existing.url = c.url; existing.metrics = c.metrics || {}; existing.author = c.author || existing.author || "";
    }
  } else {
    cluster.sources.push(makeSource(c));
  }
  cluster.publishedAt = Math.max(cluster.publishedAt || 0, c.publishedAt || 0);
  cluster.foundAtMin = Math.min(cluster.foundAtMin || c.foundAt, c.foundAt || cluster.foundAtMin);
  cluster.variants.push(c.title);
}

/**
 * Merge the same story across platforms while keeping one primary idol per card.
 */
export function clusterCandidates(candidates, roster, now) {
  const bySid = new Map(roster.map((m) => [m.sid, m]));
  const clusters = [];
  // Process richer/older items first so editorial headline is retained.
  const ordered = [...candidates].sort((a, b) => (sourceRank(a.sourceId) - sourceRank(b.sourceId)) || ((a.publishedAt || 0) - (b.publishedAt || 0)));
  for (const c of ordered) {
    const norm = normTitle(c.title);
    if (norm.length < 4) continue;
    let hit = clusters.find((cl) =>
      cl.idolId === c.idolId && (
        cl.url && c.url && cl.url === c.url ||
        cl.norm === norm ||
        (cl.norm.length > 8 && norm.length > 8 && dice(cl.norm, norm) >= 0.64)
      ));
    if (!hit) {
      hit = {
        id: hashId(norm + c.idolId),
        norm,
        idolId: c.idolId,
        title: c.title,
        excerpt: c.excerpt || "",
        url: c.url,
        publishedAt: c.publishedAt || now,
        discoveredAt: c.foundAt || now,
        foundAtMin: c.foundAt || now,
        sources: [makeSource(c)],
        variants: [c.title],
        summary: "",
        summaryMode: "rule",
        metrics: c.metrics || {},
        score: 0,
      };
      clusters.push(hit);
    } else {
      mergeInto(hit, c);
    }
  }
  for (const cl of clusters) {
    cl.sources.sort((a, b) => a.rank - b.rank);
    const primary = cl.sources[0];
    cl.sourceId = primary.id;
    cl.sourceName = primary.name;
    cl.url = primary.url || cl.url;
    cl.metrics = primary.metrics || {};
    const ageH = Math.max(0, (now - cl.publishedAt) / 3600e3);
    cl.heatScore = Math.round((engagementScore(cl.sources) + Math.max(0, 48 - ageH * 0.45) + (cl.sources.length - 1) * 22) * 10) / 10;
    cl.score = cl.heatScore;
    if (!cl.excerpt || cl.excerpt.length < 8) cl.excerpt = "";
    cl.excerpt = cleanText(cl.excerpt).slice(0, 300);
  }
  // Coverage first: every idol with a relevant story receives at least one card.
  const picked = [];
  const perIdol = new Map();
  const byIdol = new Map();
  for (const cl of clusters) {
    if (!byIdol.has(cl.idolId)) byIdol.set(cl.idolId, []);
    byIdol.get(cl.idolId).push(cl);
  }
  const topPerIdol = [];
  for (const arr of byIdol.values()) {
    arr.sort((a, b) => b.score - a.score);
    topPerIdol.push(arr[0]);
  }
  topPerIdol.sort((a, b) => b.score - a.score);
  for (const cl of topPerIdol) {
    if (picked.length >= MAX_ITEMS) break;
    picked.push(cl); perIdol.set(cl.idolId, 1);
  }
  const rest = clusters.filter((cl) => !picked.includes(cl)).sort((a, b) => b.score - a.score);
  for (const cl of rest) {
    if (picked.length >= MAX_ITEMS) break;
    const n = perIdol.get(cl.idolId) || 0;
    if (n >= MAX_PER_IDOL) continue;
    picked.push(cl); perIdol.set(cl.idolId, n + 1);
  }
  return picked;
}

function fallbackSummary(cl) {
  const ex = cleanText(cl.excerpt);
  if (ex && ex.length >= 18 && !/^(点击|查看|详情|广告|推广)/.test(ex)) return ex.length > 108 ? ex.slice(0, 106) + "…" : ex;
  const t = cleanText(cl.title).replace(/^【[^】]+】\s*/, "");
  if (t.length <= 108) return /[。！？!?]$/.test(t) ? t : `${t}。`;
  return t.slice(0, 106) + "…";
}

export function prepareClusters(clusters) {
  return clusters.map((cl) => ({ ...cl, summary: fallbackSummary(cl), summaryMode: "rule", excerpt: cleanText(cl.excerpt).slice(0, 300) }));
}

export function applyAiResults(clusters, resultMap) {
  let dropped = 0;
  const kept = [];
  for (const cl of clusters) {
    const got = resultMap.get(cl.id);
    if (got?.skip) { dropped++; continue; }
    if (got?.summary) { cl.summary = got.summary; cl.summaryMode = "ai"; }
    kept.push(cl);
  }
  return { items: kept, dropped };
}

/* ------------------------------- groups -------------------------------- */

export function buildGroups(items, roster, performances = {}) {
  const bySid = new Map(roster.map((m) => [m.sid, m]));
  const map = new Map();
  for (const it of items) {
    let g = map.get(it.idolId);
    if (!g) {
      const m = bySid.get(it.idolId);
      if (!m) continue;
      g = {
        sid: m.sid, idol: { ...m },
        performance: performances[m.sid] || null,
        items: [], heat: 0, latestAt: 0,
      };
      map.set(m.sid, g);
    }
    g.items.push(it);
    g.heat += Number(it.score) || 0;
    g.latestAt = Math.max(g.latestAt, it.publishedAt || 0);
  }
  for (const g of map.values()) {
    g.items.sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0) || (b.score || 0) - (a.score || 0));
    g.heat = Math.round(g.heat * 10) / 10;
  }
  return [...map.values()].sort((a, b) => b.heat - a.heat || b.latestAt - a.latestAt);
}

/* ---------------------------- plain text ------------------------------- */

export function shortSummary(s, max = 118) {
  if (typeof s !== "string") return "";
  let t = cleanText(s).replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim();
  if (t.length > max) t = t.slice(0, max - 1).replace(/[，。、；：,.;:\s]+$/, "") + "…";
  return t;
}

export function plainTextFromDraft(draft) {
  const lines = [draft.title, `${formatCN(draft.generatedAt)} · SIBA NEWS 丝芭星闻`, "", draft.intro, ""];
  for (const sec of draft.sections || []) {
    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push(`【${sec.name}｜${sec.teamLabel}】`);
    if (sec.lead) lines.push(sec.lead);
    lines.push("");
    for (const st of sec.stories || []) {
      lines.push(`▍${st.title}`);
      if (st.summary) lines.push(st.summary);
      lines.push(`来源：${st.sources}`);
      if (st.url) lines.push(st.url);
      lines.push("");
    }
  }
  lines.push("━━━━━━━━━━━━━━━━━━━━");
  lines.push(draft.disclaimer || "");
  lines.push(draft.footer || `本期覆盖 ${draft.stats?.idols || 0} 位偶像 · ${draft.stats?.stories || 0} 条动态 · 第 ${draft.round || 0} 轮`);
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export const DISCLAIMER = "本文由 SIBA NEWS（丝芭星闻）基于公开信息与 AI 摘要自动整理，未独立采访或核实；标题摘要可能有偏差，以偶像/团体官方发布及原帖为准。";
