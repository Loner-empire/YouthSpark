import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { jobsApi, applicationsApi } from '../utils/api'
import './Apply.css'

// Job application form

function Apply() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [applicationId, setApplicationId] = useState(null)

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    coverLetter: '',
    website: '', // Honeypot: leave empty; bots that fill it are rejected
  })

  const [files, setFiles] = useState({
    cv: null,
    certificates: null,
    additionalDocs: null,
  })

  useEffect(() => {
    fetchJob()
  }, [jobId])

  const fetchJob = async () => {
    try {
      const response = await jobsApi.getById(jobId)
      setJob(response.data)
    } catch (err) {
      setError('Job not found or no longer available')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target
    if (selectedFiles[0]) {
      setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      // Validate required fields
      if (!formData.fullName || !formData.email || !files.cv) {
        throw new Error('Please fill in all required fields and upload your CV')
      }

      const submitData = new FormData()
      submitData.append('fullName', formData.fullName)
      submitData.append('email', formData.email)
      submitData.append('phone', formData.phone)
      submitData.append('coverLetter', formData.coverLetter)
      submitData.append('jobId', jobId)
      submitData.append('website', formData.website || '')
      submitData.append('cv', files.cv)
      
      if (files.certificates) {
        submitData.append('certificates', files.certificates)
      }
      if (files.additionalDocs) {
        submitData.append('additionalDocs', files.additionalDocs)
      }

      const response = await applicationsApi.submit(submitData)
      setApplicationId(response.data.application.id)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to submit application')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="apply-page">
        <div className="container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="apply-page">
        <div className="container">
          <div className="success-card">
            <div className="success-icon">🎉</div>
            <h2>Application Submitted!</h2>
            <p>Thank you for applying. We've received your application for:</p>
            <h3>{job?.title}</h3>
            <div className="confirmation-details">
              <p><strong>Application ID:</strong> #{applicationId}</p>
              <p><strong>Email:</strong> {formData.email}</p>
            </div>
            <p className="success-note">
              We'll review your application and contact you soon. You can check your application status using your email and application ID.
            </p>
            <div className="success-actions">
              <Link to="/application-status" className="btn btn-primary">
                Check Application Status
              </Link>
              <Link to="/jobs" className="btn btn-outline">
                Browse More Jobs
              </Link>
              <Link to="/" className="btn btn-outline">
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="apply-page">
      <div className="apply-header">
        <div className="container">
          <Link to={`/jobs/${jobId}`} className="back-link">
            ← Back to Job
          </Link>
          <h1>Apply for Position</h1>
          {job && <p className="job-title">{job.title}</p>}
        </div>
      </div>

      <div className="container">
        <div className="apply-grid">
          <form onSubmit={handleSubmit} className="apply-form">
            {error && <div className="error">{error}</div>}

            <section className="form-section">
              <h3>Personal Information</h3>
              <div className="form-group honeypot" aria-hidden="true">
                <label htmlFor="apply-website">Website</label>
                <input type="text" id="apply-website" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Full Name * <span className="required">Required</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  className="form-input"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Email Address * <span className="required">Required</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3>Documents</h3>
              
              <div className="form-group">
                <label className="form-label">
                  CV / Resume * <span className="required">Required (PDF, DOC, DOCX)</span>
                </label>
                <div className="file-upload">
                  <input
                    type="file"
                    name="cv"
                    id="cv"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    required
                  />
                  <label htmlFor="cv" className="file-label">
                    {files.cv ? files.cv.name : 'Choose file'}
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Certificates <span className="optional">Optional</span>
                </label>
                <div className="file-upload">
                  <input
                    type="file"
                    name="certificates"
                    id="certificates"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="certificates" className="file-label">
                    {files.certificates ? files.certificates.name : 'Choose file'}
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Additional Documents <span className="optional">Optional</span>
                </label>
                <div className="file-upload">
                  <input
                    type="file"
                    name="additionalDocs"
                    id="additionalDocs"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="additionalDocs" className="file-label">
                    {files.additionalDocs ? files.additionalDocs.name : 'Choose file'}
                  </label>
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3>Cover Letter</h3>
              
              <div className="form-group">
                <label className="form-label">
                  Why are you a good fit? <span className="optional">Optional</span>
                </label>
                <textarea
                  name="coverLetter"
                  className="form-textarea"
                  value={formData.coverLetter}
                  onChange={handleInputChange}
                  placeholder="Tell us about your experience and why you're interested in this position..."
                  rows={6}
                />
              </div>
            </section>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
              <Link to={`/jobs/${jobId}`} className="btn btn-outline">
                Cancel
              </Link>
            </div>
          </form>

          <div className="apply-sidebar">
            <div className="sidebar-card tips-card">
              <h4>💡 Application Tips</h4>
              <ul>
                <li>Ensure your CV is up to date</li>
                <li>Include relevant certificates</li>
                <li>Write a compelling cover letter</li>
                <li>Double-check your contact info</li>
                <li>Files must be under 5MB each</li>
              </ul>
            </div>

            <div className="sidebar-card privacy-card">
              <h4>🔒 Privacy Notice</h4>
              <p>Your information is secure and will only be used for this job application. We respect your privacy.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Apply
