
import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL,

  hfToken: process.env.HF_TOKEN,
  hfModel: process.env.HF_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash'
};
