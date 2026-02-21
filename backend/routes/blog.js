// Blog routes

const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all published blog posts (public)
router.get('/', async (req, res) => {
    try {
        const { category, tag, search } = req.query;
        let query = `
            SELECT * FROM blog_posts 
            WHERE is_published = true
        `;
        const params = [];
        let paramCount = 0;

        if (category) {
            paramCount++;
            query += ` AND category = $${paramCount}`;
            params.push(category);
        }

        if (tag) {
            paramCount++;
            query += ` AND $${paramCount} = ANY(tags)`;
            params.push(tag);
        }

        if (search) {
            paramCount++;
            query += ` AND (title ILIKE $${paramCount} OR content ILIKE $${paramCount})`;
            params.push(`%${search}%`);
        }

        query += ` ORDER BY published_at DESC`;

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching blog posts:', error);
        res.status(500).json({ error: 'Failed to fetch blog posts' });
    }
});

// Get all blog posts including drafts (admin only)
router.get('/all', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM blog_posts 
             ORDER BY created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching all blog posts:', error);
        res.status(500).json({ error: 'Failed to fetch blog posts' });
    }
});

// Get single blog post by slug (public)
router.get('/slug/:slug', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM blog_posts 
             WHERE slug = $1 AND is_published = true`,
            [req.params.slug]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching blog post:', error);
        res.status(500).json({ error: 'Failed to fetch blog post' });
    }
});

// Get all comments for moderation (admin) - must be before /:id/comments
router.get('/comments/all', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.*, p.title as post_title, p.slug as post_slug 
             FROM blog_comments c
             JOIN blog_posts p ON c.post_id = p.id
             ORDER BY c.created_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
});

// Approve or reject comment (admin)
router.put('/comments/:id', authenticateToken, async (req, res) => {
    try {
        const { isApproved } = req.body;
        const result = await pool.query(
            `UPDATE blog_comments SET is_approved = $1 WHERE id = $2 RETURNING *`,
            [!!isApproved, req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating comment:', error);
        res.status(500).json({ error: 'Failed to update comment' });
    }
});

// Delete comment (admin)
router.delete('/comments/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM blog_comments WHERE id = $1 RETURNING *',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        res.json({ message: 'Comment deleted' });
    } catch (error) {
        console.error('Error deleting comment:', error);
        res.status(500).json({ error: 'Failed to delete comment' });
    }
});

// Get approved comments for a post (public)
router.get('/:id/comments', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, author_name, content, created_at 
             FROM blog_comments 
             WHERE post_id = $1 AND is_approved = true 
             ORDER BY created_at ASC`,
            [req.params.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
});

// Add comment (public) - moderated
router.post('/:id/comments',
    [
        body('authorName').trim().notEmpty().withMessage('Name is required'),
        body('authorEmail').isEmail().withMessage('Valid email is required'),
        body('content').trim().notEmpty().withMessage('Comment is required')
    ],
    async (req, res) => {
        try {
            if (req.body.website && String(req.body.website).trim() !== '') {
                return res.status(400).json({ error: 'Invalid submission' });
            }
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }
            const postId = req.params.id;
            const postCheck = await pool.query(
                'SELECT id FROM blog_posts WHERE id = $1 AND is_published = true',
                [postId]
            );
            if (postCheck.rows.length === 0) {
                return res.status(404).json({ error: 'Post not found' });
            }
            const { authorName, authorEmail, content } = req.body;
            const result = await pool.query(
                `INSERT INTO blog_comments (post_id, author_name, author_email, content)
                 VALUES ($1, $2, $3, $4)
                 RETURNING id, author_name, content, created_at, is_approved`,
                [postId, authorName, authorEmail, content]
            );
            res.status(201).json({
                message: 'Comment submitted. It will appear after moderation.',
                comment: result.rows[0]
            });
        } catch (error) {
            console.error('Error adding comment:', error);
            res.status(500).json({ error: 'Failed to add comment' });
        }
    }
);

// Get single blog post by ID (admin)
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM blog_posts WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error fetching blog post:', error);
        res.status(500).json({ error: 'Failed to fetch blog post' });
    }
});

// Create new blog post (admin only)
router.post('/',
    authenticateToken,
    [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('content').trim().notEmpty().withMessage('Content is required'),
        body('slug').trim().notEmpty().withMessage('Slug is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const {
                title,
                slug,
                content,
                excerpt,
                featuredImage,
                videoUrl,
                category,
                tags,
                author,
                isPublished
            } = req.body;

            // Check if slug is unique
            const existing = await pool.query(
                'SELECT id FROM blog_posts WHERE slug = $1',
                [slug]
            );

            if (existing.rows.length > 0) {
                return res.status(400).json({ error: 'Slug already exists' });
            }

            const result = await pool.query(
                `INSERT INTO blog_posts (title, slug, content, excerpt, featured_image, video_url, category, tags, author, is_published, published_at)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CASE WHEN $10 THEN CURRENT_TIMESTAMP ELSE NULL END)
                 RETURNING *`,
                [title, slug, content, excerpt, featuredImage, videoUrl || null, category, tags || [], author, isPublished || false]
            );

            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Error creating blog post:', error);
            res.status(500).json({ error: 'Failed to create blog post' });
        }
    }
);

// Update blog post (admin only)
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const {
            title,
            slug,
            content,
            excerpt,
            featuredImage,
            videoUrl,
            category,
            tags,
            author,
            isPublished
        } = req.body;

        // Check if slug is unique (excluding current post)
        const existing = await pool.query(
            'SELECT id FROM blog_posts WHERE slug = $1 AND id != $2',
            [slug, req.params.id]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({ error: 'Slug already exists' });
        }

        const result = await pool.query(
            `UPDATE blog_posts 
             SET title = $1, slug = $2, content = $3, excerpt = $4, featured_image = $5, video_url = $6,
                 category = $7, tags = $8, author = $9, is_published = $10,
                 published_at = CASE WHEN $10 AND published_at IS NULL THEN CURRENT_TIMESTAMP ELSE published_at END,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $11
             RETURNING *`,
            [title, slug, content, excerpt, featuredImage, videoUrl || null, category, tags || [], author, isPublished, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating blog post:', error);
        res.status(500).json({ error: 'Failed to update blog post' });
    }
});

// Delete blog post (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM blog_posts WHERE id = $1 RETURNING *',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.json({ message: 'Blog post deleted successfully' });
    } catch (error) {
        console.error('Error deleting blog post:', error);
        res.status(500).json({ error: 'Failed to delete blog post' });
    }
});

// Get all categories
router.get('/categories/all', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM categories ORDER BY name'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// Get portfolio items (published posts with images)
router.get('/portfolio/items', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM blog_posts 
             WHERE is_published = true 
             AND category IN ('Training', 'Media', 'Campaigns')
             AND featured_image IS NOT NULL
             ORDER BY published_at DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching portfolio items:', error);
        res.status(500).json({ error: 'Failed to fetch portfolio items' });
    }
});

module.exports = router;
