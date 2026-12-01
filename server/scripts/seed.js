// מייבא את הנתונים של פרויקט json-server (database/seed-data.json) ל-MySQL.
//   npm run db:seed           - ייבוא (רק למסד ריק)
//   node scripts/seed.js --dry - בדיקה בלבד: מדפיס מה היה מיובא, בלי לגעת במסד
//
// מה קורה לנתונים הישנים:
//  * מזהים (כמו "83e0") מוחלפים במספרים; הקשרים בין הנתונים נשמרים.
//  * הסיסמה הישנה (שהייתה שמורה בשדה website) הופכת ל-hash. אפשר להתחבר איתה כמו קודם.
//  * רשומות יתומות (למשל תגובה לפוסט שנמחק) מדולגות, עם הודעה.
import fs from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dry = process.argv.includes("--dry");
const dataPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../database/seed-data.json");

const fit = (value, max) => {
  const s = value === undefined || value === null ? "" : String(value).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const orNull = (value, max) => fit(value, max) || null;

export function transform(data) {
  const warnings = [];
  const seenUsernames = new Set();

  const users = [];
  for (const u of data.users ?? []) {
    const username = fit(u.username, 50);
    if (!username || seenUsernames.has(username.toLowerCase())) {
      warnings.push(`user ${u.id}: missing/duplicate username "${username}" - skipped`);
      continue;
    }
    seenUsernames.add(username.toLowerCase());

    const password = String(u.website ?? "");
    if (!password) warnings.push(`user ${u.username}: no password - account locked until re-registered`);

    users.push({
      oldId: String(u.id),
      username,
      name: fit(u.name, 100) || username,
      email: fit(u.email, 100),
      phone: orNull(u.phone, 30),
      street: orNull(u.address?.street, 100),
      suite: orNull(u.address?.suite, 50),
      city: orNull(u.address?.city, 60),
      zipcode: orNull(u.address?.zipcode, 20),
      lat: orNull(u.address?.geo?.lat, 20),
      lng: orNull(u.address?.geo?.lng, 20),
      companyName: orNull(u.company?.name, 100),
      catchPhrase: orNull(u.company?.catchPhrase, 255),
      bs: orNull(u.company?.bs, 255),
      password: password || crypto.randomBytes(24).toString("hex"),
    });
  }

  const userIds = new Set(users.map((u) => u.oldId));
  const byEmail = new Map(users.map((u) => [u.email.toLowerCase(), u.oldId]));

  const posts = [];
  for (const p of data.posts ?? []) {
    if (!userIds.has(String(p.userId))) {
      warnings.push(`post ${p.id}: unknown user ${p.userId} - skipped`);
      continue;
    }
    posts.push({ oldId: String(p.id), oldUserId: String(p.userId), title: fit(p.title, 255), body: String(p.body ?? "") });
  }
  const postIds = new Set(posts.map((p) => p.oldId));

  const comments = [];
  for (const c of data.comments ?? []) {
    if (!postIds.has(String(c.postId))) {
      warnings.push(`comment ${c.id}: post ${c.postId} no longer exists - skipped`);
      continue;
    }
    comments.push({
      oldPostId: String(c.postId),
      // תגובה שנכתבה על ידי משתמש רשום (לפי אימייל) מקושרת אליו, כדי שיוכל לערוך אותה
      oldUserId: byEmail.get(String(c.email ?? "").toLowerCase()) ?? null,
      name: fit(c.name, 100),
      email: fit(c.email, 100),
      body: String(c.body ?? ""),
    });
  }

  const todos = [];
  for (const t of data.todos ?? []) {
    if (!userIds.has(String(t.userId))) {
      warnings.push(`todo ${t.id}: unknown user ${t.userId} - skipped`);
      continue;
    }
    todos.push({ oldUserId: String(t.userId), title: fit(t.title, 255), completed: Boolean(t.completed) });
  }

  const albums = [];
  for (const a of data.albums ?? []) {
    if (!userIds.has(String(a.userId))) {
      warnings.push(`album ${a.id}: unknown user ${a.userId} - skipped`);
      continue;
    }
    albums.push({ oldId: String(a.id), oldUserId: String(a.userId), title: fit(a.title, 255) });
  }
  const albumIds = new Set(albums.map((a) => a.oldId));

  const photos = [];
  for (const p of data.photos ?? []) {
    if (!albumIds.has(String(p.albumId)) || !p.url) {
      warnings.push(`photo ${p.id}: unknown album ${p.albumId} or empty url - skipped`);
      continue;
    }
    photos.push({
      oldAlbumId: String(p.albumId),
      title: fit(p.title, 255),
      url: String(p.url),
      thumbnailUrl: String(p.thumbnailUrl || p.url),
    });
  }

  return { users, posts, comments, todos, albums, photos, warnings };
}

async function main() {
  const data = JSON.parse(await fs.readFile(dataPath, "utf8"));
  const result = transform(data);

  console.log(
    `Prepared: ${result.users.length} users, ${result.posts.length} posts, ${result.comments.length} comments, ` +
      `${result.todos.length} todos, ${result.albums.length} albums, ${result.photos.length} photos`
  );
  result.warnings.forEach((w) => console.warn(`  ! ${w}`));
  if (dry) {
    console.log("Dry run - nothing was written.");
    return;
  }

  const { default: bcrypt } = await import("bcrypt");
  const { default: db } = await import("../config/db.js");

  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM users");
  if (n > 0) {
    console.error("The database already has users. Run `npm run db:reset` first if you want to re-import.");
    await db.end();
    process.exit(1);
  }

  for (const u of result.users) u.passwordHash = await bcrypt.hash(u.password, 10);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const newUserId = new Map();
    for (const u of result.users) {
      const [r] = await conn.query(
        `INSERT INTO users (username, name, email, phone, street, suite, city, zipcode, lat, lng, companyName, catchPhrase, bs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [u.username, u.name, u.email, u.phone, u.street, u.suite, u.city, u.zipcode, u.lat, u.lng, u.companyName, u.catchPhrase, u.bs]
      );
      newUserId.set(u.oldId, r.insertId);
      await conn.query("INSERT INTO passwords (userId, passwordHash) VALUES (?, ?)", [r.insertId, u.passwordHash]);
    }

    const newPostId = new Map();
    for (const p of result.posts) {
      const [r] = await conn.query("INSERT INTO posts (userId, title, body) VALUES (?, ?, ?)", [
        newUserId.get(p.oldUserId), p.title, p.body,
      ]);
      newPostId.set(p.oldId, r.insertId);
    }

    for (const c of result.comments) {
      await conn.query("INSERT INTO comments (postId, userId, name, email, body) VALUES (?, ?, ?, ?, ?)", [
        newPostId.get(c.oldPostId), c.oldUserId ? newUserId.get(c.oldUserId) : null, c.name, c.email, c.body,
      ]);
    }

    for (const t of result.todos) {
      await conn.query("INSERT INTO todos (userId, title, completed) VALUES (?, ?, ?)", [
        newUserId.get(t.oldUserId), t.title, t.completed,
      ]);
    }

    const newAlbumId = new Map();
    for (const a of result.albums) {
      const [r] = await conn.query("INSERT INTO albums (userId, title) VALUES (?, ?)", [
        newUserId.get(a.oldUserId), a.title,
      ]);
      newAlbumId.set(a.oldId, r.insertId);
    }

    for (const p of result.photos) {
      await conn.query("INSERT INTO photos (albumId, title, url, thumbnailUrl) VALUES (?, ?, ?, ?)", [
        newAlbumId.get(p.oldAlbumId), p.title, p.url, p.thumbnailUrl,
      ]);
    }

    await conn.commit();
    console.log("Import finished. Existing users can log in with their previous password.");
  } catch (err) {
    await conn.rollback();
    console.error(`Import failed, nothing was written: ${err.message}`);
    process.exitCode = 1;
  } finally {
    conn.release();
    await db.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
