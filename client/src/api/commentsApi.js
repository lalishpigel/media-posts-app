import { create, remove, patch, getByField } from './mainApi';

// שולחים רק { postId, body }: השם והאימייל נקבעים בשרת לפי המשתמש המחובר
export async function createComment(comment) {
  return create("comments", comment);
}

export async function updateComment(id, data) {
  return patch("comments", id, data);
}

export async function removeComment(commentId) {
  return remove("comments", commentId);
}

export async function getCommentsByPostId(postId) {
  return getByField("comments", "postId", postId);
}
