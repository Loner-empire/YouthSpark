// Jobs routes

const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all active jobs (public)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM jobs 
             WHERE is_active = true 
             ORDER BY created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching jobs:', error);
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

// Get all jobs including inactive (admin only)
router.get('/all', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM jobs 
             ORDER BY created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching all jobs:', error);
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

// Get single job by ID
router.get('/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM jobs WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching job:', error);
        res.status(500).json({ error: 'Failed to fetch job' });
    }
});

// Create new job (admin only)
router.post('/', 
    authenticateToken,
    [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('description').trim().notEmpty().withMessage('Description is required'),
        body('requirements').trim().notEmpty().withMessage('Requirements are required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { 
                title, 
                description, 
                requirements, 
                benefits, 
                location, 
                job_type, 
                salary_range,
                is_active 
            } = req.body;

            const result = await pool.query(
                `INSERT INTO jobs (title, description, requirements, benefits, location, job_type, salary_range, is_active)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING *`,
                [title, description, requirements, benefits, location, job_type, salary_range, is_active ?? true]
            );

            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Error creating job:', error);
            res.status(500).json({ error: 'Failed to create job' });
        }
    }
);

// Update job (admin only)
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { 
            title, 
            description, 
            requirements, 
            benefits, 
            location, 
            job_type, 
            salary_range,
            is_active 
        } = req.body;

        const result = await pool.query(
            `UPDATE jobs 
             SET title = $1, description = $2, requirements = $3, benefits = $4, 
                 location = $5, job_type = $6, salary_range = $7, is_active = $8,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $9
             RETURNING *`,
            [title, description, requirements, benefits, location, job_type, salary_range, is_active, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating job:', error);
        res.status(500).json({ error: 'Failed to update job' });
    }
});

// Delete job (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM jobs WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }

        res.json({ message: 'Job deleted successfully' });
    } catch (error) {
        console.error('Error deleting job:', error);
        res.status(500).json({ error: 'Failed to delete job' });
    }
});

module.exports = router;
