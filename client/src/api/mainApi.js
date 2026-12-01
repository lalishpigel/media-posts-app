import { getToken, clearSession } from "./session";

// כתובת השרת. אפשר לשנות דרך קובץ .env (ראה .env.example)
export const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// שגיאה עם קוד ה-HTTP, כדי שהקוראים יוכלו להבדיל בין 403 / 404 / 409 וכו'
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// כל הבקשות עוברות כאן: כותרת Authorization, טיפול בשגיאות ו-204.
// auth:false מיועד רק להתחברות / הרשמה / בדיקת שם משתמש.
export async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("לא ניתן להתחבר לשרת", 0);
  }

  // טוקן פג / לא תקין: מנקים ומחזירים למסך ההתחברות
  if (res.status === 401 && auth) {
    clearSession();
    if (window.location.pathname !== "/login") window.location.assign("/login");
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* אין גוף JSON */
    }
    throw new ApiError(message, res.status);
  }

  return res.status === 204 ? null : res.json();
}

export function getAll(resource) {
  return request(`/${resource}`);
}

export function getByField(resource, field, value) {
  return request(`/${resource}?${field}=${encodeURIComponent(value)}`);
}

export function getByUserId(resource, userId) {
  return getByField(resource, "userId", userId);
}

export function getById(resource, id) {
  return request(`/${resource}/${id}`);
}

export function create(resource, data) {
  return request(`/${resource}`, { method: "POST", body: data });
}

export function patch(resource, id, data) {
  return request(`/${resource}/${id}`, { method: "PATCH", body: data });
}

export function remove(resource, id) {
  return request(`/${resource}/${id}`, { method: "DELETE" });
}
