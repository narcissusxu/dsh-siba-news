/**
 * Official SNH48 GROUP upcoming events (api.snh48.com/getevents.php).
 * An event feed is not a per-member attendance list: only explicit named
 * member credits and explicit team credits are attributed to individuals.
 */
import { cleanText, detectTeams, matchMembers, shanghaiTime, parseTime } from "./core.js";

function splitLines(html) {
  return String(html ?? "")
    .replace(/<hr[^>]*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>|<\/div>|<\/li>/gi, "\n")
    .split(/\n+/)
    .map((x) => cleanText(x))
    .filter(Boolean);
}

function parseSegment(piece) {
  const fields = {};
  let lastKey = "";
  for (const line of splitLines(piece)) {
    const m = line.match(/^([^：:]{2,8})[：:]\s*(.*)$/);
    if (m) {
      lastKey = m[1].trim();
      fields[lastKey] = (fields[lastKey] ? fields[lastKey] + " " : "") + m[2].trim();
    } else if (lastKey) {
      fields[lastKey] += " " + line;
    } else {
      fields["活动内容"] = (fields["活动内容"] ? fields["活动内容"] + " " : "") + line;
    }
  }
  return fields;
}

function pick(fields, labels) {
  for (const k of labels) {
    const val = Object.entries(fields).find(([key]) => key === k || key.includes(k))?.[1];
    if (val && String(val).trim()) return cleanText(val);
  }
  return "";
}

/**
 * @param {Record<string, any[]>} feeds keyed by official API gid ("1","2","3","5","6")
 * @param {Array<{gid:number, code:string, feedGid:number}>} feedDefs
 */
export function normalizeSessions(feeds, feedDefs, now = Date.now()) {
  const sessions = [];
  for (const def of feedDefs) {
    const list = feeds?.[String(def.feedGid)];
    if (!Array.isArray(list)) continue;
    for (const ev of list) {
      if (!ev || typeof ev !== "object") continue;
      const html = String(ev.content ?? "");
      // Split on <hr> only for the session bodies; <br> separates fields.
      const pieces = html.split(/<hr[^>]*>/i).map((x) => x.trim()).filter((x) => cleanText(x));
      const clocks = [ev.clock1, ev.clock2].map((x) => String(x ?? "").trim()).filter(Boolean);
      const parts = pieces.length ? pieces : [""];
      const limit = Math.max(1, Math.min(parts.length, 3));
      for (let i = 0; i < limit; i++) {
        const fields = parseSegment(parts[i] || "");
        const clock = clocks[i] || clocks[0] || "";
        const fallbackStart = (Number(ev.add_time) || 0) > 0 ? Number(ev.add_time) * 1000 : parseTime(ev.add_time, now);
        const startAt = shanghaiTime(ev.year, ev.time, clock) || (i === 0 ? fallbackStart : (fallbackStart ? fallbackStart + i * 3 * 3600e3 : null));
        const title = pick(fields, ["演出内容", "活动内容"]) || cleanText(ev.title) || "官方演出";
        const participants = pick(fields, ["参与成员", "出演成员", "演出阵容"]);
        const venue = pick(fields, ["活动地址", "演出地点", "活动地点", "活动平台", "演出场馆", "地点"]);
        if (!startAt) continue;
        const teamCodes = detectTeams(`${title} ${participants}`);
        sessions.push({
          id: `${def.feedGid}:${ev.title}:${i}:${startAt}`,
          groupCode: def.code,
          gid: def.gid,
          feedGid: def.feedGid,
          title,
          startAt,
          clock,
          venue,
          participants,
          teamCodes,
          icon: cleanText(ev.icon),
          activityType: cleanText(ev.title),
        });
      }
    }
  }
  sessions.sort((a, b) => a.startAt - b.startAt || a.title.localeCompare(b.title));
  return sessions;
}

export function formatEventTime(startAt) {
  const d = new Date(Number(startAt) + 8 * 3600e3);
  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${days[d.getUTCDay()]} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

/**
 * Assign the next official session to each member.
 * - Named in a title/content participant field → personal schedule.
 * - Explicit team token on the event → that team's current members.
 * A generic group name (or an unnamed sub-unit) is NOT proof that every
 * member attends. Such events stay in the official calendar only. Alumni are
 * never assigned team events retroactively. Concurrent members match any of
 * their active affiliations.
 */
export function buildPerformances(roster, sessions, index, now = Date.now()) {
  // No end time is exposed upstream. Only start times not older than 15 min
  // are treated as upcoming/ongoing; a morning session must not shadow the
  // same member's evening team theatre slot.
  const upcoming = sessions.filter((s) => s.startAt >= now - 15 * 60e3).slice(0, 120);
  const enriched = upcoming.map((s) => {
    const hits = [...matchMembers(s.title, index), ...matchMembers(s.participants, index)];
    return { ...s, directIds: new Set(hits.map((h) => h.member.sid)) };
  });
  const perf = {};
  for (const m of roster) {
    const isCurrent = m.bucket === "active";
    const teams = Array.isArray(m.teamCodes) && m.teamCodes.length ? m.teamCodes : (m.team ? [m.team] : []);
    for (const s of enriched) {
      let kind = null;
      if (s.directIds.has(m.sid)) kind = "personal";
      else if (isCurrent && teams.some((t) => s.teamCodes.includes(t))) kind = "team";
      if (!kind) continue;
      perf[m.sid] = {
        kind,
        label: kind === "personal" ? "点名行程" : "队伍行程",
        title: s.title,
        startAt: s.startAt,
        timeText: formatEventTime(s.startAt),
        venue: s.venue || "",
        groupCode: s.groupCode,
        teamCodes: s.teamCodes,
      };
      break;
    }
  }
  return { performances: perf, events: enriched.map(({ directIds, ...rest }) => ({ ...rest, directCount: directIds.size })) };
}
