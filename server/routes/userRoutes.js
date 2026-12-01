import express from "express";
import { getUser, login, register, usernameExists } from "../controllers/userController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// פתוחים (הרשמה / התחברות / בדיקת זמינות שם משתמש)
router.get("/exists", usernameExists);
router.post("/login", login);
router.post("/", register);

// מוגן
router.get("/:id", requireAuth, getUser);

export default router;
