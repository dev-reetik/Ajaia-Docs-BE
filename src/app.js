import express from 'express';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import documentRoutes from './routes/documentRoutes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// health check
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/users', userRoutes);
app.use('/api/documents', documentRoutes);

// error backstop
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

export default app;
