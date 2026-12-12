import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.resolve(".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

let IG_USER_ID = process.env.IG_USER_ID;
const IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;
const OUT_FILE = path.resolve("src/features/storefront/data/instagram-reels.json");
const REELS_DIR = path.resolve("public/reels");

if (!IG_ACCESS_TOKEN) {
  console.log(
    "Skipping Instagram Reels sync: set IG_ACCESS_TOKEN (and optionally IG_USER_ID) in .env.local to fetch live Business Reels.",
  );
  process.exit(0);
}

const isIgLoginToken = IG_ACCESS_TOKEN.startsWith("IG");
const GRAPH_BASE = isIgLoginToken
  ? "https://graph.instagram.com/v22.0"
  : "https://graph.facebook.com/v22.0";

async function fetchJson(url) {
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }
  return data;
}

async function resolveIgUserId() {
  if (IG_USER_ID) return IG_USER_ID;
  if (isIgLoginToken) {
    const me = await fetchJson(
      `${GRAPH_BASE}/me?fields=id,user_id,username&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
    );
    IG_USER_ID = me.user_id || me.id;
    console.log(`Discovered Instagram Business Account: @${me.username || IG_USER_ID}`);
    return IG_USER_ID;
  }
  const pages = await fetchJson(
    `${GRAPH_BASE}/me/accounts?fields=instagram_business_account{id,username}&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
  );
  for (const page of pages.data || []) {
    if (page.instagram_business_account?.id) {
      IG_USER_ID = page.instagram_business_account.id;
      console.log(
        `Discovered Instagram Business Account: @${page.instagram_business_account.username || IG_USER_ID}`,
      );
      return IG_USER_ID;
    }
  }
  throw new Error(
    "No linked instagram_business_account found on /me/accounts. Set IG_USER_ID in .env.local.",
  );
}

async function fetchReelInsights(mediaId) {
  const base = `${GRAPH_BASE}/${encodeURIComponent(mediaId)}/insights`;
  for (const metrics of ["views,reach", "plays,reach"]) {
    try {
      const data = await fetchJson(
        `${base}?metric=${metrics}&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
      );
      const map = {};
      for (const item of data.data || []) {
        map[item.name] = item.values?.[0]?.value ?? 0;
      }
      return {
        views: Number(map.views ?? map.plays ?? 0),
        reach: Number(map.reach ?? 0),
      };
    } catch {
      // Try fallback metric name
    }
  }
  return { views: 0, reach: 0 };
}

async function main() {
  const igUserId = await resolveIgUserId();
  const fields =
    "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,like_count,comments_count,timestamp";
  const mediaRes = await fetchJson(
    `${GRAPH_BASE}/${isIgLoginToken ? "me" : encodeURIComponent(igUserId)}/media?fields=${fields}&limit=50&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
  );

  const rawReels = (mediaRes.data || []).filter(
    (item) => item.media_product_type === "REELS" || item.media_type === "VIDEO",
  );

  const enriched = await Promise.all(
    rawReels.map(async (item) => {
      const insights = await fetchReelInsights(item.id);
      const likes = Number(item.like_count ?? 0);
      const views = insights.views;
      const reach = insights.reach;
      const score = views + reach + likes * 10;

      return {
        id: item.id,
        caption: (item.caption || "").split("\n")[0].slice(0, 80),
        mediaUrl: item.media_url || "",
        thumbnailUrl: item.thumbnail_url || "",
        permalink: item.permalink,
        views,
        likes,
        reach,
        score,
        timestamp: item.timestamp,
      };
    }),
  );

  enriched.sort((a, b) => b.score - a.score);
  const topReels = enriched.slice(0, 10);

  fs.mkdirSync(REELS_DIR, { recursive: true });
  const keepFiles = new Set();

  for (const reel of topReels) {
    if (reel.mediaUrl) {
      const mp4Name = `${reel.id}.mp4`;
      const mp4Path = path.join(REELS_DIR, mp4Name);
      keepFiles.add(mp4Name);
      const res = await fetch(reel.mediaUrl);
      if (res.ok) {
        fs.writeFileSync(mp4Path, Buffer.from(await res.arrayBuffer()));
        reel.mediaUrl = `/reels/${mp4Name}`;
      }
    }
    if (reel.thumbnailUrl) {
      const jpgName = `${reel.id}.jpg`;
      const jpgPath = path.join(REELS_DIR, jpgName);
      keepFiles.add(jpgName);
      const res = await fetch(reel.thumbnailUrl);
      if (res.ok) {
        fs.writeFileSync(jpgPath, Buffer.from(await res.arrayBuffer()));
        reel.thumbnailUrl = `/reels/${jpgName}`;
      }
    }
  }

  for (const file of fs.readdirSync(REELS_DIR)) {
    if (!keepFiles.has(file)) {
      fs.unlinkSync(path.join(REELS_DIR, file));
    }
  }

  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        reels: topReels,
      },
      null,
      2,
    ) + "\n",
  );

  console.log(`Synced ${topReels.length} top Instagram Reels to ${OUT_FILE} and ${REELS_DIR}`);
}

main().catch((err) => {
  console.error("Instagram Reels sync failed:", err.message);
  process.exit(1);
});
