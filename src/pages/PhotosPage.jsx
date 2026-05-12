/* ============================================================
   src/pages/PhotosPage.jsx
   Progressive photo loading (12 at a time via _start + _limit).
   Route: /users/:userId/albums/:albumId/photos
   ============================================================ */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAlbumById, getPhotosByAlbum } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

const PAGE_SIZE = 12;

export default function PhotosPage() {
  const { userId, albumId } = useParams();
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  /* ── Initial load ── */
  useEffect(() => {
    setPhotos([]); setPage(1); setHasMore(true); setLoading(true);

    const albumKey = `album-${albumId}`;
    const albumPromise = cache.get(albumKey)
      ? Promise.resolve(cache.get(albumKey))
      : getAlbumById(albumId).then(d => { cache.set(albumKey, d); return d; });

    albumPromise
      .then(a => setAlbum(a))
      .catch(() => setError('Failed to load album.'));

    getPhotosByAlbum(albumId, 1, PAGE_SIZE)
      .then(data => {
        setPhotos(data);
        setPage(2);
        setHasMore(data.length === PAGE_SIZE);
      })
      .catch(() => setError('Failed to load photos.'))
      .finally(() => setLoading(false));
  }, [albumId]);

  /* ── Load more ── */
  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const data = await getPhotosByAlbum(albumId, page, PAGE_SIZE);
      setPhotos(prev => [...prev, ...data]);
      setPage(p => p + 1);
      setHasMore(data.length === PAGE_SIZE);
    } catch { setError('Failed to load more photos.'); }
    finally { setLoadingMore(false); }
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading photos…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <button className="back-link" onClick={() => navigate(`/users/${userId}/albums`)}>← Back to Albums</button>

        <div className="page-header animate-in">
          <h1>📷 {album?.title || `Album #${albumId}`}</h1>
          <p>Showing {photos.length} photos{hasMore ? ' — scroll down to load more' : ' — all photos loaded'}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="photo-grid animate-in">
          {photos.map(photo => (
            <div key={photo.id} className="photo-card">
              <img
                src={photo.thumbnailUrl}
                alt={photo.title}
                loading="lazy"
                onError={e => { e.target.src = `https://picsum.photos/seed/${photo.id}/150/150`; }}
              />
              <div className="photo-caption" title={photo.title}>{photo.title}</div>
            </div>
          ))}
        </div>

        {hasMore && (
          <button className="btn btn-secondary load-more-btn" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Loading…</> : '⬇ Load More Photos'}
          </button>
        )}

        {!hasMore && photos.length > 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem', fontSize: '.9rem' }}>
            ✅ All {photos.length} photos loaded
          </p>
        )}
      </div>
    </div>
  );
}
