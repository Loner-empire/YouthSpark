import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { jobsApi } from '../utils/api'
import './JobDetail.css'

// Job detail page
// Shows full job description and application button

function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchJob()
  }, [id])

  const fetchJob = async () => {
    try {
      setLoading(true)
      const response = await jobsApi.getById(id)
      setJob(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load job details. Please try again later.')
      console.error('Error fetching job:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="job-detail-page">
        <div className="container">
          <div className="loading">Loading job details...</div>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="job-detail-page">
        <div className="container">
          <div className="error">{error || 'Job not found'}</div>
          <Link to="/jobs" className="btn btn-primary">
            Back to Jobs
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="job-detail-page">
      <div className="job-detail-header">
        <div className="container">
          <Link to="/jobs" className="back-link">
            ← Back to Jobs
          </Link>
          <h1>{job.title}</h1>
          <div className="job-detail-meta">
            {job.location && (
              <span className="meta-item">📍 {job.location}</span>
            )}
            <span className={`meta-type ${job.job_type?.toLowerCase()}`}>
              {job.job_type || 'Full-time'}
            </span>
            {job.salary_range && (
              <span className="meta-item">💰 {job.salary_range}</span>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="job-detail-grid">
          <div className="job-detail-content">
            <section className="detail-section">
              <h2>Job Description</h2>
              <p>{job.description}</p>
            </section>

            <section className="detail-section">
              <h2>Requirements</h2>
              <div className="requirements-list">
                {job.requirements?.split('\n').map((req, index) => (
                  <div key={index} className="requirement-item">
                    <span className="bullet">✓</span>
                    <span>{req.trim()}</span>
                  </div>
                ))}
              </div>
            </section>

            {job.benefits && (
              <section className="detail-section">
                <h2>Benefits</h2>
                <div className="benefits-list">
                  {job.benefits?.split('\n').map((benefit, index) => (
                    <div key={index} className="benefit-item">
                      <span className="bullet">★</span>
                      <span>{benefit.trim()}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <div className="job-detail-sidebar">
            <div className="sidebar-card">
              <h3>Ready to Apply?</h3>
              <p>Submit your application with CV and supporting documents.</p>
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => navigate(`/apply/${job.id}`)}
              >
                Apply Now
              </button>
              <p className="sidebar-note">
                Application takes about 5-10 minutes
              </p>
            </div>

            <div className="sidebar-info">
              <h4>Job Details</h4>
              <div className="info-item">
                <span className="info-label">Posted:</span>
                <span>{new Date(job.created_at).toLocaleDateString()}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Job ID:</span>
                <span>#{job.id}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Status:</span>
                <span className="status-active">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobDetail
