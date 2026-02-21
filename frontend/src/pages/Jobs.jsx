import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { jobsApi } from '../utils/api'
import './Jobs.css'

// Jobs listing
// Displays all available job positions

function Jobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const response = await jobsApi.getAll()
      setJobs(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load jobs. Please try again later.')
      console.error('Error fetching jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = filter === 'all' 
    ? jobs 
    : jobs.filter(job => job.job_type?.toLowerCase() === filter)

  const jobTypes = ['all', 'full-time', 'part-time', 'contract', 'internship']

  if (loading) {
    return (
      <div className="jobs-page">
        <div className="container">
          <div className="loading">Loading jobs...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="jobs-page">
      <div className="jobs-header">
        <div className="container">
          <h1>Available Positions</h1>
          <p>Find your next opportunity and take the next step in your career</p>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}

        {/* Filter Buttons */}
        <div className="jobs-filter">
          {jobTypes.map((type) => (
            <button
              key={type}
              className={`filter-btn ${filter === type ? 'active' : ''}`}
              onClick={() => setFilter(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {/* Jobs Grid */}
        {filteredJobs.length === 0 ? (
          <div className="no-jobs">
            <div className="no-jobs-icon">📭</div>
            <h3>No jobs available</h3>
            <p>Check back later for new opportunities</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {filteredJobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-header">
                  <h3 className="job-title">{job.title}</h3>
                  <span className={`job-type ${job.job_type?.toLowerCase()}`}>
                    {job.job_type || 'Full-time'}
                  </span>
                </div>
                
                <div className="job-meta">
                  {job.location && (
                    <span className="job-location">📍 {job.location}</span>
                  )}
                  {job.salary_range && (
                    <span className="job-salary">💰 {job.salary_range}</span>
                  )}
                </div>

                <p className="job-description">
                  {job.description?.substring(0, 150)}...
                </p>

                <div className="job-footer">
                  <span className="job-date">
                    Posted: {new Date(job.created_at).toLocaleDateString()}
                  </span>
                  <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Jobs
