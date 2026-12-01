import express from "express";
import { listPhotos, createPhoto, updatePhoto, deletePhoto } from "../controllers/photoController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", listPhotos);

router.post("/", createPhoto);
router.patch("/:id", updatePhoto);
router.delete("/:id", deletePhoto);

export default router;
