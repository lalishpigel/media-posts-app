import db from "../config/db.js";
import { updateById } from "./helpers.js";

// MySQL מחזיר TINYINT (0/1); הלקוח מצפה ל-boolean אמיתי
const toTodo = (row) => ({
  id: row.id,
  userId: row.userId,
  title: row.title,
  completed: Boolean(row.completed),
});

export async function findByUserId(userId) {
  const [rows] = await db.query("SELECT * FROM todos WHERE userId = ? ORDER BY id", [userId]);
  return rows.map(toTodo);
}

export async function findById(id) {
  const [rows] = await db.query("SELECT * FROM todos WHERE id = ?", [id]);
  return rows[0] ? toTodo(rows[0]) : null;
}

export async function create({ userId, title, completed }) {
  const [result] = await db.query(
    "INSERT INTO todos (userId, title, completed) VALUES (?, ?, ?)",
    [userId, title, completed]
  );
  return findById(result.insertId);
}

export async function update(id, fields) {
  await updateById("todos", id, fields);
  return findById(id);
}

export async function remove(id) {
  await db.query("DELETE FROM todos WHERE id = ?", [id]);
}
