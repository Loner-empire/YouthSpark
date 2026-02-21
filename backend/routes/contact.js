// Contact routes

const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { sendContactNotification } = require('../services/email');
const router = express.Router();

// Submit contact form (public)
router.post('/',
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('message').trim().notEmpty().withMessage('Message is required')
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

            const { name, email, subject, message } = req.body;

            // Save to database
            const result = await pool.query(
                `INSERT INTO contact_messages (name, email, subject, message)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [name, email, subject, message]
            );

            // Send email notification
            try {
                await sendContactNotification({
                    name,
                    email,
                    subject,
                    message
                });
            } catch (emailError) {
                console.error('Failed to send contact notification:', emailError);
            }

            res.status(201).json({
                message: 'Message sent successfully',
                contactId: result.rows[0].id
            });

        } catch (error) {
            console.error('Error submitting contact form:', error);
            res.status(500).json({ error: 'Failed to send message' });
        }
    }
);

// Get all contact messages (admin only)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM contact_messages 
             ORDER BY created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching contact messages:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// Mark message as read (admin only)
router.put('/:id/read', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `UPDATE contact_messages 
             SET is_read = true 
             WHERE id = $1
             RETURNING *`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Message not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error marking message as read:', error);
        res.status(500).json({ error: 'Failed to update message' });
    }
});

// Delete message (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM contact_messages WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Message not found' });
        }

        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ error: 'Failed to delete message' });
    }
});

module.exports = router;
