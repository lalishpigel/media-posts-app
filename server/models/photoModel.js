import db from "../config/db.js";
import { updateById } from "./helpers.js";

const toPhoto = (row) => ({
  id: row.id,
  albumId: row.albumId,
  title: row.title,
  url: row.url,
  thumbnailUrl: row.thumbnailUrl,
});

// תומך בעימוד בסגנון json-server (_start / _limit) שהלקוח משתמש בו
export async function findByAlbumId(albumId, { start, limit }) {
  const [rows] = await db.query(
    "SELECT * FROM photos WHERE albumId = ? ORDER BY id LIMIT ? OFFSET ?",
    [albumId, limit, start]
  );
  return rows.map(toPhoto);
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM photos WHERE id = ?", [id]);
  return rows[0] ? toPhoto(rows[0]) : null;
}

// לתמונה אין userId משלה: הבעלים הוא הבעלים של האלבום
export async function findOwnerId(id) {
  const [rows] = await db.query(
    `SELECT a.userId
       FROM photos p
       JOIN albums a ON a.id = p.albumId
      WHERE p.id = ?`,
    [id]
  );
  return rows[0]?.userId ?? null;
}

export async function create({ albumId, title, url, thumbnailUrl }) {
  const [result] = await db.query(
    "INSERT INTO photos (albumId, title, url, thumbnailUrl) VALUES (?, ?, ?, ?)",
    [albumId, title, url, thumbnailUrl]
  );
  return findById(result.insertId);
}

export async function update(id, fields) {
  await updateById("photos", id, fields);
  return findById(id);
}

export async function remove(id) {
  await db.query("DELETE FROM photos WHERE id = ?", [id]);
}
