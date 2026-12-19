import "server-only";
import { SITE_URL } from "./brand";
import { getSeoSettings } from "./seo";

export type IndexNowResult = {
  ok: boolean;
  status: number;
  submitted: string[];
  message: string;
};

/** Pings IndexNow (Bing + ChatGPT Search + Yandex) with updated public URLs. */
export async function pingIndexNow(pathsOrUrls: string[]): Promise<IndexNowResult> {
  const settings = await getSeoSettings();
  const base = SITE_URL.replace(/\/$/, "");
  const urlList = Array.from(
    new Set(
      pathsOrUrls
        .map((u) => (u.startsWith("http") ? u : `${base}${u.startsWith("/") ? u : `/${u}`}`))
        .filter(Boolean),
    ),
  ).slice(0, 100);

  if (!urlList.length) {
    return { ok: false, status: 400, submitted: [], message: "No URLs provided." };
  }

  let host = "localhost";
  try {
    host = new URL(base).host;
  } catch {
    host = "pharmaparichay.com";
  }

  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return {
      ok: true,
      status: 200,
      submitted: urlList,
      message: `Local mode detected (${host}). ${urlList.length} URL(s) prepared for IndexNow in production.`,
    };
  }

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: settings.indexNowKey,
        keyLocation: `${base}/indexnow-key.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return {
      ok: res.ok || res.status === 202,
      status: res.status,
      submitted: urlList,
      message: res.ok || res.status === 202 ? `Submitted ${urlList.length} URL(s) to IndexNow.` : `IndexNow returned HTTP ${res.status}.`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      submitted: urlList,
      message: err instanceof Error ? err.message : "IndexNow request failed.",
    };
  }
}
