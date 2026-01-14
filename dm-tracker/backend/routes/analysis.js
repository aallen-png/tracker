const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Get AI-powered message analysis
router.get('/', async (req, res) => {
  try {
    const { user_id, min_messages = 20 } = req.query;

    // Build WHERE clause
    let whereClause = '1=1';
    const params = [];

    if (user_id) {
      whereClause += ' AND organizer_user_id = $1';
      params.push(user_id);
    }

    // Check if we have enough data
    const countResult = await pool.query(
      `SELECT COUNT(*) as count FROM dm_logs WHERE ${whereClause}`,
      params
    );

    const totalMessages = parseInt(countResult.rows[0].count);

    if (totalMessages < min_messages) {
      return res.json({
        message: `Need at least ${min_messages} logged DMs for analysis. Currently have ${totalMessages}.`,
        insights: null
      });
    }

    // Fetch DM logs with status
    const logsResult = await pool.query(
      `SELECT message_text, status, platform, sent_timestamp, response_timestamp
       FROM dm_logs
       WHERE ${whereClause}
       ORDER BY sent_timestamp DESC`,
      params
    );

    // Prepare data for AI analysis
    const messages = logsResult.rows.map(log => ({
      text: log.message_text,
      status: log.status,
      platform: log.platform
    }));

    // Call Anthropic API for insights
    const prompt = `Analyze these DM outreach messages and their response statuses. Identify patterns that lead to higher response rates.

Messages data:
${JSON.stringify(messages, null, 2)}

Please provide:
1. Key patterns in messages that got responses vs those that didn't
2. Optimal message length
3. Common words/phrases in successful messages
4. Timing insights (if applicable)
5. Platform-specific recommendations

Format your response as JSON with the following structure:
{
  "patterns": ["pattern 1", "pattern 2", ...],
  "optimalLength": "X-Y words",
  "successfulPhrases": ["phrase 1", "phrase 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...]
}`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    // Parse AI response
    let insights;
    try {
      insights = JSON.parse(message.content[0].text);
    } catch (parseError) {
      // If JSON parsing fails, return the raw text
      insights = { raw: message.content[0].text };
    }

    // Get keyword analysis from database
    const keywordResult = await pool.query(
      `SELECT
         LOWER(word) as keyword,
         COUNT(*) as total_uses,
         COUNT(*) FILTER (WHERE status = 'responded') as responded_uses,
         ROUND(COUNT(*) FILTER (WHERE status = 'responded')::numeric / COUNT(*) * 100, 2) as response_rate
       FROM dm_logs,
            LATERAL unnest(string_to_array(LOWER(message_text), ' ')) as word
       WHERE ${whereClause}
         AND LENGTH(word) > 4
       GROUP BY LOWER(word)
       HAVING COUNT(*) >= 3
       ORDER BY response_rate DESC, total_uses DESC
       LIMIT 20`,
      params
    );

    res.json({
      totalMessagesAnalyzed: totalMessages,
      aiInsights: insights,
      topKeywords: keywordResult.rows
    });
  } catch (error) {
    console.error('Error in message analysis:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
