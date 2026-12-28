import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import NodeCache from 'node-cache';
import CircuitBreaker from 'opossum';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_in_env';

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://eeshaelitestay.pages.dev,http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
  })
);

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: 'Too many requests. Please slow down.' },
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

app.use('/api/', generalLimiter);

const cache = new NodeCache({ stdTTL: 300 });

async function callExternalService(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_secret_key_here') {
    return 'Welcome to Eesha Elite Stay in Sholinganallur, Chennai! Contact us directly for room bookings.';
  }

  const response = await fetch(
    `https://googleapis.com{apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );

  if (!response.ok) throw new Error(`External API error: ${response.status}`);
  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Thank you for contacting Eesha Elite Stay.';
}

const breaker = new CircuitBreaker(callExternalService, {
  timeout: 8000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
});

breaker.fallback(() => 'Our instant assistant is temporarily busy. Please contact Eesha Elite Stay directly.');

function requireAuth(req, res, next) {
  const token = req.cookies?.auth_token;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(403).json({ error: 'Invalid session' });
  }
}

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.get('/api/rooms', (req, res) => {
  const cached = cache.get('rooms_list');
  if (cached) return res.json({ source: 'cache', rooms: cached });

  const rooms = [
    { id: 1, name: 'Deluxe AC Room', location: 'Sholinganallur, Chennai', available: true },
    { id: 2, name: 'Executive Suite', location: 'Sholinganallur, Chennai', available: true },
  ];
  cache.set('rooms_list', rooms);
  res.json({ source: 'live', rooms });
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Message required' });
  const reply = await breaker.fire(message.slice(0, 500));
  res.json({ reply });
});

app.post('/api/auth/login', strictLimiter, (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, { expiresIn: '2h' });
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 2 * 60 * 60 * 1000,
    });
    return res.json({ message: 'Logged in securely' });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/admin/dashboard', requireAuth, (req, res) => {
  res.json({ message: `Welcome back, ${req.user.username}` });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
