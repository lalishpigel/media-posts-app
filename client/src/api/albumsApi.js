import { create, getByUserId, getById } from './mainApi';

export async function createAlbum(album) {
  return create("albums", album);
}

export async function getAlbumsByUserId(userId) {
  return getByUserId("albums", userId);
}

export async function getAlbumById(albumId) {
  return getById("albums", albumId);
}
