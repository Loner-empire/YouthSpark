import React from 'react'
import { Link } from 'react-router-dom'
import './Home.css'

// Home page
// Hero section, mission statement, and featured content

function Home() {
  const features = [
    {
      icon: '💼',
      title: 'Job Opportunities',
      description: 'Find meaningful employment with organizations that value young talent.',
    },
    {
      icon: '📚',
      title: 'Training Programs',
      description: 'Develop your skills through our comprehensive training and workshops.',
    },
    {
      icon: '🤝',
      title: 'Community Support',
      description: 'Connect with mentors and peers who support your growth.',
    },
    {
      icon: '🚀',
      title: 'Career Growth',
      description: 'Access resources and guidance to advance your professional journey.',
    },
  ]

  const stats = [
    { number: '500+', label: 'Jobs Posted' },
    { number: '2,000+', label: 'Applications' },
    { number: '150+', label: 'Youth Trained' },
    { number: '50+', label: 'Partner Organizations' },
  ]

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Empowering Youth Through
              <span className="text-primary"> Opportunities</span>
            </h1>
            <p className="hero-description">
              Youth Spark connects young people with meaningful jobs, training programs, 
              and community initiatives. Join us in building a brighter future.
            </p>
            <div className="hero-buttons">
              <Link to="/jobs" className="btn btn-primary btn-lg">
                Find Jobs
              </Link>
              <Link to="/portfolio" className="btn btn-outline btn-lg">
                Our Work
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-placeholder">
              <span>🌟</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2>What We Offer</h2>
            <p>Comprehensive support for young people seeking opportunities</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Your Journey?</h2>
            <p>Browse available positions and take the first step toward your future.</p>
            <Link to="/jobs" className="btn btn-secondary btn-lg">
              View All Jobs
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
