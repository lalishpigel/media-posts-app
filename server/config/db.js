import mysql from "mysql2/promise";
import { config } from "./env.js";

const pool = mysql.createPool({
  ...config.mysql,
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4", // עברית ואמוג'י
});

export default pool;
