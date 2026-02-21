import React, { useState, useEffect } from 'react'
import { blogApi } from '../utils/api'
import './Portfolio.css'

// Portfolio page
// Displays completed projects and initiatives

function Portfolio() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')

  const categories = [
    { id: 'all', label: 'All Projects' },
    { id: 'Training', label: 'Training' },
    { id: 'Media', label: 'Media' },
    { id: 'Campaigns', label: 'Campaigns' },
  ]

  useEffect(() => {
    fetchPortfolio()
  }, [])

  const fetchPortfolio = async () => {
    try {
      setLoading(true)
      const response = await blogApi.getPortfolio()
      setItems(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load portfolio items')
      console.error('Error fetching portfolio:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter(item => item.category === activeCategory)

  if (loading) {
    return (
      <div className="portfolio-page">
        <div className="container">
          <div className="loading">Loading portfolio...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="portfolio-page">
      <div className="portfolio-header">
        <div className="container">
          <h1>Our Portfolio</h1>
          <p>Showcasing our work in youth empowerment, training, and community initiatives</p>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        {/* Category Filter */}
        <div className="portfolio-filter">
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        {filteredItems.length === 0 ? (
          <div className="no-items">
            <div className="no-items-icon">📁</div>
            <h3>No projects found</h3>
            <p>Check back later for updates</p>
          </div>
        ) : (
          <div className="portfolio-grid">
            {filteredItems.map((item) => (
              <div key={item.id} className="portfolio-card">
                <div className="portfolio-image">
                  {item.featured_image ? (
                    <img 
                      src={item.featured_image} 
                      alt={item.title}
                      onError={(e) => {
                        e.target.src = '/placeholder-image.jpg'
                      }}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <span>🖼️</span>
                    </div>
                  )}
                  <span className="portfolio-category">{item.category}</span>
                </div>
                
                <div className="portfolio-content">
                  <h3>{item.title}</h3>
                  <p className="portfolio-excerpt">
                    {item.excerpt || item.content?.substring(0, 120)}...
                  </p>
                  
                  {item.tags && item.tags.length > 0 && (
                    <div className="portfolio-tags">
                      {item.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                  
                  <div className="portfolio-footer">
                    <span className="portfolio-date">
                      {new Date(item.published_at).toLocaleDateString()}
                    </span>
                    <button className="btn btn-outline btn-sm">
                      View Project
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Portfolio
