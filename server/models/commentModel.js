import db from "../config/db.js";
import { updateById } from "./helpers.js";

const toComment = (row) => ({
  id: row.id,
  postId: row.postId,
  userId: row.userId, // null בתגובות ישנות שאין להן משתמש מקושר
  name: row.name,
  email: row.email,
  body: row.body,
});

export async function findByPostId(postId) {
  const [rows] = await db.query("SELECT * FROM comments WHERE postId = ? ORDER BY id", [postId]);
  return rows.map(toComment);
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM comments WHERE id = ?", [id]);
  return rows[0] ? toComment(rows[0]) : null;
}

export async function create({ postId, userId, name, email, body }) {
  const [result] = await db.query(
    "INSERT INTO comments (postId, userId, name, email, body) VALUES (?, ?, ?, ?, ?)",
    [postId, userId, name, email, body]
  );
  return findById(result.insertId);
}

export async function update(id, fields) {
  await updateById("comments", id, fields);
  return findById(id);
}

export async function remove(id) {
  await db.query("DELETE FROM comments WHERE id = ?", [id]);
}
