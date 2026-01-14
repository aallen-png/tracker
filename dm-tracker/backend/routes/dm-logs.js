const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// Create new DM log
router.post('/', async (req, res) => {
  try {
    const {
      recipient_name,
      recipient_handle,
      platform,
      message_text,
      sent_timestamp,
      status,
      response_timestamp,
      notes,
      organizer_user_id,
      conversation_thread_id
    } = req.body;

    // Set seen_timestamp if status is 'seen'
    const seen_timestamp = status === 'seen' ? new Date().toISOString() : null;

    const result = await pool.query(
      `INSERT INTO dm_logs
       (recipient_name, recipient_handle, platform, message_text, sent_timestamp, status,
        response_timestamp, notes, organizer_user_id, conversation_thread_id, seen_timestamp)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [recipient_name, recipient_handle, platform, message_text, sent_timestamp, status,
       response_timestamp, notes, organizer_user_id, conversation_thread_id, seen_timestamp]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating DM log:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update DM log (mainly for status updates)
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, response_timestamp, notes } = req.body;

    // Set seen_timestamp if status is being changed to 'seen' and it wasn't already set
    let seen_timestamp = null;
    if (status === 'seen') {
      seen_timestamp = new Date().toISOString();
    }

    const result = await pool.query(
      `UPDATE dm_logs
       SET status = COALESCE($1, status),
           response_timestamp = COALESCE($2, response_timestamp),
           notes = COALESCE($3, notes),
           seen_timestamp = CASE
             WHEN $1 = 'seen' THEN COALESCE($4, seen_timestamp, NOW())
             ELSE seen_timestamp
           END
       WHERE id = $5
       RETURNING *`,
      [status, response_timestamp, notes, seen_timestamp, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'DM log not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating DM log:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all DM logs with filters
router.get('/', async (req, res) => {
  try {
    const { user_id, team_id, platform, status, date_from, date_to, limit = 100, offset = 0 } = req.query;

    let query = 'SELECT * FROM dm_logs WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (user_id) {
      query += ` AND organizer_user_id = $${paramCount}`;
      params.push(user_id);
      paramCount++;
    }

    if (platform) {
      query += ` AND platform = $${paramCount}`;
      params.push(platform);
      paramCount++;
    }

    if (status) {
      query += ` AND status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (date_from) {
      query += ` AND sent_timestamp >= $${paramCount}`;
      params.push(date_from);
      paramCount++;
    }

    if (date_to) {
      query += ` AND sent_timestamp <= $${paramCount}`;
      params.push(date_to);
      paramCount++;
    }

    query += ` ORDER BY sent_timestamp DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching DM logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single DM log by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM dm_logs WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'DM log not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching DM log:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
