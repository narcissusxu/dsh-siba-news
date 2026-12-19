import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  cleanText, cleanTitle, parseJsonp, safeUrl, normTitle, hashId,
  normalizeRoster, rosterStats, parseTime, formatCN, relativeTime,
  hasSibaContext, buildNameIndex, detectTeams, matchMembers, teamMatchesMember,
  isLikelyAd, classifyCandidate, isLowValueTitle, titleArchiveDate,
  engagementScore, clusterCandidates, prepareClusters, applyAiResults,
  buildGroups, shortSummary, plainTextFromDraft, INTERVAL_MS, MAX_PER_IDOL, MAX_ITEMS,
} from "./lib/core.js";
import { normalizeSessions, formatEventTime, buildPerformances } from "./lib/performances.js";
import {
  MEMBER_SOURCES, MEMBER_TTL_MS, MEMBER_MAX_AGE_MS, resolveMember, collectMemberItems,
  mergeMemberReports, isLowValueMemberTitle, hasPublicPersonContext,
  templateMemberDraft, plainTextForMemberDraft, memberPromptPayload,
} from "./lib/member-news.js";
import { __test as hostTest } from "./index.js";

const row = (over = {}) => ({
  sid: "10001", gname: "SNH", gid: "10", sname: "测试甲", pinyin: "ceshijia", nickname: "小甲",
  tid: "101", tname: "SII", status: "99", ranking: "3", join_day: "2024-01-01",
  experience: "第一行<br>第二行", avatar: "ignored", weibo_uid: "12345", pocket_id: "0", ...over,
});

function fixtureRoster() {
  return normalizeRoster([
    row({ sid: "10001", sname: "柏欣妤", pinyin: "bai xinyu", tid: "102", tname: "NII" }),
    row({ sid: "10002", sname: "朱怡欣", pinyin: "zhu yixin", tid: "102", tname: "NII" }),
    row({ sid: "30002", gid: "30", gname: "GNZ", sname: "朱怡欣", tid: "303", tname: "Z" }),
    row({ sid: "10003", sname: "袁一琦", pinyin: "yuan yiqi", tid: "199", tname: "荣誉毕业生", status: "98" }),
    row({ sid: "30003", gid: "30", gname: "GNZ", sname: "陈淑钰", tid: "302", tname: "G" }),
    row({ sid: "50001", gid: "50", gname: "CKG", sname: "何馨曼", tid: "510", tname: "K预备生" }),
    row({ sid: "20001", gid: "20", gname: "BEJ", sname: "朱虹蓉", tid: "202", tname: "E" }),
    row({ sid: "10004", sname: "朱虹蓉", tid: "104", tname: "X" }),
    row({ sid: "60001", gid: "60", gname: "CGT", sname: "齐灵泉", tid: "611", tname: "CII" }),
    row({ sid: "40001", gid: "40", gname: "SHY", sname: "历史成员", status: "98", tid: "402", tname: "SIII" }),
    row({ sid: "70091", gid: "70", gname: "IDFT", sname: "朱燕", pinyin: "zhu yan", nickname: "老干部", pname: "SNH48 测试生", tid: "701", tname: "idft", status: "99", join_day: "2016-10-29", birth_day: "08.20", star_sign_12: "狮子座" }),
    row({ sid: "70001", gid: "70", gname: "IGF", sname: "不应收录" }),
  ]);
}

test("文本清洗、JSONP、URL 与标题归一化", () => {
  assert.equal(cleanText("<b>标题</b> &amp; 话题\u200b"), "标题 & 话题");
  assert.equal(cleanTitle("  “引号”  "), "引号");
  assert.equal(parseJsonp('cb({"rows":[1,2]})').rows.length, 2);
  assert.deepEqual(parseJsonp('{"ok":true}'), { ok: true });
  assert.throws(() => parseJsonp(""), /空响应/);
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("//example.com/a"), "https://example.com/a");
  assert.equal(normTitle("【柏欣妤】Live! 2026"), "柏欣妤live2026");
  assert.equal(hashId("same").length, 12);
});

test("官方名册：保留 IDFT、过滤未知代称，识别现役/预备/荣誉/档案并合并兼任", () => {
  const roster = fixtureRoster();
  assert.equal(roster.length, 9);
  const byName = new Map(roster.map((m) => [m.name, m]));
  assert.equal(byName.get("柏欣妤").bucket, "active");
  assert.equal(byName.get("柏欣妤").ranking, 3);
  assert.equal(byName.get("柏欣妤").experience, "第一行 第二行");
  assert.equal(byName.get("柏欣妤").pinyin, "bai xinyu");
  assert.deepEqual(byName.get("柏欣妤").teamCodes, ["NII"]);
  assert.equal(byName.get("何馨曼").bucket, "active");
  assert.equal(byName.get("何馨曼").isPrep, true);
  assert.deepEqual(byName.get("何馨曼").teamCodes, []);
  assert.equal(byName.get("袁一琦").bucket, "honor");
  assert.equal(byName.get("历史成员").bucket, "alumni");
  assert.equal(byName.has("不应收录"), false);
  const idft = byName.get("朱燕");
  assert.equal(idft.group, "IDFT");
  assert.equal(idft.bucket, "active");
  assert.equal(idft.isPrep, false);
  assert.equal(idft.team, "IDFT");
  assert.equal(idft.nickname, "老干部");
  assert.equal(idft.birthday, "08-20");
  assert.equal(idft.joinDay, "2016-10-29");
  assert.deepEqual(idft.currentTeams.map((t) => t.label), ["IDFT"], "IDFT 不再拼成 Team IDFT");

  // 兼任 = 同一位成员的两条官方档案，不是两个人。
  const zhu = byName.get("朱怡欣");
  assert.equal(roster.filter((m) => m.name === "朱怡欣").length, 1);
  assert.equal(zhu.sid, "10002");
  assert.deepEqual(zhu.teamCodes.sort(), ["NII", "Z"]);
  assert.equal(zhu.alsoIn.length, 1);
  const hong = byName.get("朱虹蓉");
  assert.equal(hong.sid, "20001", "同等现役档案中保持官方名册先后顺序");
  assert.deepEqual(hong.teamCodes.sort(), ["E", "X"]);
  const stats = rosterStats(roster);
  assert.equal(stats.total, 9);
  assert.equal(stats.active, 7);
  assert.equal(stats.prep, 1);
  assert.equal(stats.honor, 1);
  assert.equal(stats.alumni, 1);
  assert.equal(stats.concurrent, 2);
  assert.equal(stats.groups[60].total, 1);
  assert.equal(stats.groups[70].active, 1);
  assert.equal(stats.groups[70].code, "IDFT");
  assert.throws(() => normalizeRoster(null), /不是数组/);
});

test("时间解析：相对时间、东八区与官方紧凑归档日期", () => {
  const now = Date.parse("2026-12-19T16:00:00+08:00");
  assert.equal(parseTime("刚刚", now), now);
  assert.equal(parseTime("3小时前", now), now - 3 * 3600e3);
  assert.equal(parseTime("2026-12-19 15:30", now), Date.parse("2026-12-19T15:30:00+08:00"));
  assert.equal(parseTime(1766100000000, now), 1766100000000);
  assert.equal(parseTime(1766100000, now), 1766100000000);
  assert.equal(formatCN(Date.parse("2026-12-19T16:05:00+08:00")), "2026-12-19 16:05");
  assert.equal(relativeTime(now - 2 * 3600e3, now), "2 小时前");
  assert.equal(titleArchiveDate("齐灵泉 20260831 公演直拍"), Date.parse("2026-08-31T00:00:00+08:00"));
  assert.equal(titleArchiveDate("存档 250812"), Date.parse("2025-08-12T00:00:00+08:00"));
  assert.equal(titleArchiveDate("2026年6月旧档案"), Date.parse("2026-06-01T00:00:00+08:00"));
  assert.equal(titleArchiveDate("柏欣妤 20261220 新舞台"), Date.parse("2026-12-20T00:00:00+08:00"));
  assert.equal(titleArchiveDate("柏欣妤全新舞台"), null);
});

test("推广识别：拦截带货与引流，普通演出/官方宣传保留", () => {
  for (const s of ["限时优惠！下单立减100元", "新用户注册领取优惠券", "兼职日结加微信", "直播带货链接"]) {
    assert.equal(isLikelyAd(s), true, s);
  }
  for (const s of ["丝芭传媒发布年度片单", "柏欣妤生日公演预告", "朱怡欣新舞台直拍", "SNH48 GROUP 总决选启动"]) {
    assert.equal(isLikelyAd(s), false, s);
  }
});

test("成员匹配与归类：标题点名优先，跨平台仍要求丝芭语境，过滤同名与低信息标题", () => {
  const roster = fixtureRoster();
  const index = buildNameIndex(roster);
  const bySid = new Map(roster.map((m) => [m.sid, m]));
  const base = { title: "柏欣妤《Whisper》舞台直拍", excerpt: "20261218 剧场", tags: "", author: "粉丝", sourceId: "bilibili", url: "https://example.test/v1", publishedAt: 1 };
  assert.equal(classifyCandidate(base, index, bySid).member.sid, "10001");
  // UGC 仅在摘要/标签里出现名字：不能把别人的视频算到该成员名下。
  assert.equal(classifyCandidate({ ...base, title: "本周精彩舞台混剪", excerpt: "包含柏欣妤的镜头" }, index, bySid), null);
  // 同名公众人物：无丝芭语境时应拒绝。
  assert.equal(classifyCandidate({ ...base, sourceId: "toutiao", title: "朱怡欣分享早餐做法" }, index, bySid), null);
  // 编辑稿正文点名、且具备丝芭语境可以保留。
  const editorial = classifyCandidate({ ...base, sourceId: "toutiao", title: "丝芭传媒公布冬季企划", excerpt: "旗下成员柏欣妤将参与新舞台。" }, index, bySid);
  assert.equal(editorial?.member.sid, "10001");
  // 兼任档案在遇到队伍字样时仍匹配同一位成员。
  assert.equal(matchMembers("Team Z 朱怡欣《Zenith》", index)[0].member.name, "朱怡欣");
  assert.equal(detectTeams("Team NII 与 Team Z 联合公演").includes("NII"), true);
  assert.equal(teamMatchesMember("Team NII 公演", bySid.get("10002")), true);
  assert.equal(teamMatchesMember("Team Z 公演", bySid.get("10002")), false, "队伍匹配以该档案的团内队伍为准");
  assert.equal(hasSibaContext("SNH48 GROUP 年度青春盛典"), true);
  assert.equal(isLowValueTitle("【柏欣妤】", bySid.get("10001")), true);
  assert.equal(isLowValueTitle("【柏欣妤】直拍 高清", bySid.get("10001")), true);
  assert.equal(isLowValueTitle("柏欣妤《Whisper》舞台直拍", bySid.get("10001")), false);
});

test("跨平台去重、热度与多样性：每条只归一位偶像，优先覆盖再限每人四条", () => {
  const roster = fixtureRoster();
  const now = Date.parse("2026-12-19T16:00:00+08:00");
  const base = { excerpt: "", foundAt: now, publishedAt: now - 3600e3, metrics: {}, tags: "", author: "" };
  const a = { ...base, title: "柏欣妤《Whisper》生日公演直拍", idolId: "10001", sourceId: "bilibili", url: "https://example.test/b", metrics: { play: 2000 } };
  const b = { ...base, title: a.title, idolId: "10001", sourceId: "toutiao", url: "https://example.test/t", metrics: { read: 3000 } };
  assert.ok(engagementScore([{ id: "bilibili", metrics: { play: 100, like: 10 } }]) > 0);
  const merged = clusterCandidates([a, b], roster, now);
  assert.equal(merged.length, 1, "同一事件跨平台只保留一张卡");
  assert.equal(merged[0].idolId, "10001");
  assert.equal(merged[0].sources.length, 2);
  assert.equal(merged[0].sourceName, "今日头条", "编辑来源优先作为主入口");
  assert.deepEqual(merged[0].sources.map((s) => s.name).sort(), ["B站", "今日头条"]);

  // 用互不相同的长尾确保构造出 125 条独立候选（5 位偶像 × 25 条）。
  const candidates = [];
  for (let idolIndex = 0; idolIndex < 5; idolIndex++) {
    const member = roster[idolIndex];
    for (let j = 0; j < 25; j++) {
      const code = `${idolIndex}-${j}`;
      const uniqueTail = hashId(`a-${code}`) + hashId(`b-${code}`) + hashId(`c-${code}`);
      candidates.push({
        ...base, idolId: member.sid, title: `${member.name} 现场直击 ${uniqueTail}`, sourceId: "bilibili",
        url: `https://example.test/${idolIndex}/${j}`, publishedAt: now - (idolIndex * 30 + j) * 60e3, foundAt: now,
        metrics: { play: 100 + idolIndex * 20 + j },
      });
    }
  }
  const picked = clusterCandidates(candidates, roster, now);
  assert.ok(picked.length <= MAX_ITEMS);
  assert.equal(picked.length, 5 * MAX_PER_IDOL, "应包含每人首条之外的追加内容，并触及每人上限");
  const perIdol = new Map();
  for (const c of picked) perIdol.set(c.idolId, (perIdol.get(c.idolId) || 0) + 1);
  assert.equal(perIdol.size, 5, "有动态的偶像全部至少保留一条");
  for (const n of perIdol.values()) assert.equal(n, MAX_PER_IDOL, `每人 ${n} 条`);
  const prepared = prepareClusters(picked);
  assert.ok(prepared.every((c) => c.summary && c.summaryMode === "rule"));

  const aiMap = new Map([[prepared[0].id, { skip: false, summary: "AI 梳理摘要" }], [prepared[1].id, { skip: true }]]);
  const after = applyAiResults(prepared.map((c) => ({ ...c })), aiMap);
  assert.equal(after.dropped, 1);
  assert.equal(after.items[0].summaryMode, "ai");
  assert.equal(after.items[0].summary, "AI 梳理摘要");
});

test("官方日程解析：HTML 字段分段、双时钟、明确点名与队伍归属", () => {
  const now = Date.parse("2026-12-19T09:00:00+08:00");
  const feeds = {
    "1": [{
      title: "公演", year: "2026", time: "12.20", clock1: "10:00", clock2: "19:30",
      content: "<p>演出内容：Team NII 《Whisper》公演</p><br><p>参与成员：柏欣妤</p><br><p>演出地点：星梦剧院</p><hr><p>演出内容：SNH48 TEAM Z 《Zenith》公演</p><br><p>演出地点：广州星梦剧院</p>",
    }, {
      title: "已结束行程", year: "2026", time: "12.18", clock1: "19:30", content: "活动内容：柏欣妤生日见面会",
    }],
  };
  const sessions = normalizeSessions(feeds, [{ gid: 10, code: "SNH48", feedGid: 1 }], now);
  assert.equal(sessions.length, 3);
  const whisper = sessions.find((s) => s.title.includes("Whisper"));
  const zenith = sessions.find((s) => s.title.includes("Zenith"));
  assert.ok(whisper && zenith);
  assert.equal(whisper.startAt, Date.parse("2026-12-20T10:00:00+08:00"));
  assert.equal(whisper.participants, "柏欣妤");
  assert.deepEqual(whisper.teamCodes, ["NII"]);
  assert.equal(zenith.startAt, Date.parse("2026-12-20T19:30:00+08:00"));
  assert.equal(formatEventTime(zenith.startAt), "12月20日 周日 19:30");

  const roster = fixtureRoster();
  const index = buildNameIndex(roster);
  const perf = buildPerformances(roster, sessions, index, now);
  assert.equal(perf.performances["10001"].kind, "personal");
  assert.equal(perf.performances["10001"].label, "点名行程");
  // 兼任成员可被任一所属队伍日程覆盖（取最早一场）；荣誉毕业生不因原队伍而自动分配。
  assert.equal(perf.performances["10002"].kind, "team");
  assert.equal(perf.performances["10002"].title, "Team NII 《Whisper》公演");
  assert.equal(perf.performances["10003"], undefined);
  assert.equal(perf.performances["60001"], undefined);
  assert.equal(perf.events.length, 2, "过期行程不进入未来日程");
  assert.equal(perf.events[0].directCount, 1);

  // 泛团体活动、未点名成员不能自动分配给所有人。
  const generic = [{ title: "SNH48 GROUP 年度青春盛典", startAt: Date.parse("2026-12-21T19:00:00+08:00"), participants: "", teamCodes: [], venue: "", groupCode: "SNH48" }];
  const genericPerf = buildPerformances(roster, generic, index, now);
  assert.equal(Object.keys(genericPerf.performances).length, 0);
});

test("分人分组与新闻稿纯文本：按偶像聚合、来源、免责声明与统计正确", () => {
  const roster = fixtureRoster();
  const now = Date.parse("2026-12-19T16:00:00+08:00");
  const a = { id: "a", idolId: "10001", title: "柏欣妤公演直拍", summary: "柏欣妤带来公演舞台。", sources: [{ name: "B站" }], publishedAt: now - 1000, score: 30 };
  const b = { id: "b", idolId: "10001", title: "柏欣妤生日公演预告", summary: "生日公演预告发布。", sources: [{ name: "今日头条" }], publishedAt: now - 3000, score: 10 };
  const c = { id: "c", idolId: "10002", title: "朱怡欣跨年舞台", summary: "朱怡欣将亮相跨年舞台。", sources: [{ name: "B站" }], publishedAt: now - 2000, score: 25 };
  const groups = buildGroups([a, b, c], roster, { "10001": { label: "队伍行程", kind: "team" } });
  assert.equal(groups.length, 2);
  assert.equal(groups[0].sid, "10001");
  assert.equal(groups[0].heat, 40);
  assert.deepEqual(groups[0].items.map((x) => x.id), ["a", "b"], "同一偶像内按发布时间倒序");
  assert.equal(groups[0].performance.kind, "team");

  const idMap = new Map(groups.map((g) => [g.sid, g]));
  const draft = hostTest.templateDraft(groups, 3, { title: "丝芭星闻：柏欣妤与朱怡欣舞台更新", intro: "本期关注两位成员的舞台动态。", leads: { "10001": "柏欣妤的舞台直拍与生日公演预告受到关注。" } }, "", { provider: "deepseek-official", model: "deepseek-flash" });
  assert.equal(draft.mode, "ai");
  assert.equal(draft.title, "丝芭星闻：柏欣妤与朱怡欣舞台更新");
  assert.equal(draft.sections.length, 2);
  assert.match(draft.sections[0].teamLabel, /SNH48 · Team NII/);
  assert.match(idMap.get("10002").idol.name, /朱怡欣/);
  assert.match(plainTextFromDraft(draft), /【柏欣妤｜SNH48 · Team NII】/);
  assert.match(plainTextFromDraft(draft), /来源：今日头条/);
  assert.match(plainTextFromDraft(draft), /SIBA NEWS 丝芭星闻/);
  assert.match(plainTextFromDraft(draft), /以偶像\/团体官方发布及原帖为准/);
  assert.match(plainTextFromDraft(draft), /本期覆盖 2 位偶像 · 3 条动态 · 第 3 轮/);
  assert.equal(shortSummary("很开心！\n" + "甲".repeat(200), 30).length, 30);
  assert.equal(INTERVAL_MS, 12 * 3600e3);
});

test("模型 JSON 解析：支持围栏与说明文字，非法响应抛出可读错误", () => {
  assert.deepEqual(hostTest.parseJsonObject('```json\n{"items":[{"i":"n1","s":"摘要"}]}\n```').items[0].s, "摘要");
  assert.equal(hostTest.parseJsonObject('结果如下：{"items":[]} 以上。').items.length, 0);
  assert.throws(() => hostTest.parseJsonObject("not json"), /JSON 无法解析/);
  assert.throws(() => hostTest.parseJsonObject(""), /为空/);
});

test("人物解析：在册成员按 sid/姓名精准匹配，未收录人物明确标记为公开检索", () => {
  const roster = fixtureRoster();
  const bySid = resolveMember(roster, { sid: "70091", name: "" });
  assert.equal(bySid.official, true);
  assert.equal(bySid.profile.name, "朱燕");
  assert.equal(bySid.profile.teamLabel, "IDFT");
  assert.equal(bySid.profile.pname, "SNH48 测试生");
  assert.equal(bySid.key, "sid-70091");
  assert.equal(bySid.profile.avatar, "https://www.snh48.com/images/member/zp_70091.jpg");
  const byName = resolveMember(roster, { name: " 朱 燕 " });
  assert.equal(byName.official, true);
  assert.equal(byName.profile.nickname, "老干部");
  assert.equal(byName.profile.isPrep, false);
  const publicPerson = resolveMember(roster, { name: "黄婷婷" });
  assert.equal(publicPerson.official, false);
  assert.equal(publicPerson.profile.name, "黄婷婷");
  assert.equal(publicPerson.profile.group, "公开人物");
  assert.match(publicPerson.key, /^public-[a-f0-9]{12}$/);
  assert.equal(resolveMember(roster, { name: "黄" }), null);
  assert.equal(resolveMember(roster, { name: "" }), null);
});

test("人物资讯：时效、去重、广告与低信息过滤，未收录人物要求额外公开语境", () => {
  const now = Date.parse("2026-12-19T16:00:00+08:00");
  const roster = fixtureRoster();
  const official = resolveMember(roster, { sid: "10001" }).profile;
  const raw = (title, over = {}) => ({ title, excerpt: `${title}的公开摘要信息。`, publishedAt: now - 3600e3, url: `https://example.test/${hashId(title)}`, author: "发布者", tags: "", metrics: {}, ...over });
  const def = (id) => MEMBER_SOURCES.find((s) => s.id === id);
  const results = [
    { def: def("bilibili"), status: "ok", rows: [
      raw("柏欣妤《Whisper》舞台直拍"),
      raw("柏欣妤同款限时优惠！下单立减100元", { publishedAt: now - 7200e3 }),
      raw("【柏欣妤】", { publishedAt: now - 8000e3 }),
      raw("本周精彩舞台混剪", { publishedAt: now - 9000e3 }),
      raw("柏欣妤《Whisper》旧舞台", { publishedAt: now - MEMBER_MAX_AGE_MS - 1000 }),
    ] },
    { def: def("toutiao"), status: "ok", rows: [
      raw("柏欣妤《Whisper》舞台直拍", { publishedAt: now - 1800e3 }),
      raw("柏欣妤出席冬季企划发布会", { publishedAt: now - 2400e3 }),
      raw("柏欣妤的彩排花絮", { publishedAt: now + 48 * 3600e3 }),
    ] },
    { def: def("so360"), status: "error", rows: [], message: "公开来源超时" },
  ];
  const { items, reports, stats } = collectMemberItems(results, official, now);
  assert.deepEqual(items.map((i) => i.title), ["柏欣妤出席冬季企划发布会", "柏欣妤《Whisper》舞台直拍"], "跨来源同题只留一条，其余按发布时间倒序");
  assert.ok(items.every((i) => i.summaryMode === "rule" && i.query === "柏欣妤" && i.sourceName));
  assert.equal(stats.filteredAd, 1);
  assert.equal(stats.filteredLowValue, 1);
  assert.equal(stats.filteredStale, 2);
  assert.equal(stats.duplicates, 1);
  assert.equal(reports.length, 3);
  assert.equal(reports[0].scanned, 5);
  assert.equal(reports[0].kept, 1);
  assert.equal(reports[1].kept, 1);
  assert.equal(reports[2].status, "error");
  assert.equal(reports[2].kept, 0);
  const merged = mergeMemberReports(results, { reports });
  assert.equal(merged.find((r) => r.id === "so360").message, "公开来源超时");
  assert.match(merged.find((r) => r.id === "bilibili").message, /保留 1 条/);

  // 对未收录人物（例如此处仅用作关键词的黄婷婷），任意同名内容不得自动算作她的新闻。
  const publicPerson = resolveMember(roster, { name: "黄婷婷" }).profile;
  const external = collectMemberItems([{ def: def("toutiao"), status: "ok", rows: [
    raw("黄婷婷亮相音乐剧舞台", { excerpt: "演员黄婷婷参演音乐剧。", publishedAt: now - 1800e3 }),
    raw("营养师黄婷婷分享早餐做法", { excerpt: "健康饮食建议。", publishedAt: now - 1200e3 }),
    raw("黄婷婷近照", { excerpt: "一组近照。", publishedAt: now - 900e3 }),
  ] }], publicPerson, now);
  assert.deepEqual(external.items.map((i) => i.title), ["黄婷婷亮相音乐剧舞台"]);
  assert.equal(external.stats.filteredContext, 1);
  assert.equal(external.stats.filteredLowValue, 1);
  assert.equal(hasPublicPersonContext("黄婷婷近照", {}, "黄婷婷"), false);
  assert.equal(isLowValueMemberTitle("黄婷婷 20261218", "黄婷婷", true), true);
  assert.equal(isLowValueMemberTitle("黄婷婷亮相音乐剧舞台", "黄婷婷", true), false);
  assert.equal(MEMBER_TTL_MS, 10 * 60 * 1000);
});

test("人物新闻稿：单人物专题、来源与未收录声明随纯文本复制保留", () => {
  const now = Date.parse("2026-12-19T16:05:00+08:00");
  const profile = resolveMember(fixtureRoster(), { name: "黄婷婷" }).profile;
  const items = [
    { id: "m1", sourceName: "B站", title: "黄婷婷亮相音乐剧舞台", summary: "演员黄婷婷参演音乐剧的公开动态。", sourceId: "bilibili", url: "https://example.test/m1", publishedAt: now - 1800e3, summaryMode: "ai" },
    { id: "m2", sourceName: "今日头条", title: "黄婷婷分享排练幕后", summary: "黄婷婷分享排练幕后片段。", sourceId: "toutiao", url: "https://example.test/m2", publishedAt: now - 7200e3, summaryMode: "ai" },
  ];
  const record = { key: "public-demo", profile, items };
  const draft = templateMemberDraft(record, { title: "黄婷婷音乐剧舞台与排练幕后受关注", intro: "近期公开资讯聚焦黄婷婷的音乐剧舞台与排练幕后。", lead: "从舞台到幕后，黄婷婷的动态引发讨论。" }, "", { provider: "deepseek-official", model: "deepseek-flash" }, now);
  assert.equal(draft.scope, "member");
  assert.equal(draft.mode, "ai");
  assert.equal(draft.round, null);
  assert.equal(draft.sections.length, 1);
  assert.equal(draft.sections[0].name, "黄婷婷");
  assert.equal(draft.sections[0].stories.length, 2);
  assert.equal(draft.stats.stories, 2);
  assert.match(draft.title, /^黄婷婷/);
  const text = plainTextForMemberDraft(draft);
  assert.match(text, /【黄婷婷｜公开资讯检索】/);
  assert.match(text, /来源：B站/);
  assert.match(text, /来源：今日头条/);
  assert.match(text, /https:\/\/example\.test\/m1/);
  assert.match(text, /实时人物专题 · 黄婷婷 · 2 条公开动态 · 公开检索（未在官方名册中收录）/);
  assert.match(text, /未独立采访或核实/);
  assert.doesNotMatch(text, /第 0 轮/);
  const payload = memberPromptPayload(record);
  assert.equal(payload.length, 2);
  assert.match(payload[0], /黄婷婷亮相音乐剧舞台/);
  const fallback = templateMemberDraft(record, null, "", {}, now);
  assert.equal(fallback.mode, "template");
  assert.match(fallback.intro, /2 条近期动态/);
  assert.match(plainTextForMemberDraft(fallback), /来源：B站/);
});

test("独立命名空间：包名、插件 ID、路由、缓存与外观键不引用热点简报", () => {
  const read = (path) => readFileSync(new URL(`./${path}`, import.meta.url), "utf8");
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "dsh-siba-news");
  assert.equal(pkg.version, "2.1.1");
  assert.match(pkg.repository.url, /narcissusxu\/dsh-siba-news\.git$/);
  assert.match(read("cordis.patch.yml"), /id: dsh-siba-news[\s\S]*name: dsh-siba-news/);
  for (const file of ["index.js", "client.js", "lib/core.js", "lib/performances.js", "lib/sources.js", "lib/member-news.js"]) {
    assert.doesNotMatch(read(file), /hotnews/i, `${file} 不应引用旧插件命名空间`);
  }
  const client = read("client.js");
  const host = read("index.js");
  assert.match(client, /id: "dsh-siba-news"/);
  assert.match(client, /const API = "\/api\/dsh-siba-news"/);
  assert.match(client, /dsh-siba-news:appearance:v2/);
  assert.match(client, /"x-dsh-siba-news": "1"/);
  assert.doesNotMatch(client, /(^|[^a-z-])hn-(app|page|card)/);
  assert.match(host, /export const name = "dsh-siba-news"/);
  assert.match(host, /state: "\/api\/dsh-siba-news\/state"/);
  assert.match(host, /return join\(home, "dsh-siba-news"\)/);
  assert.match(host, /x-dsh-siba-news/);
  assert.match(read("lib/member-news.js"), /export function collectMemberItems/);
  assert.match(client, /function RosterExplorer/);
  assert.match(client, /function MemberNewsView/);
});

test("界面回归：新闻稿弹层不引用名册局部状态，重开名册时才重置筛选", () => {
  const client = readFileSync(new URL("./client.js", import.meta.url), "utf8");
  const draftModal = client.slice(client.indexOf("function DraftModal("), client.indexOf("function EmptyState("));
  const roster = client.slice(client.indexOf("function RosterExplorer("), client.indexOf("function MemberNewsView("));
  assert.ok(draftModal.length > 1000, "应能提取到完整的 DraftModal 源码");
  assert.ok(roster.length > 1000, "应能提取到完整的 RosterExplorer 源码");
  // 回归：曾经误把名册的 setQ/setTab 放进新闻稿弹层的 effect，
  // 打开任何新闻稿都会抛 ReferenceError 并让整个插件白屏。
  assert.doesNotMatch(draftModal, /\bsetQ\s*\(/);
  assert.doesNotMatch(draftModal, /\bsetTab\s*\(/);
  const openEffect = roster.slice(roster.indexOf("useEffect(() => {"), roster.indexOf("useEffect(() => { setLimits"));
  assert.match(openEffect, /if \(!open\) return undefined;\s*setQ\(""\);\s*setTab\("all"\);\s*setLimits\(/);
  assert.match(draftModal, /if \(!open\) return null;/);
});

test("界面容错：主面板由错误边界保护，渲染异常时提供可恢复提示", () => {
  const client = readFileSync(new URL("./client.js", import.meta.url), "utf8");
  assert.match(client, /class SibaErrorBoundary extends React\.Component/);
  assert.match(client, /static getDerivedStateFromError\(error\)/);
  assert.match(client, /componentDidCatch\(error, info\)/);
  assert.match(client, /retry\(\)\s*\{\s*this\.setState\(\(state\) => \(\{ error: null, epoch: state\.epoch \+ 1 \}\)\);/);
  assert.match(client, /key: PANEL_ID \}, SibaPanel\)/);
  assert.match(client, /丝芭星闻暂时无法显示/);
  assert.match(client, /重新加载面板/);
  assert.match(client, /刷新应用/);
  assert.match(client, /\.siba-crash\{/);
  assert.doesNotMatch(client, /componentDidCatch\([^)]*\)\s*\{[^}]*throw\b/);
});
