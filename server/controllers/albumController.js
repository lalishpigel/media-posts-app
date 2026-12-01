import * as Album from "../models/albumModel.js";
import { HttpError } from "../utils/httpError.js";
import { assertOwner, bodyObject, requiredString, toId } from "../utils/validate.js";

// GET /albums?userId=   (רק האלבומים של המשתמש המחובר)
export async function listAlbums(req, res) {
  const userId = req.query.userId === undefined ? req.user.id : toId(req.query.userId, "userId");
  if (userId !== req.user.id) throw new HttpError(403, "You do not have permission to do this");
  res.json(await Album.findByUserId(userId));
}

// GET /albums/:id
export async function getAlbum(req, res) {
  const album = await Album.findById(toId(req.params.id));
  assertOwner(album, album?.userId, req.user.id, "Album");
  res.json(album);
}

// POST /albums   { title }
export async function createAlbum(req, res) {
  const body = bodyObject(req);
  const album = await Album.create({
    userId: req.user.id,
    title: requiredString(body.title, "title", 255),
  });
  res.status(201).json(album);
}

// PATCH /albums/:id   { title }
export async function updateAlbum(req, res) {
  const id = toId(req.params.id);
  const body = bodyObject(req);
  const existing = await Album.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Album");
  res.json(await Album.update(id, { title: requiredString(body.title, "title", 255) }));
}

// DELETE /albums/:id   (התמונות נמחקות יחד איתו)
export async function deleteAlbum(req, res) {
  const id = toId(req.params.id);
  const existing = await Album.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Album");
  await Album.remove(id);
  res.status(204).end();
}
