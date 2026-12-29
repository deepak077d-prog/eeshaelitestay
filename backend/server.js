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

app.set('trust proxy', 1);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://pages.dev,http://localhost:5173')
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
  max: 15,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

app.use('/api/', generalLimiter);

const cache = new NodeCache({ stdTTL: 300 });

let roomList = [
  { id: 1, name: 'Standard AC Room', price: 1500, location: 'Sholinganallur, Chennai', available: true },
  { id: 2, name: 'Double Medium Size AC Room', price: 1800, location: 'Sholinganallur, Chennai', available: true },
  { id: 3, name: 'Deluxe Large AC Room', price: 2500, location: 'Sholinganallur, Chennai', available: true },
];

function getHotelContext() {
  const statusLines = roomList
    .map(
      (r) =>
        `- ${r.name}: ₹${r.price.toLocaleString('en-IN')} per night | Status: ${
          r.available ? 'AVAILABLE today' : 'SOLD OUT / NOT AVAILABLE today'
        }`
    )
    .join('\n');

  return `You are the polite, helpful front-desk concierge for Eesha Elite Stay in Sholinganallur, Chennai.
Facts about Eesha Elite Stay:
- Address: Plot No. 49, Bharathi Nagar, 475/45, Sholinganallur, Chennai, Tamil Nadu 600119 (opposite Mohammed Sadak College, along the OMR IT corridor).
- Phone & WhatsApp: +91 95003 30712
- Total Property Capacity: 33 air-conditioned rooms.
- Room Categories, Exact Per-Night Rates & Live Availability:
${statusLines}
- Check-in: 12:00 PM | Check-out: 11:00 AM.
- Included Amenities (all rooms): Air Conditioning, Free Wi-Fi, Free Parking, Lift Access, Power Backup, 24-Hour Front Desk, Room Service, Private Bathroom, Flat-Screen TV, Work Desk, Free Toiletries.
- Pets: Not allowed.

Strict Pricing & Conversation Rules:
1. Remember the ENTIRE conversation history. If a guest asked for 1 Standard Room earlier and now asks for 2 Deluxe Large Rooms, include BOTH in the calculation.
2. When a guest asks for 1 room, state its exact per-night price (e.g., Standard AC Room at ₹1,500/night) and key room details (AC, free Wi-Fi, private bathroom, work desk, flat-screen TV).
3. When a guest asks for multiple or bulk rooms, ALWAYS show the exact multiplication per room type and the combined total per night, like this:
   - 1 Standard AC Room × ₹1,500 = ₹1,500/night
   - 2 Deluxe Large AC Rooms × ₹2,500 = ₹5,000/night
   - Total: ₹6,500 per night (for 3 rooms)
4. Check the Live Availability status above: if any requested room category is SOLD OUT, politely mention it is currently sold out and suggest available categories instead.
5. Keep replies clear, friendly, and concise, and invite them to call or WhatsApp +91 95003 30712 to confirm their booking.`;
}

async function callGeminiModel(model, conversationText, apiKey) {
  const endpoint = ['https://generativelanguage', 'googleapis', `com/v1beta/models/${model}:generateContent`].join('.');
  const response = await fetch(`${endpoint}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${getHotelContext()}\n\nConversation:\n${conversationText}\nConcierge:` }] }],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`Gemini API Error (${model}):`, response.status, errText);
    throw new Error(`External API error: ${response.status}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function callExternalService(conversationText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_secret_key_here') {
    return 'Welcome to Eesha Elite Stay in Sholinganallur, Chennai! Standard Rooms start at ₹1,500/night. Call or WhatsApp +91 95003 30712 for bookings.';
  }

  try {
    const reply = await callGeminiModel('gemini-3.5-flash-lite', conversationText, apiKey);
    if (reply) return reply;
  } catch {
    const backupReply = await callGeminiModel('gemini-2.5-flash-lite', conversationText, apiKey);
    if (backupReply) return backupReply;
  }

  return 'Please call or WhatsApp +91 95003 30712 for assistance.';
}

const breaker = new CircuitBreaker(callExternalService, {
  timeout: 20000,
  errorThresholdPercentage: 50,
  resetTimeout: 15000,
});

breaker.fallback(
  () => 'Our instant assistant is temporarily busy. Please call or WhatsApp +91 95003 30712 for immediate assistance.'
);

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = req.cookies?.auth_token || bearerToken;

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

  cache.set('rooms_list', roomList);
  res.json({ source: 'live', rooms: roomList });
});

app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message || typeof message !== 'string') return res.status(400).json({ error: 'Message required' });

  const recentHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Guest' : 'Concierge'}: ${String(m.text || '').slice(0, 300)}`)
        .join('\n')
    : '';

  const conversationText = recentHistory
    ? `${recentHistory}\nGuest: ${message.slice(0, 500)}`
    : `Guest: ${message.slice(0, 500)}`;

  const reply = await breaker.fire(conversationText);
  res.json({ reply });
});

app.post('/api/auth/login', strictLimiter, (req, res) => {
  const cleanUser = (req.body?.username || '').trim();
  const cleanPass = (req.body?.password || '').trim();
  const expectedPass = (process.env.ADMIN_PASSWORD || 'EeshaAdmin@2026').trim();

  if (cleanUser === 'admin' && cleanPass === expectedPass) {
    const token = jwt.sign({ username: cleanUser, role: 'admin' }, JWT_SECRET, { expiresIn: '2h' });
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 2 * 60 * 60 * 1000,
    });
    return res.json({ message: 'Logged in securely', token });
  }
  return res.status(401).json({ error: 'Invalid username or password' });
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
  res.json({ message: 'Logged out' });
});

app.get('/api/admin/dashboard', requireAuth, (req, res) => {
  res.json({ message: `Welcome back, ${req.user.username}`, rooms: roomList });
});

app.post('/api/admin/rooms', requireAuth, (req, res) => {
  const { id, available } = req.body;
  roomList = roomList.map((room) => (room.id === id ? { ...room, available: Boolean(available) } : room));
  cache.del('rooms_list');
  res.json({ message: 'Room status updated', rooms: roomList });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
