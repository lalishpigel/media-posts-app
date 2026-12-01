import db from "../config/db.js";
import { updateById } from "./helpers.js";

const toPost = (row) => ({
  id: row.id,
  userId: row.userId,
  title: row.title,
  body: row.body,
});

export async function findAll(userId) {
  const [rows] =
    userId === undefined
      ? await db.query("SELECT * FROM posts ORDER BY id")
      : await db.query("SELECT * FROM posts WHERE userId = ? ORDER BY id", [userId]);
  return rows.map(toPost);
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM posts WHERE id = ?", [id]);
  return rows[0] ? toPost(rows[0]) : null;
}

export async function create({ userId, title, body }) {
  const [result] = await db.query("INSERT INTO posts (userId, title, body) VALUES (?, ?, ?)", [
    userId,
    title,
    body,
  ]);
  return findById(result.insertId);
}

export async function update(id, fields) {
  await updateById("posts", id, fields);
  return findById(id);
}

// התגובות של הפוסט נמחקות אוטומטית (ON DELETE CASCADE)
export async function remove(id) {
  await db.query("DELETE FROM posts WHERE id = ?", [id]);
}
