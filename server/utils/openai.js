const OpenAI = require('openai');
const { OPENAI_API_KEY, AI_MODEL } = require('../config/env');

let _client = null;
function getClient() {
  if (!_client) {
    _client = new OpenAI({ apiKey: OPENAI_API_KEY });
  }
  return _client;
}

/**
 * Generate a personalised weekly report email from Google Classroom data.
 *
 * @param {string} responsePreference - The user's tone / style preference.
 * @param {string} classroomData      - Serialised classroom content for the week.
 * @returns {Promise<string>}         - The generated email text.
 */
async function generateWeeklyReport(responsePreference, classroomData) {
  const userMessage = [
    responsePreference ? `Writing style preference: ${responsePreference}` : '',
    `Google Classroom data for this week:\n${classroomData}`,
    'Using the data above, write a personalised weekly summary email for the student.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const completion = await getClient().chat.completions.create({
    model: AI_MODEL,
    messages: [{ role: 'user', content: userMessage }],
  });

  const choice = completion.choices && completion.choices[0];
  if (!choice || !choice.message) {
    throw new Error('OpenAI returned an empty response.');
  }

  return choice.message.content;
}

module.exports = { generateWeeklyReport };
