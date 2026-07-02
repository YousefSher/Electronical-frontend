import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { signalRService } from '../../services/signalrService.js';
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import NavBar from "../../common/Navbar/Navbar.js";
import './discussionBoard.css';

export default function DiscussionBoard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPosts();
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

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts();
  };

  return (<><NavBar user={user} onLogout={logout} />
    <div className="discussion-container">
      <div className="discussion-header">
        <h1>Discussion Board</h1>
        <button className="btn-primary" onClick={() => navigate('/discussions/create')}>
          Create Post
        </button>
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
    </div></>
  );
}
