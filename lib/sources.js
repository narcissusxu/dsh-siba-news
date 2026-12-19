/**
 * Public, anonymous data adapters. No cookies, tokens or signed-in sessions
 * are used. Every endpoint is best-effort and may change without notice.
 */
import { cleanText, cleanTitle, parseTime, safeUrl } from "./core.js";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const TIMEOUT = 15000;

export async function fetchText(url, headers = {}, timeoutMs = TIMEOUT) {
  const res = await fetch(url, {
    headers: { "user-agent": UA, "accept-language": "zh-CN,zh;q=0.9,en;q=0.6", ...headers },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.text();
}

async function fetchJson(url, headers = {}, timeoutMs = TIMEOUT) {
  const text = await fetchText(url, { accept: "application/json, text/plain, */*", ...headers }, timeoutMs);
  try { return JSON.parse(text); } catch { throw new Error("上游不是有效的 JSON"); }
}

export function sourceError(err) {
  if (!err) return "未知错误";
  if (err.name === "TimeoutError" || err.name === "AbortError") return "请求超时";
  if (err.status === 429) return "请求过于频繁（HTTP 429）";
  if (err.status === 403) return "上游拒绝访问（HTTP 403）";
  if (err.status >= 500) return `上游暂时不可用（HTTP ${err.status}）`;
  return String(err.message || err).slice(0, 140);
}

async function withOneRetry(fn) {
  try { return await fn(); }
  catch (err) {
    const retryable = err?.name === "TimeoutError" || err?.status === 429 || err?.status >= 500 || err?.name === "TypeError";
    if (!retryable) throw err;
    await new Promise((r) => setTimeout(r, 1300));
    return fn();
  }
}

/* ------------------------- Bilibili UGC search ------------------------- */

export async function fetchBilibili(query, now = Date.now()) {
  const url = `https://api.bilibili.com/x/web-interface/wbi/search/type?search_type=video&keyword=${encodeURIComponent(query)}&page=1&order=pubdate`;
  const json = await withOneRetry(() => fetchJson(url, { referer: "https://www.bilibili.com/" }));
  if (json?.code !== 0) throw new Error(`B站返回 code=${json?.code ?? "?"} ${String(json?.message ?? "").slice(0, 60)}`);
  const rows = Array.isArray(json?.data?.result) ? json.data.result : [];
  return rows.map((r) => ({
    sourceId: "bilibili",
    title: cleanTitle(r.title),
    excerpt: cleanText(r.description || "").slice(0, 180),
    tags: cleanText(r.tag || ""),
    author: cleanText(r.author || ""),
    url: safeUrl(r.arcurl, r.bvid ? `https://www.bilibili.com/video/${r.bvid}` : ""),
    publishedAt: (Number(r.pubdate) || 0) * 1000 || null,
    metrics: {
      play: Number(r.play) || 0,
      like: Number(r.like) || 0,
      comment: Number(r.video_review ?? r.danmaku) || 0,
      favorites: Number(r.favorites) || 0,
    },
    query,
    foundAt: now,
  })).filter((x) => x.title && x.url);
}

/* ------------------------- Toutiao news search ------------------------- */

export async function fetchToutiao(query, now = Date.now()) {
  const url = `https://so.toutiao.com/search?keyword=${encodeURIComponent(query)}&pd=information&action_type=pagination&page=1&format=json&source=input`;
  const json = await withOneRetry(() => fetchJson(url, {}, TIMEOUT));
  const scripts = typeof json?.scripts === "string" ? json.scripts : "";
  const out = [];
  for (const m of scripts.matchAll(/call\(T,\{ data: (\{.*?\}), src_id: /gs)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    if (!d?.title) continue;
    const gid = String(d.group_id ?? "").trim();
    const url = /^\d+$/.test(gid) ? `https://www.toutiao.com/article/${gid}/` : safeUrl(d.article_url || d.open_url, "");
    const title = cleanTitle(d.title);
    if (!title) continue;
    out.push({
      sourceId: "toutiao",
      title,
      excerpt: cleanText(d.abstract || d.content || d.summary || "").slice(0, 180),
      author: cleanText(d.media_name || d.source || ""),
      url,
      publishedAt: Number(d.publish_time) > 0 ? Number(d.publish_time) * 1000 : null,
      metrics: {
        read: Number(d.read_count) || 0,
        digg: Number(d.digg_count) || 0,
        comment: Number(d.comment_count) || 0,
        forward: Number(d.repin_count ?? d.forward_count) || 0,
      },
      query,
      foundAt: now,
    });
  }
  return out.filter((x) => x.title && x.url);
}

/* -------------------------- 360 news (HTML) ---------------------------- */

export async function fetchSo360(query, now = Date.now()) {
  const url = `https://news.so.com/ns?q=${encodeURIComponent(query)}&pn=1&tn=news&rank=pdate&src=sort_time`;
  const text = await withOneRetry(() => fetchText(url, {}, TIMEOUT));
  const start = text.indexOf('<ul class="result" id="news"');
  const end = start >= 0 ? text.indexOf("</ul></div>", start) : -1;
  const main = start >= 0 ? text.slice(start, end > 0 ? end : undefined) : text;
  const starts = [...main.matchAll(/<li class="[^"]*res-list[^"]*"[^>]*data-from="([^"]+)"[^>]*>/g)];
  const out = [];
  for (let i = 0; i < starts.length; i++) {
    const tag = starts[i][0];
    const chunk = main.slice(starts[i].index, starts[i + 1]?.index ?? main.length);
    const rawUrl = tag.match(/data-url="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&");
    const rawTitle = chunk.match(/<h3[^>]*title="([^"]+)"/)?.[1] || chunk.match(/<a[^>]*title="([^"]+)"/)?.[1] || chunk.match(/<div class="g-txt-inner[^"]*">([\s\S]*?)<\/div>/)?.[1] || "";
    const title = cleanTitle(rawTitle);
    const rawSource = chunk.match(/<cite[^>]*>([\s\S]*?)<\/cite>/)?.[1] || chunk.match(/class="[^"]*sitename[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] || "";
    const rawTime = chunk.match(/<span[^>]*class="[^"]*\btime\b[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] || "";
    const rawSummary = chunk.match(/<p[^>]*class="[^"]*summary[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] || chunk.match(/<div[^>]*class="[^"]*(?:g-summary|res-desc|summary)[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1] || "";
    if (!title) continue;
    const url = safeUrl(rawUrl, `https://www.so.com/s?q=${encodeURIComponent(title)}`);
    out.push({
      sourceId: "so360",
      title,
      excerpt: cleanText(rawSummary).slice(0, 190),
      author: cleanText(rawSource),
      url,
      publishedAt: parseTime(cleanText(rawTime), now),
      timeLabel: cleanText(rawTime),
      metrics: {},
      query,
      foundAt: now,
    });
  }
  return out;
}

/* ---------------------- Weibo / Douyin public trends ------------------- */

export function from60s(json) {
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  if (Array.isArray(json?.data?.list)) return json.data.list;
  if (Array.isArray(json?.items)) return json.items;
  return [];
}

export async function fetchHotList(id, now = Date.now()) {
  const json = await withOneRetry(() => fetchJson(`https://60s.viki.moe/v2/${id}`, {}, 12000));
  const list = from60s(json);
  return list.map((it) => {
    const title = cleanTitle(it.title ?? it.name ?? it.word ?? "");
    const link = safeUrl(it.link ?? it.url, id === "weibo" ? `https://s.weibo.com/weibo?q=${encodeURIComponent(title)}` : `https://www.douyin.com/search/${encodeURIComponent(title)}`);
    return {
      sourceId: id, title, excerpt: "", author: "", url: link, publishedAt: now,
      metrics: { hotValue: Number(it.hot_value ?? it.hot ?? it.hotValue ?? it.score ?? it.hot_score ?? 0) || 0, rank: Number(it.rank ?? 0) || undefined },
      query: "", foundAt: now, isHotList: true,
    };
  }).filter((x) => x.title);
}
