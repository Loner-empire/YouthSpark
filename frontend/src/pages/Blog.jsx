import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { blogApi } from '../utils/api'
import './Blog.css'

// Blog page
// Displays articles on youth empowerment and related topics

function Blog() {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchPosts()
    fetchCategories()
  }, [])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const response = await blogApi.getAll()
      setPosts(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load blog posts')
      console.error('Error fetching posts:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await blogApi.getCategories()
      setCategories(response.data.filter(cat => cat.type === 'blog'))
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  const filteredPosts = posts.filter(post => {
    const matchesCategory = activeCategory === 'all' || post.category === activeCategory
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  if (loading) {
    return (
      <div className="blog-page">
        <div className="container">
          <div className="loading">Loading articles...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="blog-page">
      <div className="blog-header">
        <div className="container">
          <h1>Youth Spark Blog</h1>
          <p>Insights on youth empowerment, compliance, campaigns, and outreach</p>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        {/* Search and Filter */}
        <div className="blog-controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>

          <div className="category-filter">
            <button
              className={`filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`filter-btn ${activeCategory === cat.name ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Post (first post) */}
        {filteredPosts.length > 0 && activeCategory === 'all' && !searchQuery && (
          <div className="featured-post">
            <div className="featured-image">
              {filteredPosts[0].featured_image ? (
                <img src={filteredPosts[0].featured_image} alt={filteredPosts[0].title} />
              ) : (
                <div className="featured-placeholder">📝</div>
              )}
            </div>
            <div className="featured-content">
              <span className="featured-label">Featured</span>
              <h2>
                <Link to={`/blog/${filteredPosts[0].slug}`}>
                  {filteredPosts[0].title}
                </Link>
              </h2>
              <p>{filteredPosts[0].excerpt || filteredPosts[0].content?.substring(0, 200)}...</p>
              <div className="featured-meta">
                <span>{filteredPosts[0].author || 'Youth Spark Team'}</span>
                <span>•</span>
                <span>{new Date(filteredPosts[0].published_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Blog Grid */}
        {filteredPosts.length === 0 ? (
          <div className="no-posts">
            <div className="no-posts-icon">📝</div>
            <h3>No articles found</h3>
            <p>Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="blog-grid">
            {(activeCategory === 'all' && !searchQuery ? filteredPosts.slice(1) : filteredPosts).map((post) => (
              <article key={post.id} className="blog-card">
                <div className="blog-image">
                  {post.featured_image ? (
                    <img src={post.featured_image} alt={post.title} />
                  ) : (
                    <div className="blog-placeholder">📝</div>
                  )}
                  <span className="blog-category">{post.category}</span>
                </div>
                
                <div className="blog-content">
                  <h3>
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="blog-excerpt">
                    {post.excerpt || post.content?.substring(0, 120)}...
                  </p>
                  
                  {post.tags && post.tags.length > 0 && (
                    <div className="blog-tags">
                      {post.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                  
                  <div className="blog-meta">
                    <span className="blog-author">{post.author || 'Youth Spark Team'}</span>
                    <span className="blog-date">
                      {new Date(post.published_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Blog
