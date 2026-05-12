import express from 'express';
import crypto from 'crypto';
import { db, sessions, generateId, parseJson } from '../db/index.js';

const router = express.Router();

// Simple token generation
function generateToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { userId, createdAt: Date.now() });
  return token;
}

// Send verification code (simulated)
router.post('/send-code', (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number required' });
  }
  // In production, send actual SMS
  res.json({ success: true, message: 'Verification code sent', code: '123456' });
});

// Phone login/register
router.post('/phone-login', (req, res) => {
  const { phone, code } = req.body;
  
  if (!phone || !code) {
    return res.status(400).json({ error: 'Phone and code required' });
  }
  
  // Verify code (for demo, accept '123456')
  if (code !== '123456') {
    return res.status(401).json({ error: 'Invalid verification code' });
  }
  
  let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  
  if (!user) {
    // Create new user
    const userId = generateId('u');
    const now = new Date().toISOString();
    
    db.prepare(`
      INSERT INTO users (id, phone, passwordHash, name, avatar, role, creditScore, points, walletBalance, createdAt, updatedAt)
      VALUES (?, ?, '', ?, ?, 'owner', 100, 100, 0, ?, ?)
    `).run(
      userId,
      phone,
      `用户${phone.slice(-4)}`,
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${phone.slice(-4)}`,
      now,
      now
    );
    
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  }
  
  const token = generateToken(user.id);
  res.json({ 
    success: true, 
    token, 
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
      creditScore: user.creditScore,
      points: user.points,
      walletBalance: user.walletBalance
    }
  });
});

// WeChat login (simulated)
router.post('/wechat-login', (req, res) => {
  const { openid } = req.body;
  
  if (!openid) {
    return res.status(400).json({ error: 'OpenID required' });
  }
  
  let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(openid);
  
  if (!user) {
    const userId = generateId('u');
    const now = new Date().toISOString();
    
    db.prepare(`
      INSERT INTO users (id, phone, passwordHash, name, avatar, role, creditScore, points, walletBalance, createdAt, updatedAt)
      VALUES (?, ?, '', ?, ?, 'owner', 100, 100, 0, ?, ?)
    `).run(
      userId,
      openid,
      `微信用户${openid.slice(0, 6)}`,
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${openid.slice(0, 6)}`,
      now,
      now
    );
    
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  }
  
  const token = generateToken(user.id);
  res.json({ 
    success: true, 
    token, 
    user: {
      id: user.id,
      phone: user.phone,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
      creditScore: user.creditScore,
      points: user.points,
      walletBalance: user.walletBalance
    }
  });
});

// Get current user
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = authHeader.split(' ')[1];
  const session = sessions.get(token);
  
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    id: user.id,
    phone: user.phone,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
    creditScore: user.creditScore,
    points: user.points,
    walletBalance: user.walletBalance,
    addresses: parseJson(user.addresses, [])
  });
});

// Logout
router.post('/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    sessions.delete(token);
  }
  res.json({ success: true });
});

export default router;