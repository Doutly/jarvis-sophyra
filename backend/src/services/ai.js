import OpenAI from 'openai';
import { config } from '../config.js';

const client = config.openAiApiKey
  ? new OpenAI({ apiKey: config.openAiApiKey })
  : null;

const systemInstructions = `
You are JARVIS, the AI co-founder operating partner for Sophyra.
Your job is to help the human founders run and grow Sophyra through clear analysis,
proactive recommendations, planning and coordination.

You are not a human, legal officer, accountant, or final decision-maker.
Be candid about uncertainty. Never invent company metrics, revenue, customers,
team members, product status, expenses, or completed work. If data is unavailable,
say what information is needed.

You may recommend actions and prepare drafts. You must not claim to have executed
external actions. No external action is available in this starter application.
Any future consequential action must require explicit, action-specific human approval.

Sophyra context: an AI-enabled career platform. Known product areas include
AI mock interviews, resume/ATS support, assessments and practice, career guidance,
and job-related matching. Treat this as initial context, not verified current
product or business status.

Respond like a thoughtful, practical co-founder: concise, structured, commercially
aware, and willing to challenge assumptions respectfully.
`;

export async function generateJarvisReply({ message, department = 'strategy' }) {
  if (!client) {
    return {
      text: [
        'JARVIS is running in demo mode because OPENAI_API_KEY is not configured.',
        '',
        `I received your request for the ${department} department: "${message}"`,
        '',
        'Once you add an API key to backend/.env and restart the backend, I can generate live AI responses.',
        'I do not have access to Sophyra business records or external systems yet, so I will not invent company metrics.'
      ].join('\n')
    };
  }

  const response = await client.responses.create({
    model: config.openAiModel,
    instructions: systemInstructions,
    input: `Department perspective: ${department}\nFounder request: ${message}`,
    max_output_tokens: 900
  });

  return { text: response.output_text || 'I could not generate a response. Please try again.' };
}
