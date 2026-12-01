import db from "../config/db.js";

// UPDATE חלקי. שמות העמודות מגיעים רק מרשימה קבועה בקונטרולר, לא מהמשתמש.
export async function updateById(table, id, fields) {
  const columns = Object.keys(fields);
  if (columns.length === 0) return;
  const setSql = columns.map((column) => `\`${column}\` = ?`).join(", ");
  await db.query(`UPDATE \`${table}\` SET ${setSql} WHERE id = ?`, [
    ...columns.map((column) => fields[column]),
    id,
  ]);
}
