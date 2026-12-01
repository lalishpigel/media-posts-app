import * as Comment from "../models/commentModel.js";
import * as Post from "../models/postModel.js";
import * as User from "../models/userModel.js";
import { HttpError } from "../utils/httpError.js";
import { assertOwner, bodyObject, requiredString, toId } from "../utils/validate.js";

const MAX_BODY = 5000;

// GET /comments?postId=
export async function listComments(req, res) {
  const postId = toId(req.query.postId, "postId");
  res.json(await Comment.findByPostId(postId));
}

// POST /comments   { postId, body }
// השם והאימייל נלקחים מהמשתמש המחובר, לא מהגוף - אי אפשר להתחזות
export async function createComment(req, res) {
  const body = bodyObject(req);
  const postId = toId(body.postId, "postId");
  const text = requiredString(body.body, "body", MAX_BODY);

  if (!(await Post.findById(postId))) throw new HttpError(404, "Post not found");
  const author = await User.findById(req.user.id);
  if (!author) throw new HttpError(401, "User no longer exists");

  const comment = await Comment.create({
    postId,
    userId: author.id,
    name: author.username,
    email: author.email,
    body: text,
  });
  res.status(201).json(comment);
}

// PATCH /comments/:id   { body }
export async function updateComment(req, res) {
  const id = toId(req.params.id);
  const body = bodyObject(req);
  const existing = await Comment.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Comment");

  const text = requiredString(body.body, "body", MAX_BODY);
  res.json(await Comment.update(id, { body: text }));
}

// DELETE /comments/:id
export async function deleteComment(req, res) {
  const id = toId(req.params.id);
  const existing = await Comment.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Comment");
  await Comment.remove(id);
  res.status(204).end();
}
