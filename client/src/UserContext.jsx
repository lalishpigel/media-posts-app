/* eslint-disable react-refresh/only-export-components */
import { createContext, useState } from "react";
import { setToken, clearSession } from "./api/session";

export const UserContext = createContext();

const EMPTY_USER = { id: "", username: "", name: "", email: "" };

function loadSavedUser() {
  try {
    const saved = localStorage.getItem("user");
    const parsed = saved ? JSON.parse(saved) : null;
    return parsed && typeof parsed === "object" ? parsed : EMPTY_USER;
  } catch {
    // נתונים פגומים ב-localStorage - מתחילים נקי במקום מסך לבן
    localStorage.removeItem("user");
    return EMPTY_USER;
  }
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  // token מגיע מהשרת בהתחברות / הרשמה ונשלח בכל בקשה (ראה api/mainApi.js)
  const login = (loggedUser, token) => {
    setToken(token);
    setUser(loggedUser);
    localStorage.setItem("user", JSON.stringify(loggedUser));
  };

  const logout = () => {
    clearSession();
    setUser(EMPTY_USER);
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}
