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
const OUT_FILE = path.resolve("src/features/storefront/data/instagram-feed.json");
const MEDIA_DIR = path.resolve("public/ig-feed");
const MAX_MEDIA_ITEMS = 200;

if (!IG_ACCESS_TOKEN) {
  console.log(
    "Skipping Instagram feed sync: set IG_ACCESS_TOKEN (and optionally IG_USER_ID) in .env.local.",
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
    const err = new Error(data.error?.message || `HTTP ${res.status}`);
    err.code = data.error?.code;
    throw err;
  }
  return data;
}

async function resolveAccount() {
  if (isIgLoginToken) {
    const me = await fetchJson(
      `${GRAPH_BASE}/me?fields=id,user_id,username,profile_picture_url&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
    );
    IG_USER_ID = IG_USER_ID || me.user_id || me.id;
    return {
      id: IG_USER_ID,
      username: me.username || "wearclassified",
      profilePictureUrl: me.profile_picture_url || "",
    };
  }
  if (IG_USER_ID) {
    try {
      const info = await fetchJson(
        `${GRAPH_BASE}/${encodeURIComponent(IG_USER_ID)}?fields=id,username,profile_picture_url&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
      );
      return {
        id: info.id || IG_USER_ID,
        username: info.username || "wearclassified",
        profilePictureUrl: info.profile_picture_url || "",
      };
    } catch {
      return { id: IG_USER_ID, username: "wearclassified", profilePictureUrl: "" };
    }
  }
  const pages = await fetchJson(
    `${GRAPH_BASE}/me/accounts?fields=instagram_business_account{id,username,profile_picture_url}&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
  );
  for (const page of pages.data || []) {
    if (page.instagram_business_account?.id) {
      return {
        id: page.instagram_business_account.id,
        username: page.instagram_business_account.username || "wearclassified",
        profilePictureUrl: page.instagram_business_account.profile_picture_url || "",
      };
    }
  }
  throw new Error("No linked instagram_business_account found. Set IG_USER_ID in .env.local.");
}

async function fetchAllMedia(accountId) {
  const fields = [
    "id",
    "caption",
    "media_type",
    "media_product_type",
    "media_url",
    "thumbnail_url",
    "permalink",
    "like_count",
    "comments_count",
    "timestamp",
    "children{id,media_type,media_url,thumbnail_url}",
  ].join(",");

  const items = [];
  let nextUrl = `${GRAPH_BASE}/${isIgLoginToken ? "me" : encodeURIComponent(accountId)}/media?fields=${fields}&limit=50&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`;

  while (nextUrl && items.length < MAX_MEDIA_ITEMS) {
    const page = await fetchJson(nextUrl);
    for (const item of page.data || []) {
      items.push(item);
      if (items.length >= MAX_MEDIA_ITEMS) break;
    }
    nextUrl = page.paging?.next || null;
  }

  return items;
}

async function fetchMediaInsights(mediaId) {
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
      // Try fallback metric or skip
    }
  }
  return { views: 0, reach: 0 };
}

let commentsPermissionDenied = false;
let commentsNotice = "";

async function fetchMediaComments(mediaId) {
  if (commentsPermissionDenied) return [];
  const fields = "id,text,username,timestamp,like_count,replies{id,text,username,timestamp,like_count}";
  try {
    const data = await fetchJson(
      `${GRAPH_BASE}/${encodeURIComponent(mediaId)}/comments?fields=${encodeURIComponent(fields)}&limit=50&access_token=${encodeURIComponent(IG_ACCESS_TOKEN)}`,
    );
    return (data.data || [])
      .filter((c) => c && typeof c.text === "string" && c.text.trim())
      .map((c) => {
        const replies = (c.replies?.data || [])
          .filter((r) => r && typeof r.text === "string" && r.text.trim())
          .map((r) => ({
            id: String(r.id),
            username: String(r.username || "instagram_user"),
            text: String(r.text),
            timestamp: String(r.timestamp || ""),
            likesCount: Number(r.like_count ?? 0),
          }));
        return {
          id: String(c.id),
          username: String(c.username || "instagram_user"),
          text: String(c.text),
          timestamp: String(c.timestamp || ""),
          likesCount: Number(c.like_count ?? 0),
          ...(replies.length > 0 ? { replies } : {}),
        };
      });
  } catch (err) {
    const msg = String(err?.message || "");
    if (
      err?.code === 10 ||
      err?.code === 200 ||
      /permission|scope|manage_comments|not authorized/i.test(msg)
    ) {
      commentsPermissionDenied = true;
      commentsNotice = msg || "Missing comment-read permission on IG_ACCESS_TOKEN.";
    }
    return [];
  }
}

async function downloadAsset(url, fileBase, fallbackExt) {
  if (!url) return "";
  try {
    const res = await fetch(url);
    if (!res.ok) return "";
    const contentType = res.headers.get("content-type") || "";
    let ext = fallbackExt;
    if (contentType.includes("video/mp4")) ext = ".mp4";
    else if (contentType.includes("image/webp")) ext = ".webp";
    else if (contentType.includes("image/png")) ext = ".png";
    else if (contentType.includes("image/jpeg")) ext = ".jpg";

    const fileName = `${fileBase}${ext}`;
    const fullPath = path.join(MEDIA_DIR, fileName);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(fullPath, buf);
    return { publicPath: `/ig-feed/${fileName}`, fileName };
  } catch {
    return "";
  }
}

async function main() {
  const account = await resolveAccount();
  console.log(`Syncing full Instagram feed for @${account.username}...`);

  const rawItems = await fetchAllMedia(account.id);
  console.log(`Fetched ${rawItems.length} media items from Instagram Graph API.`);

  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const keepFiles = new Set();
  const posts = [];

  let localProfilePicUrl = "";
  if (account.profilePictureUrl) {
    const avatarAsset = await downloadAsset(account.profilePictureUrl, "profile-avatar", ".jpg");
    if (avatarAsset && avatarAsset.publicPath) {
      localProfilePicUrl = avatarAsset.publicPath;
      keepFiles.add(avatarAsset.fileName);
    }
  }

  for (const item of rawItems) {
    const isReel = item.media_product_type === "REELS";
    const normalizedType = isReel
      ? "REELS"
      : item.media_type === "CAROUSEL_ALBUM" || item.media_type === "VIDEO"
        ? item.media_type
        : "IMAGE";

    const insights =
      normalizedType === "REELS" || normalizedType === "VIDEO"
        ? await fetchMediaInsights(item.id)
        : { views: 0, reach: 0 };

    const comments = await fetchMediaComments(item.id);

    let localMediaUrl = "";
    let localThumbUrl = "";

    if (normalizedType === "REELS" || normalizedType === "VIDEO") {
      const vid = await downloadAsset(item.media_url, `${item.id}`, ".mp4");
      if (vid && vid.publicPath) {
        localMediaUrl = vid.publicPath;
        keepFiles.add(vid.fileName);
      }
      const thumb = await downloadAsset(item.thumbnail_url, `${item.id}-thumb`, ".jpg");
      if (thumb && thumb.publicPath) {
        localThumbUrl = thumb.publicPath;
        keepFiles.add(thumb.fileName);
      }
    } else if (normalizedType === "IMAGE") {
      const img = await downloadAsset(item.media_url, `${item.id}`, ".jpg");
      if (img && img.publicPath) {
        localMediaUrl = img.publicPath;
        keepFiles.add(img.fileName);
      }
    }

    const children = [];
    if (normalizedType === "CAROUSEL_ALBUM" && Array.isArray(item.children?.data)) {
      for (let i = 0; i < item.children.data.length; i++) {
        const child = item.children.data[i];
        const childIsVideo = child.media_type === "VIDEO";
        let childMediaUrl = "";
        let childThumbUrl = "";

        const savedChild = await downloadAsset(
          child.media_url,
          `${item.id}-${i}`,
          childIsVideo ? ".mp4" : ".jpg",
        );
        if (savedChild && savedChild.publicPath) {
          childMediaUrl = savedChild.publicPath;
          keepFiles.add(savedChild.fileName);
        }
        if (childIsVideo && child.thumbnail_url) {
          const savedThumb = await downloadAsset(child.thumbnail_url, `${item.id}-${i}-thumb`, ".jpg");
          if (savedThumb && savedThumb.publicPath) {
            childThumbUrl = savedThumb.publicPath;
            keepFiles.add(savedThumb.fileName);
          }
        }

        if (childMediaUrl) {
          children.push({
            id: String(child.id),
            mediaType: childIsVideo ? "VIDEO" : "IMAGE",
            mediaUrl: childMediaUrl,
            ...(childThumbUrl ? { thumbnailUrl: childThumbUrl } : {}),
          });
        }
      }

      if (children[0]) {
        localMediaUrl = children[0].mediaUrl;
        localThumbUrl = children[0].thumbnailUrl || children[0].mediaUrl;
      }
    }

    posts.push({
      id: String(item.id),
      mediaType: normalizedType,
      caption: String(item.caption || ""),
      mediaUrl: localMediaUrl,
      thumbnailUrl: localThumbUrl || localMediaUrl,
      ...(children.length > 0 ? { children } : {}),
      permalink: String(item.permalink || "https://www.instagram.com/wearclassified/"),
      likesCount: Number(item.like_count ?? 0),
      commentsCount: Number(item.comments_count ?? comments.length),
      views: insights.views,
      reach: insights.reach,
      timestamp: String(item.timestamp || ""),
      comments,
    });
  }

  for (const file of fs.readdirSync(MEDIA_DIR)) {
    if (!keepFiles.has(file)) {
      fs.unlinkSync(path.join(MEDIA_DIR, file));
    }
  }

  posts.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const payload = {
    syncedAt: new Date().toISOString(),
    username: account.username,
    profilePictureUrl: localProfilePicUrl,
    commentsEnabled: !commentsPermissionDenied,
    ...(commentsNotice ? { commentsNotice } : {}),
    posts,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + "\n");

  const totalComments = posts.reduce((sum, p) => sum + p.comments.length, 0);
  console.log(
    `Synced ${posts.length} posts and ${totalComments} public comments to ${OUT_FILE} (${MEDIA_DIR}).`,
  );
  if (commentsNotice) {
    console.warn(`Note: Instagram comment text skipped — ${commentsNotice}`);
  }
}

main().catch((err) => {
  console.error("Instagram feed sync failed:", err.message);
  process.exit(1);
});
