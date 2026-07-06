import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { signalRService } from '../../services/signalrService.js';
import { useAuth } from "../../setup/app-context-manager/AuthContext.js";
import NavBar from "../../common/Navbar/Navbar.js";
import './discussionBoard.css';

// Manage Forum Modal specifically for the Discussion Board
function ManageForumModal({ onClose }) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [hasForum, setHasForum] = useState(false);
    const [subscriberCount, setSubscriberCount] = useState(0);
    const [forumName, setForumName] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        checkForum();
    }, []);

    async function checkForum() {
        setLoading(true);
        try {
            const data = await discussionService.getMyForumSubscribers();
            setHasForum(true);
            setSubscriberCount(data || 0);
        } catch (e) {
            setHasForum(false);
        }
        setLoading(false);
    }

    async function handleCreate() {
        if (!forumName.trim()) return alert("Name required");
        setSaving(true);
        try {
            await discussionService.createForum({ name: forumName });
            checkForum();
            alert("Forum created!");
        } catch (e) {
            alert("Failed to create forum.");
        }
        setSaving(false);
    }

    async function handleRename() {
        if (!forumName.trim()) return alert("Name required");
        setSaving(true);
        try {
            await discussionService.updateMyForumName(forumName);
            alert("Forum renamed!");
        } catch (e) {
            alert("Failed to rename.");
        }
        setSaving(false);
    }

    async function handleDelete() {
        if (!window.confirm("Delete your forum forever?")) return;
        setSaving(true);
        try {
            // Find our forum ID first
            const forumsResp = await discussionService.getAllForums();
            const forums = forumsResp.data || forumsResp.items || forumsResp.Items || forumsResp;
            const myForum = forums.find(f => f.ownerUsername === user.username);
            
            if (myForum) {
                // Fetch all posts for this forum to delete them (bypassing backend FK constraints)
                const postsResp = await discussionService.getForumPosts(myForum.id, 1, 1000);
                const postsData = postsResp.data || postsResp.items || postsResp.Items || postsResp;
                const posts = Array.isArray(postsData) ? postsData : (postsData.items || postsData.Items || []);
                
                for (const post of posts) {
                    try {
                        await discussionService.deletePost(post.id);
                    } catch (err) {
                        console.error("Failed to delete post:", post.id, err);
                    }
                }
            }

            await discussionService.deleteMyForum();
            setHasForum(false);
            setForumName("");
            alert("Forum deleted.");
        } catch (e) {
            console.error("Error deleting forum:", e);
            alert("Failed to delete.");
        }
        setSaving(false);
    }

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
            <div className="post-detail-container" style={{ width: '400px', margin: 0, padding: '30px' }}>
                <h3 style={{ marginTop: 0 }}>Manage Store Forum</h3>
                {loading ? <div className="loading-spinner" style={{ height: '100px' }}>Loading...</div> : (
                    hasForum ? (
                        <>
                            <p style={{marginBottom: "20px", color: 'var(--discussion-text-muted)'}}>You have a store forum with <strong>{subscriberCount}</strong> subscribers.</p>
                            <div className="form-group">
                                <label className="form-label">Rename Forum</label>
                                <input className="form-control" value={forumName} onChange={e => setForumName(e.target.value)} placeholder="New Name" />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button className="btn-secondary" onClick={onClose}>Close</button>
                                <button className="btn-primary" onClick={handleRename} disabled={saving}>Rename</button>
                                <button className="btn-danger" onClick={handleDelete} disabled={saving}>Delete Forum</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p style={{marginBottom: "20px", color: 'var(--discussion-text-muted)'}}>Create a forum to engage with your customers!</p>
                            <div className="form-group">
                                <label className="form-label">Forum Name</label>
                                <input className="form-control" value={forumName} onChange={e => setForumName(e.target.value)} placeholder="Store Name Community" />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button className="btn-secondary" onClick={onClose}>Cancel</button>
                                <button className="btn-primary" onClick={handleCreate} disabled={saving}>Create Forum</button>
                            </div>
                        </>
                    )
                )}
            </div>
        </div>
    );
}

function BrowseForumsModal({ onClose }) {
    const [forums, setForums] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchForums = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await discussionService.getAllForums(1, 100, searchTerm);
                const data = response.data || response;
                const forumsArray = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : (Array.isArray(data.Items) ? data.Items : []));
                setForums(forumsArray);
            } catch (err) {
                console.error("Failed to fetch all forums:", err);
                setError("Failed to fetch forums. Did you restart the backend?");
            }
            setLoading(false);
    };

    useEffect(() => {
        fetchForums();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchForums();
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
            <div className="post-detail-container" style={{ width: '500px', maxHeight: '80vh', overflowY: 'auto', margin: 0, padding: '30px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Discover Store Forums</h3>
                
                <form onSubmit={handleSearch} className="search-bar" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search forums by name or store..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ flex: 1 }}
                    />
                    <button type="submit" className="btn-primary">Search</button>
                </form>

                {loading ? <div className="loading-spinner" style={{ height: '100px' }}>Loading...</div> : (
                    error ? (
                        <p style={{ color: 'var(--discussion-error, #dc3545)' }}>{error}</p>
                    ) : forums.length === 0 ? (
                        <p style={{ color: 'var(--discussion-text-muted)' }}>No store forums found.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {forums.map(forum => (
                                <Link 
                                    key={forum.id} 
                                    to={`/discussions/forum/${forum.id}`} 
                                    className="post-card" 
                                    style={{ textDecoration: 'none', padding: '15px' }}
                                    onClick={onClose}
                                >
                                    <h4 style={{ margin: '0 0 5px 0', color: 'var(--discussion-text-light)' }}>{forum.name}</h4>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--discussion-text-muted)' }}>
                                        Owned by {forum.ownerUsername} • {forum.subscriberCount} subscribers
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button className="btn-secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
}

export default function DiscussionBoard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [showManageForum, setShowManageForum] = useState(false);
  const [showBrowseForums, setShowBrowseForums] = useState(false);

  useEffect(() => {
    fetchPosts();
    if (user) {
      fetchSubscriptions();
    }

    const handleSignalRMessage = (data) => {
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

  return (
    <>
      <NavBar user={user} onLogout={logout} />
      <div className="discussion-container">
        <div className="discussion-header">
          <h1>Discussion Board</h1>
          <div style={{ display: 'flex', gap: '15px' }}>
            <button className="btn-secondary" onClick={() => setShowBrowseForums(true)}>
              🔍 Discover Forums
            </button>
            {user && (user.role === 'StoreOwner' || user.role === 'SuperAdmin' || user.role === 'Admin') && (
              <button className="btn-secondary" onClick={() => setShowManageForum(true)}>
                💬 Manage My Forum
              </button>
            )}
            {user && user.role === 'StoreOwner' && (
              <button className="btn-secondary" onClick={() => navigate('/discussions/create?destination=store')}>
                + Post to My Forum
              </button>
            )}
            <button className="btn-primary" onClick={() => navigate('/discussions/create')}>
              + Create Public Post
            </button>
          </div>
        </div>

        <div className="discussion-content">
          <form onSubmit={handleSearch} className="form-group" style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search posts..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '0 30px' }}>Search</button>
          </form>

          {user && subscriptions.length > 0 && (
            <div className="subscriptions-section">
              <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: 'var(--discussion-primary)' }}>My Subscribed Forums</h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {subscriptions.map(sub => (
                  <Link key={sub.storeForumId} to={`/discussions/forum/${sub.storeForumId}`} className="subscription-pill">
                    {sub.forumName}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="loading-spinner">Loading discussions...</div>
          ) : (
            <div className="post-list">
              {posts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--discussion-text-muted)' }}>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No posts found</h3>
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
            </div>
          )}
        </div>

        {showManageForum && <ManageForumModal onClose={() => setShowManageForum(false)} />}
        {showBrowseForums && <BrowseForumsModal onClose={() => setShowBrowseForums(false)} />}
      </div>
    </>
  );
}
