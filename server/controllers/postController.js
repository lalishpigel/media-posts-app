import * as Post from "../models/postModel.js";
import { HttpError } from "../utils/httpError.js";
import {
  assertOwner,
  bodyObject,
  requiredString,
  textField,
  toId,
} from "../utils/validate.js";

const MAX_BODY = 10000;

// GET /posts            כל הפוסטים (כל המשתמשים רואים הכול)
// GET /posts?userId=    הפוסטים של משתמש מסוים
export async function listPosts(req, res) {
  const userId = req.query.userId === undefined ? undefined : toId(req.query.userId, "userId");
  res.json(await Post.findAll(userId));
}

// POST /posts   { title, body? }
export async function createPost(req, res) {
  const body = bodyObject(req);
  const post = await Post.create({
    userId: req.user.id,
    title: requiredString(body.title, "title", 255),
    body: textField(body.body, "body", MAX_BODY),
  });
  res.status(201).json(post);
}

// PATCH /posts/:id   { title? , body? }
export async function updatePost(req, res) {
  const id = toId(req.params.id);
  const body = bodyObject(req);
  const existing = await Post.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Post");

  const fields = {};
  if (body.title !== undefined) fields.title = requiredString(body.title, "title", 255);
  if (body.body !== undefined) fields.body = textField(body.body, "body", MAX_BODY);
  if (Object.keys(fields).length === 0) throw new HttpError(400, "Nothing to update");

  res.json(await Post.update(id, fields));
}

// DELETE /posts/:id   (התגובות נמחקות יחד איתו)
export async function deletePost(req, res) {
  const id = toId(req.params.id);
  const existing = await Post.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Post");
  await Post.remove(id);
  res.status(204).end();
}
