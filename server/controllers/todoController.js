import * as Todo from "../models/todoModel.js";
import { HttpError } from "../utils/httpError.js";
import {
  assertOwner,
  bodyObject,
  requiredString,
  toBoolean,
  toId,
} from "../utils/validate.js";

// GET /todos?userId=   (המשתמש יכול לבקש רק את המשימות של עצמו)
export async function listTodos(req, res) {
  const userId = req.query.userId === undefined ? req.user.id : toId(req.query.userId, "userId");
  if (userId !== req.user.id) throw new HttpError(403, "You do not have permission to do this");
  res.json(await Todo.findByUserId(userId));
}

// POST /todos   { title, completed? }
export async function createTodo(req, res) {
  const body = bodyObject(req);
  const todo = await Todo.create({
    userId: req.user.id, // תמיד מהטוקן, לא מהגוף
    title: requiredString(body.title, "title", 255),
    completed: body.completed === undefined ? false : toBoolean(body.completed, "completed"),
  });
  res.status(201).json(todo);
}

// PATCH /todos/:id   { title? , completed? }  (עדכון חלקי)
export async function updateTodo(req, res) {
  const id = toId(req.params.id);
  const body = bodyObject(req);
  const existing = await Todo.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Todo");

  const fields = {};
  if (body.title !== undefined) fields.title = requiredString(body.title, "title", 255);
  if (body.completed !== undefined) fields.completed = toBoolean(body.completed, "completed");
  if (Object.keys(fields).length === 0) throw new HttpError(400, "Nothing to update");

  res.json(await Todo.update(id, fields));
}

// DELETE /todos/:id
export async function deleteTodo(req, res) {
  const id = toId(req.params.id);
  const existing = await Todo.findById(id);
  assertOwner(existing, existing?.userId, req.user.id, "Todo");
  await Todo.remove(id);
  res.status(204).end();
}
