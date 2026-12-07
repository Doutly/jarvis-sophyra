import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import healthRoutes from './routes/health.js';
import agentRoutes from './routes/agents.js';
import chatRoutes from './routes/chat.js';
import dashboardRoutes from './routes/dashboard.js';
import recommendationRoutes from './routes/recommendations.js';
import approvalRoutes from './routes/approvals.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.frontendOrigin }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/approvals', approvalRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    error: 'Internal server error',
    message: config.nodeEnv === 'development' ? error.message : undefined
  });
});

export default app;
