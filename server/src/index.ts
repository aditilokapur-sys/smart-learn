import dns from 'node:dns';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamilyAttemptTimeout(500);
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { initDatabase } from './db/database.js';
import { authRouter } from './routes/auth.js';
import { learningRouter } from './routes/learning.js';
import { parentRouter } from './routes/parent.js';
import { rewardsRouter } from './routes/rewards.js';
import { ttsRouter } from './routes/tts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'SMART LEARN', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/learning', learningRouter);
app.use('/api/parent', parentRouter);
app.use('/api/rewards', rewardsRouter);
app.use('/api/tts', ttsRouter);

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!req.path.startsWith('/api/')) return next(err);
  console.error('API Error:', err);
  res.status(500).json({ error: err instanceof Error ? err.message : 'Internal server error' });
});

// Serve built React frontend in production mode
const clientDistCandidates = [
  path.resolve(__dirname, '../../../../client/dist'),
  path.resolve(__dirname, '../../client/dist'),
];
const clientDist = clientDistCandidates.find((p) => fs.existsSync(p));
if (clientDist) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SMART LEARN API server listening on port ${PORT}`);
});
