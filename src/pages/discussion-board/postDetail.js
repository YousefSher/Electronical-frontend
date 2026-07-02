import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { signalRService } from '../../services/signalrService.js';
import { useAuth } from '../../setup/app-context-manager/AuthContext.js';
import NavBar from "../../common/Navbar/Navbar.js";
import './discussionBoard.css';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportReason, setReportReason] = useState('OffensiveContent');
  const [submittingReport, setSubmittingReport] = useState(false);

  const fetchPost = async () => {
    try {
      const response = await discussionService.getPostDetail(id);
      const data = response.data || response;
      setPost(data);
    } catch (error) {
      console.error("Failed to fetch post details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();

    const handleSignalRMessage = (data) => {
      if (data.type === 'NewComment' && data.postId === parseInt(id)) {
        fetchPost();
      }
    };

    signalRService.onMessage(handleSignalRMessage);

    if (signalRService.getConnectionState() !== 'Connected') {
      signalRService.startConnection().catch(console.error);
    }

    return () => {
      signalRService.removeMessageCallback(handleSignalRMessage);
    };
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      await discussionService.addComment(id, newComment);
      setNewComment('');
      fetchPost();
    } catch (err) {
      console.error(err);
      alert('Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReact = async (commentId, type) => {
    try {
      await discussionService.reactToComment(commentId, type);
      fetchPost();
    } catch (err) {
      console.error('Failed to react', err);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      if (user && (user.role === 'Admin' || user.role === 'SuperAdmin') && user.username !== post.authorUsername) {
        await discussionService.adminDeletePost(id);
      } else {
        await discussionService.deletePost(id);
      }
      navigate('/discussions');
    } catch (err) {
      alert("Failed to delete post.");
    }
  };

  const handleDeleteComment = async (commentId, authorUsername) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      if (user && (user.role === 'Admin' || user.role === 'SuperAdmin') && user.username !== authorUsername) {
        await discussionService.adminDeleteComment(commentId);
      } else {
        await discussionService.deleteComment(commentId);
      }
      fetchPost();
    } catch (err) {
      alert("Failed to delete comment.");
    }
  };

  const handleClosePost = async () => {
    if (!window.confirm("Are you sure you want to close this post?")) return;
    try {
      await discussionService.closePost(id, "Other");
      fetchPost();
    } catch (err) {
      alert("Failed to close post.");
    }
  };

  const handleReportPost = () => {
    setReportData({ type: 'post', id: id });
    setReportReason('OffensiveContent');
    setReportModalOpen(true);
  };

  const handleReportComment = (commentId) => {
    setReportData({ type: 'comment', id: commentId });
    setReportReason('OffensiveContent');
    setReportModalOpen(true);
  };

  const submitReport = async () => {
    if (!reportData) return;
    setSubmittingReport(true);
    try {
      if (reportData.type === 'post') {
        await discussionService.report({ postId: reportData.id, reason: reportReason });
        alert("Post reported successfully.");
      } else {
        await discussionService.report({ commentId: reportData.id, reason: reportReason });
        alert("Comment reported successfully.");
      }
      setReportModalOpen(false);
    } catch (err) {
      alert("Failed to submit report.");
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return <><NavBar user={user} onLogout={logout} /><div className="loading-spinner">Loading post details...</div></>;
  }

  if (!post) {
    return <><NavBar user={user} onLogout={logout} /><div className="discussion-container"><div style={{ textAlign: 'center', padding: '50px' }}><h2>Post not found</h2><button className="btn-secondary" onClick={() => navigate('/discussions')}>Back</button></div></div></>;
  }

  return (
    <>
      <NavBar user={user} onLogout={logout} />
      <div className="discussion-container">
        <div className="discussion-content">

          <div className="discussion-header" style={{ marginBottom: '20px' }}>
            <button className="btn-secondary" onClick={() => navigate('/discussions')}>
              ← Back to Discussions
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              {user && (user.username === post.authorUsername || user.role === 'Admin' || user.role === 'SuperAdmin') && (
                <button className="btn-danger" onClick={handleDeletePost}>Delete Post</button>
              )}
              {user && (user.role === 'Admin' || user.role === 'SuperAdmin') && !post.isClosed && (
                <button className="btn-secondary" onClick={handleClosePost}>Lock Post</button>
              )}
              {user && user.username !== post.authorUsername && (
                <button className="btn-secondary" onClick={handleReportPost}>🚩 Report</button>
              )}
            </div>
          </div>

          <div className="post-detail-container">
            <h1 className="post-title" style={{ fontSize: '2.5rem', marginBottom: '20px' }}>{post.title}</h1>
            <div className="post-meta">
              <span className="post-category">{post.category || 'General'}</span>
              <span>By <strong>{post.authorUsername}</strong></span>
              <span>{new Date(post.createdAt).toLocaleString()}</span>
              {post.isClosed && <span style={{ color: 'red', fontWeight: 'bold' }}>[CLOSED]</span>}
            </div>

            <div className="post-detail-body">
              {post.description.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>

          <div className="comments-section">
            <h3 className="comments-title">Comments ({post.comments?.length || 0})</h3>

            {post.isClosed ? (
              <div style={{ padding: '20px', backgroundColor: 'rgba(254, 226, 226, 0.5)', borderRadius: '12px', color: '#dc2626', marginBottom: '30px', fontWeight: 'bold', border: '1px solid #fecaca' }}>
                This post is closed. No new comments can be added.
              </div>
            ) : user ? (
              <form onSubmit={handleAddComment} className="form-group" style={{ marginBottom: '40px' }}>
                <textarea
                  className="form-control"
                  style={{ minHeight: '100px', marginBottom: '15px' }}
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" disabled={submittingComment}>
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </form>
            ) : (
              <p style={{ marginBottom: '30px', color: 'var(--discussion-text-muted)' }}>You must be logged in to comment.</p>
            )}

            <div className="post-list">
              {post.comments?.map(comment => (
                <div key={comment.id} className="comment-card">
                  <div className="comment-author">
                    <span>{comment.authorUsername}</span>
                    <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="comment-content">
                    {comment.content}
                  </div>

                  <div className="comment-actions">
                    <button
                      className={`btn-react ${comment.userReaction === 1 ? 'active' : ''}`}
                      onClick={() => handleReact(comment.id, 1)}
                    >
                      👍 {comment.likes}
                    </button>
                    <button
                      className={`btn-react ${comment.userReaction === 2 ? 'active' : ''}`}
                      onClick={() => handleReact(comment.id, 2)}
                    >
                      👎 {comment.dislikes}
                    </button>

                    {user && user.username !== comment.authorUsername && (
                      <button className="btn-react" onClick={() => handleReportComment(comment.id)}>
                        🚩 Report
                      </button>
                    )}

                    {user && (user.username === comment.authorUsername || user.role === 'Admin' || user.role === 'SuperAdmin') && (
                      <button className="btn-danger" style={{ marginLeft: 'auto', padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => handleDeleteComment(comment.id, comment.authorUsername)}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {post.comments?.length === 0 && (
                <p style={{ color: 'var(--discussion-text-muted)', fontStyle: 'italic' }}>No comments yet.</p>
              )}
            </div>
          </div>

        </div>

        {/* Report Modal */}
        {reportModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
            <div className="post-detail-container" style={{ width: '400px', margin: 0, padding: '30px' }}>
              <h3 style={{ marginTop: 0 }}>Report {reportData?.type === 'post' ? 'Post' : 'Comment'}</h3>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <select className="form-control" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                  <option value="OffensiveContent">Offensive Content</option>
                  <option value="Spam">Spam</option>
                  <option value="Harassment">Harassment</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button className="btn-secondary" onClick={() => setReportModalOpen(false)}>Cancel</button>
                <button className="btn-primary" onClick={submitReport} disabled={submittingReport}>Submit Report</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
