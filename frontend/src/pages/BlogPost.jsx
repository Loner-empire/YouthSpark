import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { blogApi } from '../utils/api'
import './BlogPost.css'

// Blog post page with comments

function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [commentForm, setCommentForm] = useState({ authorName: '', authorEmail: '', content: '', website: '' })
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentSuccess, setCommentSuccess] = useState(false)
  const [commentError, setCommentError] = useState(null)

  useEffect(() => {
    fetchPost()
  }, [slug])

  useEffect(() => {
    if (post?.id) {
      blogApi.getComments(post.id).then((res) => setComments(res.data)).catch(() => setComments([]))
    }
  }, [post?.id])

  const fetchPost = async () => {
    try {
      setLoading(true)
      const response = await blogApi.getBySlug(slug)
      setPost(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load article')
      console.error('Error fetching post:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCommentChange = (e) => {
    const { name, value } = e.target
    setCommentForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    setCommentSubmitting(true)
    setCommentError(null)
    setCommentSuccess(false)
    try {
      await blogApi.addComment(post.id, {
        authorName: commentForm.authorName,
        authorEmail: commentForm.authorEmail,
        content: commentForm.content,
        website: commentForm.website || ''
      })
      setCommentSuccess(true)
      setCommentForm({ authorName: '', authorEmail: '', content: '', website: '' })
    } catch (err) {
      setCommentError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Failed to submit comment')
    } finally {
      setCommentSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="blog-post-page">
        <div className="container">
          <div className="loading">Loading article...</div>
        </div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="blog-post-page">
        <div className="container">
          <div className="error">{error || 'Article not found'}</div>
          <Link to="/blog" className="btn btn-primary">
            Back to Blog
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="blog-post-page">
      <article className="blog-article">
        {/* Header */}
        <header className="article-header">
          <div className="container">
            <div className="article-meta-top">
              <span className="article-category">{post.category}</span>
              <span className="article-date">
                {new Date(post.published_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            <h1 className="article-title">{post.title}</h1>
            <div className="article-author">
              <span>By {post.author || 'Youth Spark Team'}</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="article-hero-image">
            <div className="container">
              <img src={post.featured_image} alt={post.title} />
            </div>
          </div>
        )}

        {/* Video embed (optional) */}
        {post.video_url && (
          <div className="article-video">
            <div className="container">
              <div className="video-wrapper">
                {post.video_url.includes('youtube.com') || post.video_url.includes('youtu.be') ? (
                  <iframe
                    title="Video"
                    src={post.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    frameBorder="0"
                  />
                ) : (
                  <iframe title="Video" src={post.video_url} allowFullScreen frameBorder="0" />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="container">
          <div className="article-content-wrapper">
            <div className="article-content">
              {post.excerpt && (
                <p className="article-excerpt">{post.excerpt}</p>
              )}
              <div className="article-body">
                {post.content?.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="article-tags">
                  <span className="tags-label">Tags:</span>
                  {post.tags.map((tag, index) => (
                    <span key={index} className="article-tag">{tag}</span>
                  ))}
                </div>
              )}

              {/* Comments */}
              <section className="article-comments">
                <h3>Comments</h3>
                {comments.length > 0 && (
                  <ul className="comments-list">
                    {comments.map((c) => (
                      <li key={c.id} className="comment-item">
                        <div className="comment-meta">
                          <span className="comment-author">{c.author_name}</span>
                          <span className="comment-date">
                            {new Date(c.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <p className="comment-content">{c.content}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <form onSubmit={handleCommentSubmit} className="comment-form">
                  <p className="comment-form-note">Comments are moderated. Your email will not be published.</p>
                  {commentError && <div className="comment-error">{commentError}</div>}
                  {commentSuccess && <div className="comment-success">Thanks! Your comment will appear after moderation.</div>}
                  <div className="form-group honeypot" aria-hidden="true">
                    <label htmlFor="comment-website">Website</label>
                    <input type="text" id="comment-website" name="website" tabIndex={-1} autoComplete="off" value={commentForm.website} onChange={handleCommentChange} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Name *</label>
                      <input type="text" name="authorName" className="form-input" value={commentForm.authorName} onChange={handleCommentChange} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <input type="email" name="authorEmail" className="form-input" value={commentForm.authorEmail} onChange={handleCommentChange} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment *</label>
                    <textarea name="content" className="form-textarea" rows={4} value={commentForm.content} onChange={handleCommentChange} required />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={commentSubmitting}>
                    {commentSubmitting ? 'Submitting...' : 'Post Comment'}
                  </button>
                </form>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="article-sidebar">
              <div className="sidebar-widget share-widget">
                <h4>Share Article</h4>
                <div className="share-buttons">
                  <button className="share-btn twitter">🐦 Twitter</button>
                  <button className="share-btn facebook">👥 Facebook</button>
                  <button className="share-btn linkedin">💼 LinkedIn</button>
                </div>
              </div>

              <div className="sidebar-widget related-widget">
                <h4>Related Topics</h4>
                <ul>
                  <li><Link to="/blog">Youth Empowerment</Link></li>
                  <li><Link to="/blog">Career Development</Link></li>
                  <li><Link to="/blog">Community Outreach</Link></li>
                  <li><Link to="/blog">Training Programs</Link></li>
                </ul>
              </div>

              <div className="sidebar-widget cta-widget">
                <h4>Get Involved</h4>
                <p>Join our community and access exclusive opportunities.</p>
                <Link to="/jobs" className="btn btn-primary btn-sm">
                  View Jobs
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* Navigation */}
      <div className="article-navigation">
        <div className="container">
          <Link to="/blog" className="back-to-blog">
            ← Back to All Articles
          </Link>
        </div>
      </div>
    </div>
  )
}

export default BlogPost
