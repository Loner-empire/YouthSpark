import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

// Footer

function Footer() {
  const currentYear = new Date().getFullYear()

  const footerLinks = {
    quickLinks: [
      { label: 'Home', path: '/' },
      { label: 'Jobs', path: '/jobs' },
      { label: 'Portfolio', path: '/portfolio' },
      { label: 'Blog', path: '/blog' },
      { label: 'Contact', path: '/contact' },
    ],
    resources: [
      { label: 'About Us', path: '#' },
      { label: 'Our Team', path: '#' },
      { label: 'Careers', path: '/jobs' },
      { label: 'Check application status', path: '/application-status' },
      { label: 'Privacy Policy', path: '#' },
    ],
    social: [
      { label: 'Instagram', icon: '📷', url: 'https://instagram.com/youthspark' },
      { label: 'LinkedIn', icon: '💼', url: 'https://linkedin.com/company/youthspark' },
      { label: 'Twitter', icon: '🐦', url: 'https://twitter.com/youthspark' },
      { label: 'Facebook', icon: '👥', url: 'https://facebook.com/youthspark' },
    ],
  }

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Brand Section */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="logo-icon">🌟</span>
              <span>Youth Spark</span>
            </Link>
            <p className="footer-tagline">
              Empowering young people through opportunities, training, and community support.
            </p>
            <div className="footer-social">
              {footerLinks.social.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label={item.label}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div className="footer-section">
            <h4>Resources</h4>
            <ul className="footer-links">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <Link to={link.path}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-section">
            <h4>Contact Us</h4>
            <ul className="footer-contact">
              <li>📧 info@youthspark.org</li>
              <li>📱 +1 (555) 123-4567</li>
              <li>📍 123 Youth Avenue, City, Country</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Youth Spark. All rights reserved.</p>
          <p className="footer-credit">Made with 💙 for young people everywhere</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
