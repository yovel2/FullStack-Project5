/* ============================================================
   src/pages/PostsPage.jsx
   Posts list with two filter modes: All Posts / My Posts.
   Filter mode stored in URL query param ?filter=all|mine.
   CRUD for own posts.
   ============================================================ */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllPosts, getPostsByUser, createPost, updatePost, deletePost } from '../api/api';
import cache from '../cache/cache';
import Navbar from '../components/Layout/Navbar';

export default function PostsPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get('filter') || 'all';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editPost, setEditPost] = useState(null); // post being edited
  const [form, setForm] = useState({ title: '', body: '' });
  const [saving, setSaving] = useState(false);

  /* ── Load posts ── */
  const loadPosts = async (f) => {
    setLoading(true);
    const key = f === 'mine' ? `posts-user-${currentUser.id}` : 'posts-all';
    const cached = cache.get(key);
    if (cached) { setPosts(cached); setLoading(false); return; }
    try {
      const data = f === 'mine' ? await getPostsByUser(currentUser.id) : await getAllPosts();
      setPosts(data); cache.set(key, data);
    } catch { setError('Failed to load posts.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadPosts(filter); }, [filter]);

  const setFilter = (f) => setSearchParams({ filter: f });

  /* ── Add post ── */
  const handleAdd = async e => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setSaving(true);
    try {
      const p = await createPost({ userId: currentUser.id, ...form });
      cache.invalidate('posts-all'); cache.invalidate(`posts-user-${currentUser.id}`);
      setPosts(prev => [p, ...prev]);
      setForm({ title: '', body: '' }); setShowForm(false);
    } catch { setError('Failed to create post.'); }
    finally { setSaving(false); }
  };

  /* ── Edit post ── */
  const handleEdit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const p = await updatePost(editPost.id, form);
      const next = posts.map(x => x.id === p.id ? { ...x, ...form } : x);
      setPosts(next);
      cache.invalidate('posts-all'); cache.invalidate(`posts-user-${currentUser.id}`);
      setEditPost(null); setForm({ title: '', body: '' });
    } catch { setError('Failed to update post.'); }
    finally { setSaving(false); }
  };

  /* ── Delete post ── */
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this post?')) return;
    try {
      await deletePost(id);
      const next = posts.filter(p => p.id !== id);
      setPosts(next);
      cache.invalidate('posts-all'); cache.invalidate(`posts-user-${currentUser.id}`);
    } catch { setError('Failed to delete post.'); }
  };

  const openEdit = (post, e) => {
    e.stopPropagation();
    setEditPost(post); setForm({ title: post.title, body: post.body }); setShowForm(false);
  };

  if (loading) return <><Navbar /><div className="loading"><div className="spinner" /> Loading posts…</div></>;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="page-header animate-in">
          <h1>📝 Posts</h1>
          <p>{posts.length} posts {filter === 'mine' ? 'by you' : 'total'}</p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {/* Filter tabs */}
        <div className="toolbar">
          <div className="filter-tabs">
            <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>🌐 All Posts</button>
            <button className={`filter-tab ${filter === 'mine' ? 'active' : ''}`} onClick={() => setFilter('mine')}>👤 My Posts</button>
          </div>
          <button className="add-form-toggle" style={{ flex: 1, marginBottom: 0 }} onClick={() => { setShowForm(s => !s); setEditPost(null); setForm({ title: '', body: '' }); }}>
            ＋ New Post
          </button>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="add-form animate-in">
            <h3>New Post</h3>
            <form onSubmit={handleAdd}>
              <div className="form-group"><label>Title</label><input type="text" placeholder="Post title…" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
              <div className="form-group"><label>Body</label><textarea rows={4} placeholder="What's on your mind?" value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              <div style={{ display: 'flex', gap: '.8rem' }}>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Publish'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Edit modal */}
        {editPost && (
          <div className="modal-overlay" onClick={() => setEditPost(null)}>
            <div className="modal animate-in" onClick={e => e.stopPropagation()}>
              <h2>✏️ Edit Post</h2>
              <form onSubmit={handleEdit}>
                <div className="form-group"><label>Title</label><input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus /></div>
                <div className="form-group"><label>Body</label><textarea rows={4} value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} style={{ resize: 'vertical' }} /></div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setEditPost(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>{saving ? '…' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Post grid */}
        {posts.length === 0
          ? <div className="empty-state"><div className="empty-state-icon">📭</div><p>No posts found.</p></div>
          : (
            <div className="card-grid animate-in">
              {posts.map(post => (
                <div key={post.id} className="post-card" onClick={() => navigate(`/posts/${post.id}`)}>
                  <div className="post-card-title">{post.title}</div>
                  <div className="post-card-body">{post.body}</div>
                  {post.userId === currentUser.id && (
                    <div className="card-actions" onClick={e => e.stopPropagation()}>
                      <button className="btn btn-ghost btn-sm" onClick={e => openEdit(post, e)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={e => handleDelete(post.id, e)}>🗑️ Delete</button>
                    </div>
                  )}
                  <div className="post-author">
                    {post.userId === currentUser.id ? '👤 You' : `User #${post.userId}`}
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
