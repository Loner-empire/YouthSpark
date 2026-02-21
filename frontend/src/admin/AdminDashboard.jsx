import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { jobsApi, applicationsApi, blogApi, contactApi } from '../utils/api'
import './AdminDashboard.css'

// Admin dashboard
// Main admin interface with job, application, and content management

function AdminDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (!token) {
      navigate('/admin/login')
      return
    }
    
    if (userData) {
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/admin/login')
  }

  if (loading) {
    return <div className="admin-loading">Loading...</div>
  }

  if (!user) {
    return <Navigate to="/admin/login" />
  }

  const isActive = (path) => location.pathname === `/admin${path}`

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo">
            <span>🌟</span>
            <span>Youth Spark</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <Link 
            to="/admin" 
            className={`nav-item ${isActive('') ? 'active' : ''}`}
          >
            <span className="nav-icon">📊</span>
            Dashboard
          </Link>
          <Link 
            to="/admin/jobs" 
            className={`nav-item ${isActive('/jobs') ? 'active' : ''}`}
          >
            <span className="nav-icon">💼</span>
            Jobs
          </Link>
          <Link 
            to="/admin/applications" 
            className={`nav-item ${isActive('/applications') ? 'active' : ''}`}
          >
            <span className="nav-icon">📝</span>
            Applications
          </Link>
          <Link 
            to="/admin/blog" 
            className={`nav-item ${isActive('/blog') ? 'active' : ''}`}
          >
            <span className="nav-icon">📰</span>
            Blog Posts
          </Link>
          <Link 
            to="/admin/messages" 
            className={`nav-item ${isActive('/messages') ? 'active' : ''}`}
          >
            <span className="nav-icon">✉️</span>
            Messages
          </Link>
          <Link 
            to="/admin/comments" 
            className={`nav-item ${isActive('/comments') ? 'active' : ''}`}
          >
            <span className="nav-icon">💬</span>
            Comments
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">{user.username}</span>
            <span className="user-role">{user.role}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/jobs" element={<JobsManager />} />
          <Route path="/applications" element={<ApplicationsManager />} />
          <Route path="/blog" element={<BlogManager />} />
          <Route path="/messages" element={<MessagesManager />} />
          <Route path="/comments" element={<CommentsManager />} />
        </Routes>
      </main>
    </div>
  )
}

// Dashboard Overview Component
function DashboardOverview() {
  const [stats, setStats] = useState({
    jobs: 0,
    applications: 0,
    posts: 0,
    messages: 0
  })
  const [recentApplications, setRecentApplications] = useState([])

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [jobsRes, appsRes, blogRes, msgRes] = await Promise.all([
        jobsApi.getAllAdmin(),
        applicationsApi.getAll(),
        blogApi.getAllAdmin(),
        contactApi.getAll()
      ])

      setStats({
        jobs: jobsRes.data.length,
        applications: appsRes.data.length,
        posts: blogRes.data.length,
        messages: msgRes.data.filter(m => !m.is_read).length
      })

      setRecentApplications(appsRes.data.slice(0, 5))
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  return (
    <div className="dashboard-overview">
      <h1>Dashboard Overview</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💼</div>
          <div className="stat-value">{stats.jobs}</div>
          <div className="stat-label">Total Jobs</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-value">{stats.applications}</div>
          <div className="stat-label">Applications</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📰</div>
          <div className="stat-value">{stats.posts}</div>
          <div className="stat-label">Blog Posts</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✉️</div>
          <div className="stat-value">{stats.messages}</div>
          <div className="stat-label">Unread Messages</div>
        </div>
      </div>

      <div className="recent-section">
        <h2>Recent Applications</h2>
        {recentApplications.length === 0 ? (
          <p className="no-data">No applications yet</p>
        ) : (
          <div className="recent-list">
            {recentApplications.map(app => (
              <div key={app.id} className="recent-item">
                <div className="recent-info">
                  <strong>{app.full_name}</strong>
                  <span>applied for {app.job_title}</span>
                </div>
                <span className={`status-badge ${app.status}`}>{app.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Jobs Manager Component
function JobsManager() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    benefits: '',
    location: '',
    job_type: 'Full-time',
    salary_range: '',
    is_active: true
  })

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      const response = await jobsApi.getAllAdmin()
      setJobs(response.data)
    } catch (err) {
      console.error('Error fetching jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingJob) {
        await jobsApi.update(editingJob.id, formData)
      } else {
        await jobsApi.create(formData)
      }
      setShowForm(false)
      setEditingJob(null)
      setFormData({
        title: '',
        description: '',
        requirements: '',
        benefits: '',
        location: '',
        job_type: 'Full-time',
        salary_range: '',
        is_active: true
      })
      fetchJobs()
    } catch (err) {
      alert('Error saving job: ' + err.message)
    }
  }

  const handleEdit = (job) => {
    setEditingJob(job)
    setFormData(job)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this job?')) return
    try {
      await jobsApi.delete(id)
      fetchJobs()
    } catch (err) {
      alert('Error deleting job')
    }
  }

  if (loading) return <div className="loading">Loading jobs...</div>

  return (
    <div className="manager-page">
      <div className="manager-header">
        <h1>Manage Jobs</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add New Job
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="manager-form">
          <h3>{editingJob ? 'Edit Job' : 'Add New Job'}</h3>
          <div className="form-row">
            <input
              type="text"
              placeholder="Job Title"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Location"
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
            />
          </div>
          <div className="form-row">
            <select
              value={formData.job_type}
              onChange={e => setFormData({...formData, job_type: e.target.value})}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
            <input
              type="text"
              placeholder="Salary Range (optional)"
              value={formData.salary_range}
              onChange={e => setFormData({...formData, salary_range: e.target.value})}
            />
          </div>
          <textarea
            placeholder="Job Description"
            rows={4}
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
            required
          />
          <textarea
            placeholder="Requirements (one per line)"
            rows={4}
            value={formData.requirements}
            onChange={e => setFormData({...formData, requirements: e.target.value})}
            required
          />
          <textarea
            placeholder="Benefits (optional)"
            rows={3}
            value={formData.benefits}
            onChange={e => setFormData({...formData, benefits: e.target.value})}
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={e => setFormData({...formData, is_active: e.target.checked})}
            />
            Active (visible to public)
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingJob ? 'Update Job' : 'Create Job'}
            </button>
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => {
                setShowForm(false)
                setEditingJob(null)
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Type</th>
              <th>Status</th>
              <th>Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job.id}>
                <td>{job.title}</td>
                <td>{job.location || 'N/A'}</td>
                <td>{job.job_type}</td>
                <td>
                  <span className={`status-badge ${job.is_active ? 'active' : 'inactive'}`}>
                    {job.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>{new Date(job.created_at).toLocaleDateString()}</td>
                <td className="actions">
                  <button className="btn-icon" onClick={() => handleEdit(job)} title="Edit">✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(job.id)} title="Delete">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Applications Manager Component
function ApplicationsManager() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const response = await applicationsApi.getAll()
      setApplications(response.data)
    } catch (err) {
      console.error('Error fetching applications:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await applicationsApi.updateStatus(id, { status })
      fetchApplications()
    } catch (err) {
      alert('Error updating status')
    }
  }

  if (loading) return <div className="loading">Loading applications...</div>

  return (
    <div className="manager-page">
      <div className="manager-header">
        <h1>Manage Applications</h1>
      </div>

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Position</th>
              <th>Email</th>
              <th>Status</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map(app => (
              <tr key={app.id}>
                <td>{app.full_name}</td>
                <td>{app.job_title}</td>
                <td>{app.email}</td>
                <td>
                  <select
                    value={app.status}
                    onChange={e => updateStatus(app.id, e.target.value)}
                    className={`status-select ${app.status}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="rejected">Rejected</option>
                    <option value="hired">Hired</option>
                  </select>
                </td>
                <td>{new Date(app.submitted_at).toLocaleDateString()}</td>
                <td className="actions">
                  {app.cv_path && (
                    <a 
                      href={`http://localhost:5000/uploads/${app.cv_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-icon"
                      title="View CV"
                    >
                      📄
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Blog Manager Component
function BlogManager() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingPost, setEditingPost] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    videoUrl: '',
    category: 'Youth Empowerment',
    tags: '',
    author: '',
    is_published: false
  })

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await blogApi.getAllAdmin()
      setPosts(response.data)
    } catch (err) {
      console.error('Error fetching posts:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        featuredImage: formData.featuredImage || null,
        videoUrl: formData.videoUrl || null,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
      }
      if (editingPost) {
        await blogApi.update(editingPost.id, data)
      } else {
        await blogApi.create(data)
      }
      setShowForm(false)
      setEditingPost(null)
      setFormData({
        title: '',
        slug: '',
        content: '',
        excerpt: '',
        featuredImage: '',
        videoUrl: '',
        category: 'Youth Empowerment',
        tags: '',
        author: '',
        is_published: false
      })
      fetchPosts()
    } catch (err) {
      alert('Error saving post: ' + err.message)
    }
  }

  const handleEdit = (post) => {
    setEditingPost(post)
    setFormData({
      ...post,
      featuredImage: post.featured_image || '',
      videoUrl: post.video_url || '',
      tags: post.tags?.join(', ') || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this post?')) return
    try {
      await blogApi.delete(id)
      fetchPosts()
    } catch (err) {
      alert('Error deleting post')
    }
  }

  if (loading) return <div className="loading">Loading posts...</div>

  return (
    <div className="manager-page">
      <div className="manager-header">
        <h1>Manage Blog Posts</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Add New Post
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="manager-form">
          <h3>{editingPost ? 'Edit Post' : 'Add New Post'}</h3>
          <div className="form-row">
            <input
              type="text"
              placeholder="Post Title"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="URL Slug (e.g., my-post)"
              value={formData.slug}
              onChange={e => setFormData({...formData, slug: e.target.value})}
              required
            />
          </div>
          <input
            type="text"
            placeholder="Author Name"
            value={formData.author}
            onChange={e => setFormData({...formData, author: e.target.value})}
          />
          <select
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
          >
            <option>Youth Empowerment</option>
            <option>Compliance</option>
            <option>Outreach</option>
            <option>Training</option>
            <option>Media</option>
            <option>Campaigns</option>
          </select>
          <input
            type="text"
            placeholder="Featured image URL"
            value={formData.featuredImage}
            onChange={e => setFormData({...formData, featuredImage: e.target.value})}
          />
          <input
            type="text"
            placeholder="Video URL (e.g. YouTube embed URL)"
            value={formData.videoUrl}
            onChange={e => setFormData({...formData, videoUrl: e.target.value})}
          />
          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={formData.tags}
            onChange={e => setFormData({...formData, tags: e.target.value})}
          />
          <textarea
            placeholder="Short Excerpt"
            rows={2}
            value={formData.excerpt}
            onChange={e => setFormData({...formData, excerpt: e.target.value})}
          />
          <textarea
            placeholder="Full Content"
            rows={8}
            value={formData.content}
            onChange={e => setFormData({...formData, content: e.target.value})}
            required
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.is_published}
              onChange={e => setFormData({...formData, is_published: e.target.checked})}
            />
            Publish immediately
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingPost ? 'Update Post' : 'Create Post'}
            </button>
            <button 
              type="button" 
              className="btn btn-outline"
              onClick={() => {
                setShowForm(false)
                setEditingPost(null)
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Author</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(post => (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>{post.category}</td>
                <td>{post.author || 'N/A'}</td>
                <td>
                  <span className={`status-badge ${post.is_published ? 'published' : 'draft'}`}>
                    {post.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td>{new Date(post.created_at).toLocaleDateString()}</td>
                <td className="actions">
                  <button className="btn-icon" onClick={() => handleEdit(post)} title="Edit">✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(post.id)} title="Delete">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Messages Manager Component
function MessagesManager() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    try {
      const response = await contactApi.getAll()
      setMessages(response.data)
    } catch (err) {
      console.error('Error fetching messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await contactApi.markAsRead(id)
      fetchMessages()
    } catch (err) {
      console.error('Error marking as read:', err)
    }
  }

  const deleteMessage = async (id) => {
    if (!confirm('Delete this message?')) return
    try {
      await contactApi.delete(id)
      fetchMessages()
    } catch (err) {
      console.error('Error deleting message:', err)
    }
  }

  if (loading) return <div className="loading">Loading messages...</div>

  return (
    <div className="manager-page">
      <div className="manager-header">
        <h1>Contact Messages</h1>
      </div>

      <div className="messages-list">
        {messages.length === 0 ? (
          <p className="no-data">No messages yet</p>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`message-card ${!msg.is_read ? 'unread' : ''}`}>
              <div className="message-header">
                <div>
                  <strong>{msg.name}</strong>
                  <span className="message-email">{msg.email}</span>
                </div>
                <span className="message-date">
                  {new Date(msg.created_at).toLocaleString()}
                </span>
              </div>
              {msg.subject && <div className="message-subject">{msg.subject}</div>}
              <p className="message-content">{msg.message}</p>
              <div className="message-actions">
                {!msg.is_read && (
                  <button className="btn btn-sm" onClick={() => markAsRead(msg.id)}>
                    Mark as Read
                  </button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => deleteMessage(msg.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// Comments moderation (blog)
function CommentsManager() {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      const response = await blogApi.getCommentsAll()
      setComments(response.data)
    } catch (err) {
      console.error('Error fetching comments:', err)
    } finally {
      setLoading(false)
    }
  }

  const approveComment = async (id, isApproved) => {
    try {
      await blogApi.approveComment(id, isApproved)
      fetchComments()
    } catch (err) {
      console.error('Error updating comment:', err)
    }
  }

  const deleteComment = async (id) => {
    if (!confirm('Delete this comment?')) return
    try {
      await blogApi.deleteComment(id)
      fetchComments()
    } catch (err) {
      console.error('Error deleting comment:', err)
    }
  }

  if (loading) return <div className="loading">Loading comments...</div>

  return (
    <div className="manager-page">
      <div className="manager-header">
        <h1>Blog Comments</h1>
        <p className="manager-desc">Moderate comments. Approve to show on the post.</p>
      </div>

      <div className="comments-list-admin">
        {comments.length === 0 ? (
          <p className="no-data">No comments yet</p>
        ) : (
          comments.map(c => (
            <div key={c.id} className={`comment-card ${!c.is_approved ? 'pending' : ''}`}>
              <div className="comment-card-header">
                <strong>{c.author_name}</strong>
                <span className="comment-email">{c.author_email}</span>
                <span className="comment-date">
                  {new Date(c.created_at).toLocaleString()}
                </span>
              </div>
              <p className="comment-card-content">{c.content}</p>
              <div className="comment-card-meta">
                Post: <a href={`/blog/${c.post_slug}`} target="_blank" rel="noopener noreferrer">{c.post_title}</a>
              </div>
              <div className="comment-card-actions">
                {!c.is_approved && (
                  <button className="btn btn-sm btn-primary" onClick={() => approveComment(c.id, true)}>
                    Approve
                  </button>
                )}
                {c.is_approved && (
                  <button className="btn btn-sm btn-outline" onClick={() => approveComment(c.id, false)}>
                    Unapprove
                  </button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => deleteComment(c.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
