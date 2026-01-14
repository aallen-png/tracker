const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Generate AI-powered message suggestion
router.post('/', async (req, res) => {
  try {
    const { recipientName, recipientHandle, context } = req.body;

    if (!recipientHandle) {
      return res.status(400).json({ error: 'recipientHandle is required' });
    }

    // Build context for AI
    let contextInfo = '';
    if (recipientName) {
      contextInfo += `Display Name: ${recipientName}\n`;
    }
    contextInfo += `Username: @${recipientHandle}\n`;

    if (context) {
      contextInfo += `Additional Context: ${context}\n`;
    }

    // Analyze username for insights
    const usernameInsights = analyzeUsername(recipientHandle);
    if (usernameInsights) {
      contextInfo += `\nUsername Insights: ${usernameInsights}`;
    }

    const prompt = `You are helping a community organizer craft a personalized DM for outreach on Instagram.

Based on this information about the recipient:
${contextInfo}

Generate a friendly, authentic, and personalized DM message that:
1. Is 2-4 sentences long
2. Feels genuine and not overly sales-y
3. References something specific about them (based on their username or name if possible)
4. Has a clear but soft call-to-action
5. Is appropriate for community organizing / social impact work

Respond with ONLY the message text, no quotes or explanations.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const suggestion = message.content[0].text.trim();

    res.json({
      suggestion: suggestion,
      insights: usernameInsights || 'No specific insights from username'
    });

  } catch (error) {
    console.error('Error generating message suggestion:', error);

    if (error.status === 401) {
      return res.status(503).json({
        error: 'AI suggestions unavailable (API key not configured)',
        fallback: true
      });
    }

    res.status(500).json({ error: error.message });
  }
});

// Analyze username for context clues
function analyzeUsername(handle) {
  const lower = handle.toLowerCase();
  const insights = [];

  // Check for professional indicators
  if (lower.includes('ceo') || lower.includes('founder') || lower.includes('co')) {
    insights.push('likely a founder/business owner');
  }

  if (lower.includes('artist') || lower.includes('art') || lower.includes('creative')) {
    insights.push('creative/artist');
  }

  if (lower.includes('tech') || lower.includes('dev') || lower.includes('code')) {
    insights.push('tech/developer');
  }

  if (lower.includes('activist') || lower.includes('organizer') || lower.includes('community')) {
    insights.push('activist/organizer');
  }

  if (lower.includes('music') || lower.includes('dj') || lower.includes('producer')) {
    insights.push('music/audio professional');
  }

  if (lower.includes('photo') || lower.includes('shoot') || lower.includes('visual')) {
    insights.push('photographer/visual artist');
  }

  // Check for location indicators
  if (lower.includes('nyc') || lower.includes('newyork')) {
    insights.push('NYC-based');
  } else if (lower.includes('la') || lower.includes('losangeles')) {
    insights.push('LA-based');
  } else if (lower.includes('sf') || lower.includes('sanfrancisco')) {
    insights.push('SF-based');
  }

  // Check for personal brand indicators
  if (lower.includes('official') || lower.includes('real')) {
    insights.push('verified/official account');
  }

  return insights.length > 0 ? insights.join(', ') : null;
}

module.exports = router;
