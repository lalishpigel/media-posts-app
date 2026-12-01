import { create, remove, getByUserId, patch } from './mainApi';

export async function createTodo(todo) {
  return create("todos", todo);
}

export async function updateTodo(id, data) {
  return patch("todos", id, data);
}

export async function removeTodo(todoId) {
  return remove("todos", todoId);
}

export async function getTodosByUserId(userId) {
  return getByUserId("todos", userId);
}
