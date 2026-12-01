// יוצר את מסד הנתונים והטבלאות לפי database/schema.sql
//   npm run db:init     - יוצר מה שחסר (לא נוגע בנתונים קיימים)
//   npm run db:reset    - !!! מוחק את כל הטבלאות של האפליקציה ובונה מחדש
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { config } from "../config/env.js";

const reset = process.argv.includes("--reset");
const { host, user, password, database } = config.mysql;

if (!host || !user || !database) {
  console.error("Missing MYSQL_HOST / MYSQL_USER / MYSQL_DATABASE. See server/.env.example");
  process.exit(1);
}
if (!/^[A-Za-z0-9_]+$/.test(database)) {
  console.error("MYSQL_DATABASE may contain only letters, digits and underscores.");
  process.exit(1);
}

const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../database/schema.sql");
const schema = await fs.readFile(schemaPath, "utf8");

// כולל טבלאות הקישור הישנות מהגרסה הקודמת של השרת
const TABLES = [
  "posts_of_user", "todos_of_user", "comments_of_posts",
  "photos", "albums", "comments", "posts", "todos", "passwords", "users",
];

const conn = await mysql.createConnection({ host, user, password, multipleStatements: true, charset: "utf8mb4" });
try {
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.query(`USE \`${database}\``);

  if (reset) {
    console.log(`Dropping existing tables in "${database}"...`);
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of TABLES) await conn.query(`DROP TABLE IF EXISTS \`${table}\``);
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
  }

  await conn.query(schema);
  console.log(`Database "${database}" is ready.`);
} catch (err) {
  console.error(`Database setup failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await conn.end();
}
