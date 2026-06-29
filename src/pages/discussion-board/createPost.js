import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { discussionService } from '../../services/discussionService.js';
import './discussionBoard.css';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(1);
  const [tags, setTags] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const tagList = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
      const postData = {
        title,
        description,
        category: parseInt(category),
        tagNames: tagList,
        imageUrls: [],
        storeForumId: null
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
    <div className="discussion-container">
      <div className="discussion-header">
        <h1>Create a New Post</h1>
        <button className="btn-secondary" onClick={() => navigate('/discussions')}>
          Back to Discussions
        </button>
      </div>

      <div className="discussion-content">
        <div className="post-detail-container">
          {error && <div style={{ color: 'red', marginBottom: '15px' }}>{error}</div>}
          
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

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Posting...' : 'Create Post'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
