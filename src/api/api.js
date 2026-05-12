/* ============================================================
   src/api/api.js
   Central API layer — all fetch calls go through here.
   Base URL points to JSON-Server on port 3001.
   ============================================================ */

const BASE_URL = 'http://localhost:3001';

/** Generic request helper */
async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error ${response.status}: ${error}`);
  }
  // DELETE returns 200 with empty body
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ─── Users ───────────────────────────────────────────────────
export const getUsers = () => request('/users');
export const getUserById = (id) => request(`/users/${id}`);
export const getUsersByUsername = (username) =>
  request(`/users?username=${encodeURIComponent(username)}`);
export const createUser = (data) =>
  request('/users', { method: 'POST', body: JSON.stringify(data) });

// ─── Todos ───────────────────────────────────────────────────
export const getTodosByUser = (userId) => request(`/todos?userId=${userId}`);
export const createTodo = (data) =>
  request('/todos', { method: 'POST', body: JSON.stringify(data) });
export const updateTodo = (id, data) =>
  request(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteTodo = (id) =>
  request(`/todos/${id}`, { method: 'DELETE' });

// ─── Posts ───────────────────────────────────────────────────
export const getAllPosts = () => request('/posts');
export const getPostsByUser = (userId) => request(`/posts?userId=${userId}`);
export const getPostById = (id) => request(`/posts/${id}`);
export const createPost = (data) =>
  request('/posts', { method: 'POST', body: JSON.stringify(data) });
export const updatePost = (id, data) =>
  request(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deletePost = (id) =>
  request(`/posts/${id}`, { method: 'DELETE' });

// ─── Comments ────────────────────────────────────────────────
export const getCommentsByPost = (postId) => request(`/comments?postId=${postId}`);
export const createComment = (data) =>
  request('/comments', { method: 'POST', body: JSON.stringify(data) });
export const updateComment = (id, data) =>
  request(`/comments/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteComment = (id) =>
  request(`/comments/${id}`, { method: 'DELETE' });

// ─── Albums ──────────────────────────────────────────────────
export const getAlbumsByUser = (userId) => request(`/albums?userId=${userId}`);
export const getAlbumById = (id) => request(`/albums/${id}`);

// ─── Photos (paginated) ──────────────────────────────────────
/** Fetches a page of photos for an album.
 *  json-server v1 uses _page + _per_page (not _start).
 *  page = 1-based index, limit = page size.
 */
export const getPhotosByAlbum = (albumId, page = 1, limit = 12) =>
  request(`/photos?albumId=${albumId}&_page=${page}&_per_page=${limit}`).then(res => res.data || res);
