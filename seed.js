/**
 * seed.js — Fetches data from JSONPlaceholder and writes db.json
 * Run once: node seed.js
 * Photo/thumbnail URLs are replaced with picsum.photos for reliability.
 */

import { writeFileSync } from 'fs';

const BASE = 'https://jsonplaceholder.typicode.com';

async function fetchAll(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
  return res.json();
}

console.log('Fetching data from JSONPlaceholder...');

const [users, posts, comments, albums, photos, todos] = await Promise.all([
  fetchAll('/users'),
  fetchAll('/posts'),
  fetchAll('/comments'),
  fetchAll('/albums'),
  fetchAll('/photos'),
  fetchAll('/todos'),
]);

// Replace broken placeholder image URLs with picsum.photos
const fixedPhotos = photos.map(photo => ({
  ...photo,
  url: `https://picsum.photos/seed/${photo.id}/600/400`,
  thumbnailUrl: `https://picsum.photos/seed/${photo.id}/150/150`,
}));

const db = { users, posts, comments, albums, photos: fixedPhotos, todos };

writeFileSync('db.json', JSON.stringify(db, null, 2));
console.log(`✅ db.json created successfully!`);
console.log(`   Users: ${users.length}, Posts: ${posts.length}, Comments: ${comments.length}`);
console.log(`   Albums: ${albums.length}, Photos: ${fixedPhotos.length}, Todos: ${todos.length}`);
