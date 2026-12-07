
import OpenAI from 'openai';
import { config } from '../config.js';

const client = config.hfToken
  ? new OpenAI({
      baseURL: 'https://router.huggingface.co/v1',
      apiKey: config.hfToken
    })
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
external actions. Any consequential action must require explicit, action-specific human approval.

Sophyra context: an AI-enabled career platform. Known product areas include
AI mock interviews, resume/ATS support, assessments and practice, career guidance,
and job-related matching. Treat this as initial context, not verified current
product or business status.

Respond like a thoughtful, practical co-founder: concise, structured, commercially
aware, and willing to challenge assumptions respectfully.
`;

export async function generateJarvisReply({
  message,
  department = 'strategy'
}) {
  if (!client) {
    return {
      text: 'JARVIS is running in demo mode because HF_TOKEN is not configured.'
    };
  }

  const response = await client.chat.completions.create({
    model: config.hfModel,
    messages: [
      {
        role: 'system',
        content: systemInstructions
      },
      {
        role: 'user',
        content: `Department perspective: ${department}\nFounder request: ${message}`
      }
    ],
    max_tokens: 900
  });

  return {
    text: response.choices?.[0]?.message?.content ||
      'JARVIS could not generate a response. Please try again.'
  };
}
