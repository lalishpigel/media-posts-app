import { getAll, create, remove, patch } from './mainApi';

export async function createPost(post) {
  return create("posts", post);
}

export async function updatePost(id, data) {
  return patch("posts", id, data);
}

// השרת מוחק גם את כל התגובות של הפוסט (כולל של משתמשים אחרים)
export async function removePost(postId) {
  return remove("posts", postId);
}

export async function getPosts() {
  return getAll("posts");
}
