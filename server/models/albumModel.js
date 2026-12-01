import db from "../config/db.js";
import { updateById } from "./helpers.js";

const toAlbum = (row) => ({ id: row.id, userId: row.userId, title: row.title });

export async function findByUserId(userId) {
  const [rows] = await db.query("SELECT * FROM albums WHERE userId = ? ORDER BY id", [userId]);
  return rows.map(toAlbum);
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM albums WHERE id = ?", [id]);
  return rows[0] ? toAlbum(rows[0]) : null;
}

export async function create({ userId, title }) {
  const [result] = await db.query("INSERT INTO albums (userId, title) VALUES (?, ?)", [
    userId,
    title,
  ]);
  return findById(result.insertId);
}

export async function update(id, fields) {
  await updateById("albums", id, fields);
  return findById(id);
}

// התמונות של האלבום נמחקות אוטומטית (ON DELETE CASCADE)
export async function remove(id) {
  await db.query("DELETE FROM albums WHERE id = ?", [id]);
}
