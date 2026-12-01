import { request, create, remove, patch } from './mainApi';

export async function createPhoto(photo) {
  return create("photos", photo);
}

export async function updatePhoto(id, data) {
  return patch("photos", id, data);
}

export async function removePhoto(photoId) {
  return remove("photos", photoId);
}

export async function getPhotosByAlbumId(albumId, start = 0, limit = 6) {
  return request(
    `/photos?albumId=${encodeURIComponent(albumId)}&_start=${start}&_limit=${limit}`
  );
}
