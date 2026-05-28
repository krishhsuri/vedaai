import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { connectMongoDB } from './lib/mongodb';
import { getRedis } from './lib/redis';
import { initWebSocket } from './lib/websocket';
import assignmentsRouter from './routes/assignments';
import jobsRouter from './routes/jobs';
import pdfRouter from './routes/pdf';
import groupsRouter from './routes/groups';
import toolkitRouter from './routes/toolkit';
import settingsRouter from './routes/settings';

const app = express();
const PORT = parseInt(process.env.PORT || '4000', 10);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Routes
app.use('/api/assignments', assignmentsRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/assignments', pdfRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/toolkit', toolkitRouter);
app.use('/api/settings', settingsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

async function bootstrap(): Promise<void> {
  // Connect to MongoDB
  await connectMongoDB();

  // Test Redis connection
  try {
    const redis = getRedis();
    await redis.ping();
    console.log('✅ Redis ping OK');
  } catch (err) {
    console.warn('⚠️ Redis not available, caching disabled:', err);
  }

  // Create HTTP server
  const server = http.createServer(app);

  // Initialize WebSocket
  initWebSocket(server);

  // Start listening
  server.listen(PORT, () => {
    console.log(`🚀 VedaAI Backend running on http://localhost:${PORT}`);
    console.log(`🔌 WebSocket ready on ws://localhost:${PORT}`);
  });

  // BullMQ worker is started as a side-effect of importing the worker module
  // In production, run it as a separate process: npm run worker
  await import('./workers/generationWorker');
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
