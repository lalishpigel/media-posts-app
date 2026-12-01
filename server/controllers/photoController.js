import * as Album from "../models/albumModel.js";
import * as Photo from "../models/photoModel.js";
import { HttpError } from "../utils/httpError.js";
import {
  assertOwner,
  bodyObject,
  requiredString,
  requiredUrl,
  toId,
  toNonNegativeInt,
} from "../utils/validate.js";

const MAX_LIMIT = 100;

// לתמונה אין בעלים משלה: הבעלים הוא הבעלים של האלבום שלה
async function assertPhotoOwner(id, userId) {
  const ownerId = await Photo.findOwnerId(id);
  if (ownerId === null) throw new HttpError(404, "Photo not found");
  assertOwner(true, ownerId, userId, "Photo");
}

// GET /photos?albumId=&_start=&_limit=
export async function listPhotos(req, res) {
  const albumId = toId(req.query.albumId, "albumId");
  const album = await Album.findById(albumId);
  assertOwner(album, album?.userId, req.user.id, "Album");

  const start = toNonNegativeInt(req.query._start, "_start", 0);
  const limit = toNonNegativeInt(req.query._limit, "_limit", MAX_LIMIT, MAX_LIMIT);
  res.json(await Photo.findByAlbumId(albumId, { start, limit }));
}

// POST /photos   { albumId, title, url, thumbnailUrl? }
export async function createPhoto(req, res) {
  const body = bodyObject(req);
  const albumId = toId(body.albumId, "albumId");
  const album = await Album.findById(albumId);
  assertOwner(album, album?.userId, req.user.id, "Album");

  const url = requiredUrl(body.url, "url");
  const photo = await Photo.create({
    albumId,
    title: requiredString(body.title, "title", 255),
    url,
    thumbnailUrl: body.thumbnailUrl ? requiredUrl(body.thumbnailUrl, "thumbnailUrl") : url,
  });
  res.status(201).json(photo);
}

// PATCH /photos/:id   { title? , url? , thumbnailUrl? }
export async function updatePhoto(req, res) {
  const id = toId(req.params.id);
  const body = bodyObject(req);
  await assertPhotoOwner(id, req.user.id);

  const fields = {};
  if (body.title !== undefined) fields.title = requiredString(body.title, "title", 255);
  if (body.url !== undefined) fields.url = requiredUrl(body.url, "url");
  if (body.thumbnailUrl !== undefined) {
    fields.thumbnailUrl = requiredUrl(body.thumbnailUrl, "thumbnailUrl");
  }
  if (Object.keys(fields).length === 0) throw new HttpError(400, "Nothing to update");

  res.json(await Photo.update(id, fields));
}

// DELETE /photos/:id
export async function deletePhoto(req, res) {
  const id = toId(req.params.id);
  await assertPhotoOwner(id, req.user.id);
  await Photo.remove(id);
  res.status(204).end();
}
