// שמירת ה-JWT בדפדפן. פרטי המשתמש עצמם נשמרים ב-UserContext (מפתח "user").
const TOKEN_KEY = "token";
const USER_KEY = "user";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* אחסון חסום (למשל מצב פרטי) - ההתחברות תעבוד עד לרענון */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* אין מה לנקות */
  }
}
