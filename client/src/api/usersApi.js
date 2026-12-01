import { request, getById } from "./mainApi";

/* ---------- USERS ---------- */

// מחזיר { token, user } או null אם שם המשתמש / הסיסמה שגויים
export async function loginUser(username, password) {
  try {
    return await request("/users/login", {
      method: "POST",
      body: { username, password },
      auth: false,
    });
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}

export async function isUsernameTaken(username) {
  const { exists } = await request(`/users/exists?username=${encodeURIComponent(username)}`, {
    auth: false,
  });
  return exists;
}

// מקבל את כל פרטי הפרופיל כולל password; מחזיר { token, user }
export function createUser(profile) {
  return request("/users", { method: "POST", body: profile, auth: false });
}

export function getUserDetails(id) {
  return getById("users", id);
}
