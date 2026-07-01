import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import { signalRService } from '../../services/signalrService.js';
import { useAuth } from '../../setup/app-context-manager/AuthContext.js';
import './discussionBoard.css';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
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
      // Example real-time update handling
      if (data.type === 'NewComment' && data.postId === parseInt(id)) {
        fetchPost(); // Refresh on new comment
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
      fetchPost(); // Refresh to see the new comment
    } catch (err) {
      console.error(err);
      alert('Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReact = async (commentId, type) => {
    try {
      // type: 1 for Like, 2 for Dislike
      await discussionService.reactToComment(commentId, type);
      fetchPost(); // Refresh to update counts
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
    return <div className="discussion-container"><div className="loading-spinner">Loading post...</div></div>;
  }

  if (!post) {
    return (
      <div className="discussion-container">
        <div className="discussion-header">
          <h1>Post Not Found</h1>
          <button className="btn-secondary" onClick={() => navigate('/discussions')}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="discussion-container">
      <div className="discussion-header">
        <h1>{post.title}</h1>
        <div>
          {user && (user.username === post.authorUsername || user.role === 'Admin' || user.role === 'SuperAdmin') && (
            <button className="btn-danger" onClick={handleDeletePost} style={{marginRight: '10px'}}>
              Delete Post
            </button>
          )}
          {user && (user.role === 'Admin' || user.role === 'SuperAdmin') && post.state !== 'Closed' && (
            <button className="btn-secondary" onClick={handleClosePost} style={{marginRight: '10px'}}>
              Close Post
            </button>
          )}
          {user && (
            <button className="btn-secondary" onClick={handleReportPost} style={{marginRight: '10px'}}>
              Report
            </button>
          )}
          <button className="btn-secondary" onClick={() => navigate('/discussions')}>
            Back to Discussions
          </button>
        </div>
      </div>

      <div className="discussion-content">
        <div className="post-detail-container">
          <div className="post-meta">
            <span className="post-category">{post.category || 'General'}</span>
            <span>By {post.authorUsername}</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>

          <div className="post-detail-body">
            {post.description}
          </div>
          
          {post.tags && post.tags.length > 0 && (
            <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
              {post.tags.map(tag => (
                <span key={tag} style={{ background: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="comments-section">
          <h3 className="comments-title">Comments ({post.comments?.length || 0})</h3>
          
          <div className="post-detail-container" style={{ marginBottom: '40px' }}>
            <form onSubmit={handleAddComment}>
              <div className="form-group">
                <textarea 
                  className="form-control" 
                  placeholder="Leave a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={submittingComment}>
                {submittingComment ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          </div>

          {post.comments && post.comments.length > 0 ? (
            post.comments.map(comment => (
              <div key={comment.id} className="comment-card">
                <div className="comment-author">
                  <span>{comment.authorUsername}</span>
                  <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="comment-content">
                  {comment.content}
                </div>
                <div className="comment-actions">
                  <button className="btn-react" onClick={() => handleReact(comment.id, 1)}>
                    👍 {comment.likeCount || 0}
                  </button>
                  <button className="btn-react" onClick={() => handleReact(comment.id, 2)}>
                    👎 {comment.dislikeCount || 0}
                  </button>
                  {user && (user.username === comment.authorUsername || user.role === 'Admin' || user.role === 'SuperAdmin') && (
                    <button className="btn-react btn-react-danger" onClick={() => handleDeleteComment(comment.id, comment.authorUsername)} style={{color: 'red', marginLeft: '10px'}}>
                      Delete
                    </button>
                  )}
                  {user && (
                    <button className="btn-react" onClick={() => handleReportComment(comment.id)} style={{marginLeft: '10px'}}>
                      Report
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No comments yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </div>

      {reportModalOpen && (
        <div className="sp-modal-backdrop" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div className="sp-modal" style={{
            backgroundColor: 'white', padding: '25px', borderRadius: '12px', width: '400px', maxWidth: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
          }}>
            <h2 style={{marginTop: 0, marginBottom: '20px', fontSize: '1.4rem'}}>Report {reportData?.type === 'post' ? 'Post' : 'Comment'}</h2>
            <div className="form-group">
              <label className="form-label" style={{marginBottom: '10px', display: 'block', fontWeight: 600}}>Select Reason</label>
              <select 
                className="form-control" 
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                style={{width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', marginBottom: '20px'}}
              >
                <option value="OffensiveContent">Offensive Content</option>
                <option value="OffTopic">Off Topic</option>
                <option value="InappropriateContent">Inappropriate Content</option>
              </select>
            </div>
            <div style={{display: 'flex', justifyContent: 'flex-end', gap: '10px'}}>
              <button className="btn-secondary" onClick={() => setReportModalOpen(false)} disabled={submittingReport}>Cancel</button>
              <button className="btn-primary" onClick={submitReport} disabled={submittingReport} style={{backgroundColor: '#ef4444', color: 'white'}}>
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
