const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// Get dashboard metrics
router.get('/', async (req, res) => {
  try {
    const { user_id, team_id, date_from, date_to } = req.query;

    // Build WHERE clause for filters
    let whereClause = '1=1';
    const params = [];
    let paramCount = 1;

    if (user_id) {
      whereClause += ` AND organizer_user_id = $${paramCount}`;
      params.push(user_id);
      paramCount++;
    }

    if (date_from) {
      whereClause += ` AND sent_timestamp >= $${paramCount}`;
      params.push(date_from);
      paramCount++;
    }

    if (date_to) {
      whereClause += ` AND sent_timestamp <= $${paramCount}`;
      params.push(date_to);
      paramCount++;
    }

    // Total DMs sent
    const totalResult = await pool.query(
      `SELECT COUNT(*) as total FROM dm_logs WHERE ${whereClause}`,
      params
    );

    // Unique recipients
    const uniqueResult = await pool.query(
      `SELECT COUNT(DISTINCT recipient_handle) as unique_recipients FROM dm_logs WHERE ${whereClause}`,
      params
    );

    // Response rate
    const responseResult = await pool.query(
      `SELECT
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE status = 'responded') as responded
       FROM dm_logs WHERE ${whereClause}`,
      params
    );

    const total = parseInt(responseResult.rows[0].total);
    const responded = parseInt(responseResult.rows[0].responded);
    const responseRate = total > 0 ? (responded / total * 100).toFixed(2) : 0;

    // Average time to response (in hours)
    const avgTimeResult = await pool.query(
      `SELECT AVG(EXTRACT(EPOCH FROM (response_timestamp - sent_timestamp)) / 3600) as avg_hours
       FROM dm_logs
       WHERE ${whereClause} AND status = 'responded' AND response_timestamp IS NOT NULL`,
      params
    );

    const avgTimeToResponse = avgTimeResult.rows[0].avg_hours
      ? parseFloat(avgTimeResult.rows[0].avg_hours).toFixed(2)
      : null;

    // Status breakdown
    const statusResult = await pool.query(
      `SELECT status, COUNT(*) as count
       FROM dm_logs
       WHERE ${whereClause}
       GROUP BY status`,
      params
    );

    // Platform breakdown
    const platformResult = await pool.query(
      `SELECT platform, COUNT(*) as count
       FROM dm_logs
       WHERE ${whereClause}
       GROUP BY platform`,
      params
    );

    // Response rate by time of day
    const timeOfDayResult = await pool.query(
      `SELECT
         EXTRACT(HOUR FROM sent_timestamp) as hour,
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE status = 'responded') as responded
       FROM dm_logs
       WHERE ${whereClause}
       GROUP BY hour
       ORDER BY hour`,
      params
    );

    const timeOfDayMetrics = timeOfDayResult.rows.map(row => ({
      hour: parseInt(row.hour),
      total: parseInt(row.total),
      responded: parseInt(row.responded),
      responseRate: row.total > 0 ? (row.responded / row.total * 100).toFixed(2) : 0
    }));

    res.json({
      totalDMs: parseInt(totalResult.rows[0].total),
      uniqueRecipients: parseInt(uniqueResult.rows[0].unique_recipients),
      responded: responded,
      responseRate: parseFloat(responseRate),
      avgTimeToResponse: avgTimeToResponse,
      statusBreakdown: statusResult.rows.map(row => ({
        status: row.status,
        count: parseInt(row.count)
      })),
      platformBreakdown: platformResult.rows.map(row => ({
        platform: row.platform,
        count: parseInt(row.count)
      })),
      responseRateByTimeOfDay: timeOfDayMetrics
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
