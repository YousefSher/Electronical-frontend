import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { signalRService } from '../../services/signalrService.js';
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import NavBar from "../../common/Navbar/Navbar.js";
import { ManageForumModal } from '../store-page/components/StoreModals.js';
import './discussionBoard.css';

export default function DiscussionBoard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [showManageForum, setShowManageForum] = useState(false);

  useEffect(() => {
    fetchPosts();
    if (user) {
      fetchSubscriptions();
    }

    const handleSignalRMessage = (data) => {
      // Depending on the data structure, handle real-time new posts
      // Example: if (data.type === 'NewPost') { fetchPosts(); }
      console.log('Realtime message in DiscussionBoard:', data);
    };
    signalRService.onMessage(handleSignalRMessage);
    if (signalRService.getConnectionState() !== 'Connected') {
      signalRService.startConnection().catch(console.error);
    }
    return () => {
      signalRService.removeMessageCallback(handleSignalRMessage);
    };
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.searchPhrase = searchTerm;
      if (category) params.category = category;
      
      const response = await discussionService.getPosts(params);
      const data = response.data || response;
      const postsArray = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : (Array.isArray(data.Items) ? data.Items : []));
      setPosts(postsArray);
    } catch (error) {
      console.error("Failed to fetch posts", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await discussionService.getMyForumSubscriptions();
      const data = response.data || response;
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch subscriptions", error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts();
  };

  return (<><NavBar user={user} onLogout={logout} />
    <div className="discussion-container">
      <div className="discussion-header">
        <h1>Discussion Board</h1>
        <div>
          {user && (user.role === 'StoreOwner' || user.role === 'SuperAdmin' || user.role === 'Admin') && (
            <button className="btn-secondary" onClick={() => setShowManageForum(true)} style={{marginRight: '10px'}}>
              💬 Manage My Forum
            </button>
          )}
          <button className="btn-primary" onClick={() => navigate('/discussions/create')}>
            Create Post
          </button>
        </div>
      </div>

      <div className="discussion-content">
        <form onSubmit={handleSearch} className="form-group" style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search posts..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn-secondary">Search</button>
        </form>

        {user && subscriptions.length > 0 && (
          <div className="subscriptions-section" style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#e0f2fe', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: '#0369a1' }}>My Subscribed Forums</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {subscriptions.map(sub => (
                <Link key={sub.storeForumId} to={`/discussions/forum/${sub.storeForumId}`} style={{ background: 'white', padding: '5px 10px', borderRadius: '15px', textDecoration: 'none', color: '#0369a1', border: '1px solid #bae6fd', fontWeight: 'bold' }}>
                  {sub.forumName}
                </Link>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading-spinner">Loading posts...</div>
        ) : (
          <div className="post-list">
            {posts.length === 0 ? (
              <p>No posts found. Be the first to start a discussion!</p>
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
          </div>
        )}
      </div>

      {showManageForum && <ManageForumModal onClose={() => setShowManageForum(false)} />}
    </div></>
  );
}
