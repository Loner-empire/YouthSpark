// Applications routes

const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { uploadApplicationFiles } = require('../middleware/upload');
const { sendApplicationNotification, sendStatusUpdate } = require('../services/email');
const router = express.Router();

// Submit new application (public)
router.post('/',
    uploadApplicationFiles,
    [
        body('fullName').trim().notEmpty().withMessage('Full name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('jobId').isInt().withMessage('Valid job ID is required')
    ],
    async (req, res) => {
        try {
            // Honeypot: reject if bot filled the hidden field
            if (req.body.website && String(req.body.website).trim() !== '') {
                return res.status(400).json({ error: 'Invalid submission' });
            }

            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { fullName, email, phone, coverLetter, jobId } = req.body;

            // Check if job exists and is active
            const jobResult = await pool.query(
                'SELECT * FROM jobs WHERE id = $1 AND is_active = true',
                [jobId]
            );

            if (jobResult.rows.length === 0) {
                return res.status(404).json({ error: 'Job not found or no longer active' });
            }

            const job = jobResult.rows[0];

            // Get file paths
            const cvPath = req.files?.cv?.[0]?.filename || null;
            const certificatesPath = req.files?.certificates?.[0]?.filename || null;
            const additionalDocsPath = req.files?.additionalDocs?.[0]?.filename || null;

            // Insert application
            const result = await pool.query(
                `INSERT INTO applications (job_id, full_name, email, phone, cover_letter, cv_path, certificates_path, additional_docs_path)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING *`,
                [jobId, fullName, email, phone, coverLetter, cvPath, certificatesPath, additionalDocsPath]
            );

            // Send email notification
            try {
                await sendApplicationNotification({
                    applicantName: fullName,
                    applicantEmail: email,
                    jobTitle: job.title,
                    applicationId: result.rows[0].id
                });
            } catch (emailError) {
                console.error('Failed to send email notification:', emailError);
                // Don't fail the request if email fails
            }

            res.status(201).json({
                message: 'Application submitted successfully',
                application: result.rows[0],
                confirmation: {
                    id: result.rows[0].id,
                    status: 'pending',
                    submittedAt: result.rows[0].submitted_at
                }
            });

        } catch (error) {
            console.error('Error submitting application:', error);
            res.status(500).json({ error: 'Failed to submit application' });
        }
    }
);

// Get all applications (admin only)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, j.title as job_title 
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             ORDER BY a.submitted_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Get applications by job (admin only)
router.get('/job/:jobId', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM applications 
             WHERE job_id = $1 
             ORDER BY submitted_at DESC`,
            [req.params.jobId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching job applications:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Get single application (admin only)
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, j.title as job_title, j.description as job_description
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             WHERE a.id = $1`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Application not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching application:', error);
        res.status(500).json({ error: 'Failed to fetch application' });
    }
});

// Update application status (admin only)
router.put('/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status, notes } = req.body;
        const validStatuses = ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const result = await pool.query(
            `UPDATE applications 
             SET status = $1, notes = $2, reviewed_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING *`,
            [status, notes, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Application not found' });
        }

        const application = result.rows[0];
        const jobResult = await pool.query('SELECT title FROM jobs WHERE id = $1', [application.job_id]);
        const jobTitle = jobResult.rows[0]?.title || 'Position';

        try {
            await sendStatusUpdate({
                applicantEmail: application.email,
                applicantName: application.full_name,
                jobTitle,
                status
            });
        } catch (emailError) {
            console.error('Failed to send status update email:', emailError);
        }

        res.json(application);
    } catch (error) {
        console.error('Error updating application status:', error);
        res.status(500).json({ error: 'Failed to update application status' });
    }
});

// Check application status (public - by email and ID)
router.post('/check-status', async (req, res) => {
    try {
        const { email, applicationId } = req.body;

        const result = await pool.query(
            `SELECT a.id, a.status, a.submitted_at, j.title as job_title
             FROM applications a
             JOIN jobs j ON a.job_id = j.id
             WHERE a.id = $1 AND a.email = $2`,
            [applicationId, email]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Application not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error checking application status:', error);
        res.status(500).json({ error: 'Failed to check application status' });
    }
});

module.exports = router;
