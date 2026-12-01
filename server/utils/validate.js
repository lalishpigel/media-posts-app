import { HttpError } from "./httpError.js";

const MAX_ID = 4294967295; // INT UNSIGNED

// מקבל מספר או מחרוזת של ספרות בלבד (ה-id מגיע מה-URL כמחרוזת)
export function toId(value, name = "id") {
  const valid =
    (typeof value === "number" && Number.isInteger(value)) ||
    (typeof value === "string" && /^\d+$/.test(value));
  const n = valid ? Number(value) : NaN;
  if (!Number.isInteger(n) || n <= 0 || n > MAX_ID) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }
  return n;
}

export function toNonNegativeInt(value, name, fallback, max = Infinity) {
  if (value === undefined || value === "") return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new HttpError(400, `${name} must be a non-negative integer`);
  }
  return Math.min(Number(value), max);
}

// מחרוזת חובה, לא ריקה אחרי trim
export function requiredString(value, name, max) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${name} is required`);
  }
  const v = value.trim();
  if (v.length > max) throw new HttpError(400, `${name} must be at most ${max} characters`);
  return v;
}

// מחרוזת אופציונלית: חסר / null / ריק => null
export function optionalString(value, name, max) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") throw new HttpError(400, `${name} must be a string`);
  const v = value.trim();
  if (!v) return null;
  if (v.length > max) throw new HttpError(400, `${name} must be at most ${max} characters`);
  return v;
}

// טקסט חופשי (תוכן פוסט): מותר ריק, לא עושים trim כדי לשמור על שורות חדשות
export function textField(value, name, max) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${name} must be a string`);
  if (value.length > max) throw new HttpError(400, `${name} must be at most ${max} characters`);
  return value;
}

export function toBoolean(value, name) {
  if (typeof value !== "boolean") throw new HttpError(400, `${name} must be true or false`);
  return value;
}

export function requiredEmail(value, name = "email") {
  const email = requiredString(value, name, 100);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, `${name} is not a valid email address`);
  }
  return email;
}

export function requiredUrl(value, name, max = 2000) {
  const url = requiredString(value, name, max);
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new HttpError(400, `${name} must be a valid URL`);
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new HttpError(400, `${name} must start with http:// or https://`);
  }
  return url;
}

// אובייקט אופציונלי (למשל address / company)
export function optionalObject(value, name) {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, `${name} must be an object`);
  }
  return value;
}

// הגוף חייב להיות אובייקט (express.json עשוי להחזיר undefined / מערך / מחרוזת)
export function bodyObject(req) {
  const body = req.body;
  if (body === undefined || body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
  return body;
}

// 404 אם לא קיים, 403 אם שייך למשתמש אחר
export function assertOwner(item, ownerId, userId, label) {
  if (!item) throw new HttpError(404, `${label} not found`);
  if (ownerId !== userId) throw new HttpError(403, "You do not have permission to do this");
}
