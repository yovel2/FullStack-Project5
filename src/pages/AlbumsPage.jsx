/* ============================================================
   src/pages/AlbumsPage.jsx
   Lists the current user's albums.
   Route: /users/:userId/albums
   ============================================================ */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAlbumsByUser } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function AlbumsPage() {
  const { userId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const key = `albums-${userId}`;
    const cached = cache.get(key);
    if (cached) { setAlbums(cached); setLoading(false); return; }
    getAlbumsByUser(userId)
      .then(data => { setAlbums(data); cache.set(key, data); })
      .catch(() => setError('Failed to load albums.'))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading albums…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>🖼️ My Albums</h1>
          <p>{albums.length} albums</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {albums.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📁</div><p>No albums found.</p></div>
          : (
            <div className="card-grid animate-in">
              {albums.map(album => (
                <div key={album.id} className="album-card"
                  onClick={() => navigate(`/users/${userId}/albums/${album.id}/photos`)}>
                  {/* Deterministic preview image based on album id */}
                  <img
                    className="album-thumb"
                    src={`https://picsum.photos/seed/album${album.id}/400/225`}
                    alt={album.title}
                    loading="lazy"
                  />
                  <div className="album-title">#{album.id} — {album.title}</div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
