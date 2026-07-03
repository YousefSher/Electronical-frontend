import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import NavBar from "../../common/Navbar/Navbar.js";
import { useAuth } from '../../setup/app-context-manager/AuthContext.js';
import './discussionBoard.css';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(1);
  const [tags, setTags] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [postDestination, setPostDestination] = useState('general');
  const [myForumId, setMyForumId] = useState(null);
  const [checkingForum, setCheckingForum] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dest = params.get('destination');
    if (dest === 'store') {
        setPostDestination('store');
    }

    if (user && user.role === 'StoreOwner') {
      const fetchMyForum = async () => {
        setCheckingForum(true);
        try {
            const response = await discussionService.getAllForums(1, 500);
            const data = response.data || response;
            const forumsArray = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : (Array.isArray(data.Items) ? data.Items : []));
            const myForum = forumsArray.find(f => f.ownerUsername === user.username);
            if (myForum) {
                setMyForumId(myForum.id);
            }
        } catch (err) {
            console.error("Failed to check for user's forum", err);
        }
        setCheckingForum(false);
      };
      fetchMyForum();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (postDestination === 'store' && !myForumId) {
        setError("We couldn't load your store forum ID. Please wait or make sure the backend is restarted.");
        setSubmitting(false);
        return;
    }

    try {
      const tagList = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
      const postData = {
        title,
        description,
        category: parseInt(category),
        tagNames: tagList,
        imageUrls: [],
        storeForumId: postDestination === 'store' ? myForumId : null
      };

      const response = await discussionService.createPost(postData);
      const data = response.data || response;
      navigate(`/discussions/post/${data.id || data.postId || ''}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create post. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <NavBar user={user} onLogout={logout} />
      <div className="discussion-container">
        <div className="discussion-content">
          <div className="discussion-header" style={{ marginBottom: '20px' }}>
            <button className="btn-secondary" onClick={() => navigate('/discussions')}>
              ← Back to Discussions
            </button>
          </div>

          <div className="post-detail-container">
            <h1 style={{ fontSize: '2.5rem', marginBottom: '30px', color: 'var(--discussion-text-main)' }}>Create a New Post</h1>
            {error && <div style={{ color: '#dc2626', backgroundColor: 'rgba(254, 226, 226, 0.5)', padding: '15px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #fecaca' }}>{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={200}
                  placeholder="What is your post about?"
                />
              </div>

              {user && user.role === 'StoreOwner' && (
                <div className="form-group" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                  <label className="form-label">Post Destination</label>
                  {checkingForum ? (
                    <p style={{ color: 'var(--discussion-text-muted)', margin: 0, fontSize: '0.9rem' }}>Checking your forum...</p>
                  ) : (
                    <select 
                      className="form-control" 
                      value={postDestination}
                      onChange={(e) => setPostDestination(e.target.value)}
                    >
                      <option value="general">General Discussion Board</option>
                      {myForumId && <option value="store">My Store Forum</option>}
                    </select>
                  )}
                  {!checkingForum && !myForumId && postDestination === 'general' && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--discussion-text-muted)', marginTop: '8px', marginBottom: 0 }}>
                      You haven't created a store forum yet, or it couldn't be loaded. You can only post to the General Discussion Board.
                    </p>
                  )}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Category</label>
                <select 
                  className="form-control" 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value={1}>Question</option>
                  <option value={2}>Discussion</option>
                  <option value={3}>Repair Guide</option>
                  <option value={4}>Product Request</option>
                  <option value={5}>Ads And Offers</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-control" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Provide more details..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="electronics, repair, question"
                />
              </div>

              <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-primary" disabled={submitting} style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
                  {submitting ? 'Posting...' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
