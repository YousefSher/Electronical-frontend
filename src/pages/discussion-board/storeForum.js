import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { useAuth } from '../../setup/app-context-manager/AuthContext.js';
import './discussionBoard.css';

export default function StoreForum() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const [forumName, setForumName] = useState("Store Forum");

  useEffect(() => {
    fetchPosts(1);
    if (user) {
      checkSubscription();
    }
  }, [id, user]);

  const fetchPosts = async (p) => {
    try {
      setLoading(true);
      const response = await discussionService.getForumPosts(id, p, 20);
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
    <div className="discussion-container">
      <div className="discussion-header">
        <h1>{forumName}</h1>
        <div>
          {user && (
            <button 
              className={isSubscribed ? "btn-secondary" : "btn-primary"} 
              onClick={isSubscribed ? handleUnsubscribe : handleSubscribe}
              disabled={subLoading}
              style={{ marginRight: '10px' }}
            >
              {subLoading ? "Wait..." : isSubscribed ? "Unsubscribe" : "Subscribe"}
            </button>
          )}
          <button className="btn-secondary" onClick={() => navigate('/discussions')}>
            Back to Discussions
          </button>
        </div>
      </div>

      <div className="discussion-content">
        {loading ? (
          <div className="loading-spinner">Loading posts...</div>
        ) : (
          <div className="post-list">
            {posts.length === 0 ? (
              <p>No posts found in this forum. Be the first to start a discussion!</p>
            ) : (
              posts.map(post => (
                <Link to={`/discussions/post/${post.id}`} key={post.id} className="post-card">
                  <h2 className="post-title">{post.title}</h2>
                  <div className="post-meta">
                    <span className="post-category">{post.category || 'General'}</span>
                    <span>By {post.authorUsername}</span>
                    <span>{post.commentCount} comments</span>
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="post-snippet">
                    {post.description}
                  </div>
                </Link>
              ))
            )}
            
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
              <button className="btn-secondary" disabled={page === 1} onClick={() => fetchPosts(page - 1)}>← Prev</button>
              <span>Page {page}</span>
              <button className="btn-secondary" disabled={!hasNext} onClick={() => fetchPosts(page + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
