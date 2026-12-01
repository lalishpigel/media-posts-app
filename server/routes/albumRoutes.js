import express from "express";
import { listAlbums, createAlbum, updateAlbum, deleteAlbum, getAlbum } from "../controllers/albumController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", listAlbums);
router.get("/:id", getAlbum);
router.post("/", createAlbum);
router.patch("/:id", updateAlbum);
router.delete("/:id", deleteAlbum);

export default router;
