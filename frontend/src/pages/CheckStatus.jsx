import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { applicationsApi } from '../utils/api'
import './CheckStatus.css'

// Check application status

function CheckStatus() {
  const [email, setEmail] = useState('')
  const [applicationId, setApplicationId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await applicationsApi.checkStatus({ email, applicationId: Number(applicationId) })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Application not found. Check your email and application ID.')
    } finally {
      setLoading(false)
    }
  }

  const statusLabels = {
    pending: 'Pending review',
    reviewing: 'Under review',
    shortlisted: 'Shortlisted',
    rejected: 'Not successful',
    hired: 'Hired'
  }

  return (
    <div className="check-status-page">
      <div className="container">
        <div className="check-status-card">
          <h1>Check Application Status</h1>
          <p className="check-status-intro">
            Enter the email address and application ID you received when you applied to see your current status.
          </p>

          <form onSubmit={handleSubmit} className="check-status-form">
            {error && <div className="error">{error}</div>}
            <div className="form-group">
              <label className="form-label">Email address *</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Application ID *</label>
              <input
                type="text"
                inputMode="numeric"
                className="form-input"
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                placeholder="e.g. 42"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {result && (
            <div className="status-result">
              <h2>Your application status</h2>
              <div className="status-detail">
                <span className="status-label">Position:</span>
                <span className="status-value">{result.job_title}</span>
              </div>
              <div className="status-detail">
                <span className="status-label">Status:</span>
                <span className={`status-badge status-${result.status}`}>
                  {statusLabels[result.status] || result.status}
                </span>
              </div>
              <div className="status-detail">
                <span className="status-label">Submitted:</span>
                <span className="status-value">
                  {new Date(result.submitted_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          )}

          <div className="check-status-footer">
            <Link to="/jobs">Browse jobs</Link>
            <Link to="/contact">Contact us</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckStatus
