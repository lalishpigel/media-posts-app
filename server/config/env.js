import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 3000,
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  mysql: {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
};

// נקרא מ-server.js בלבד: עדיף להיכשל בהפעלה עם הודעה ברורה מאשר באמצע בקשה
export function assertServerEnv() {
  const missing = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE", "JWT_SECRET"].filter(
    (key) => !process.env[key]
  );
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(", ")}. See server/.env.example`);
    process.exit(1);
  }
  if (config.jwt.secret.length < 16) {
    console.error("JWT_SECRET is too short (use at least 16 random characters).");
    process.exit(1);
  }
}
