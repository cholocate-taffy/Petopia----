import express from 'express';
import { db, sessions, generateId } from '../db/index.js';

const router = express.Router();

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = authHeader.split(' ')[1];
  const session = sessions.get(token);
  
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  req.userId = session.userId;
  next();
}

// Get wallet info
router.get('/', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, walletBalance, points FROM users WHERE id = ?').get(req.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    balance: user.walletBalance,
    points: user.points,
    userId: user.id
  });
});

// Get transactions
router.get('/transactions', authMiddleware, (req, res) => {
  const transactions = db.prepare('SELECT * FROM transactions WHERE userId = ? ORDER BY createdAt DESC').all(req.userId);
  res.json(transactions);
});

// Recharge
router.post('/recharge', authMiddleware, (req, res) => {
  const { amount } = req.body;
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid amount required' });
  }
  
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const newBalance = user.walletBalance + parseFloat(amount);
  
  db.prepare('UPDATE users SET walletBalance = ? WHERE id = ?').run(newBalance, req.userId);
  
  const transactionId = generateId('t');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO transactions (id, userId, type, amount, balance, description, createdAt)
    VALUES (?, ?, 'recharge', ?, ?, '钱包充值', ?)
  `).run(transactionId, req.userId, parseFloat(amount), newBalance, now);
  
  res.json({
    success: true,
    newBalance,
    transaction: {
      id: transactionId,
      userId: req.userId,
      type: 'recharge',
      amount: parseFloat(amount),
      balance: newBalance,
      description: '钱包充值',
      createdAt: now
    }
  });
});

// Withdraw
router.post('/withdraw', authMiddleware, (req, res) => {
  const { amount } = req.body;
  
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid amount required' });
  }
  
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  if (user.walletBalance < parseFloat(amount)) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }
  
  const newBalance = user.walletBalance - parseFloat(amount);
  
  db.prepare('UPDATE users SET walletBalance = ? WHERE id = ?').run(newBalance, req.userId);
  
  const transactionId = generateId('t');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO transactions (id, userId, type, amount, balance, description, createdAt)
    VALUES (?, ?, 'withdraw', ?, ?, '提现', ?)
  `).run(transactionId, req.userId, -parseFloat(amount), newBalance, now);
  
  res.json({
    success: true,
    newBalance,
    transaction: {
      id: transactionId,
      userId: req.userId,
      type: 'withdraw',
      amount: -parseFloat(amount),
      balance: newBalance,
      description: '提现',
      createdAt: now
    }
  });
});

export default router;