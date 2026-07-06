import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { useAuth } from '../../setup/app-context-manager/AuthContext.js';
import NavBar from "../../common/Navbar/Navbar.js";
import './discussionBoard.css';

export default function StoreForum() {
  const { id } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const [forumName, setForumName] = useState("Store Forum");
  const [checkingSub, setCheckingSub] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPosts(1);
    if (user) {
      setCheckingSub(true);
      checkSubscription().finally(() => setCheckingSub(false));
    }
  }, [id, user]);

  const fetchPosts = async (p, search = searchTerm) => {
    try {
      setLoading(true);
      const response = await discussionService.getForumPosts(id, p, 20, search);
      const data = response.data || response;
      const items = Array.isArray(data) ? data : (data.items || data.Items || []);
      setPosts(items);
      setHasNext(data.hasNextPage || data.HasNextPage || items.length === 20);
      setPage(p);
    } catch (error) {
      console.error("Failed to fetch forum posts", error);
    } finally {
      setLoading(false);
    }
  };

  const checkSubscription = async () => {
    try {
      const response = await discussionService.getMyForumSubscriptions();
      const subs = response.data || response || [];
      const sub = subs.find(s => s.storeForumId === parseInt(id) || s.StoreForumId === parseInt(id));
      if (sub) {
        setIsSubscribed(true);
        setForumName(sub.forumName || sub.ForumName);
      } else {
        setIsSubscribed(false);
      }
    } catch (error) {
      console.error("Failed to check subscription", error);
    }
  };

  const handleSubscribe = async () => {
    setSubLoading(true);
    try {
      await discussionService.subscribeToForum(id);
      setIsSubscribed(true);
    } catch (error) {
      alert("Failed to subscribe");
    }
    setSubLoading(false);
  };

  const handleUnsubscribe = async () => {
    setSubLoading(true);
    try {
      await discussionService.unsubscribeFromForum(id);
      setIsSubscribed(false);
    } catch (error) {
      alert("Failed to unsubscribe");
    }
    setSubLoading(false);
  };

  return (
    <>
      <NavBar user={user} onLogout={logout} />
      <div className="discussion-container">
        
        <div className="discussion-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '20px' }}>
          <button className="btn-secondary" onClick={() => navigate('/discussions')} style={{ alignSelf: 'flex-start' }}>
            ← Back to Discussions
          </button>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginTop: '20px' }}>
            <h1 style={{ fontSize: '3rem', margin: 0 }}>{forumName}</h1>
            <div>
              {user && (
                <button 
                  className={isSubscribed ? "btn-secondary" : "btn-primary"} 
                  onClick={isSubscribed ? handleUnsubscribe : handleSubscribe}
                  disabled={subLoading || checkingSub}
                  style={{ minWidth: '150px' }}
                >
                  {checkingSub ? "Loading..." : subLoading ? "Processing..." : isSubscribed ? "✓ Subscribed" : "+ Subscribe"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="discussion-content">
          <form onSubmit={(e) => { e.preventDefault(); fetchPosts(1, searchTerm); }} className="form-group" style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search posts in this forum..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '0 30px' }}>Search</button>
          </form>

          {loading ? (
            <div className="loading-spinner">Loading forum posts...</div>
          ) : (
            <div className="post-list">
              {posts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '16px' }}>
                  <h3 style={{ color: 'var(--discussion-text-muted)' }}>No posts found in this forum.</h3>
                  <p>Be the first to start a discussion!</p>
                </div>
              ) : (
                posts.map(post => (
                  <Link to={`/discussions/post/${post.id}`} key={post.id} className="post-card">
                    <h2 className="post-title">{post.title}</h2>
                    <div className="post-meta">
                      <span className="post-category">{post.category || 'General'}</span>
                      <span>By <strong>{post.authorUsername}</strong></span>
                      <span>{post.commentCount} comments</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="post-snippet">
                      {post.description}
                    </div>
                  </Link>
                ))
              )}
              
              {(page > 1 || hasNext) && (
                <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button className="btn-secondary" disabled={page === 1} onClick={() => fetchPosts(page - 1)}>← Previous</button>
                  <span style={{ fontWeight: 'bold' }}>Page {page}</span>
                  <button className="btn-secondary" disabled={!hasNext} onClick={() => fetchPosts(page + 1)}>Next →</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
