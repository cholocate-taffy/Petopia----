import express from 'express';
import { db, sessions, parseJson } from '../db/index.js';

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

// Get user profile
router.get('/:id', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);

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
    addresses: parseJson(user.addresses, []),
    createdAt: user.createdAt
  });
});

// Update user profile
router.put('/:id', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (req.params.id !== req.userId) {
    return res.status(403).json({ error: 'Cannot update other users' });
  }

  const { name, avatar, role, addresses } = req.body;
  const now = new Date().toISOString();

  if (addresses !== undefined) {
    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        avatar = COALESCE(?, avatar),
        role = COALESCE(?, role),
        addresses = ?,
        updatedAt = ?
      WHERE id = ?
    `).run(name, avatar, role, JSON.stringify(addresses), now, req.params.id);
  } else {
    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        avatar = COALESCE(?, avatar),
        role = COALESCE(?, role),
        updatedAt = ?
      WHERE id = ?
    `).run(name, avatar, role, now, req.params.id);
  }

  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({
    id: updatedUser.id,
    phone: updatedUser.phone,
    name: updatedUser.name,
    avatar: updatedUser.avatar,
    role: updatedUser.role,
    creditScore: updatedUser.creditScore,
    points: updatedUser.points,
    walletBalance: updatedUser.walletBalance,
    addresses: parseJson(updatedUser.addresses, [])
  });
});

// Update user addresses
router.put('/:id/addresses', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (req.params.id !== req.userId) {
    return res.status(403).json({ error: 'Cannot update other users' });
  }

  const { addresses } = req.body;

  if (!Array.isArray(addresses)) {
    return res.status(400).json({ error: 'Addresses must be an array' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET addresses = ?, updatedAt = ? WHERE id = ?')
    .run(JSON.stringify(addresses), now, req.params.id);

  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({
    success: true,
    addresses: parseJson(updatedUser.addresses, [])
  });
});

// Get user's pets
router.get('/:id/pets', authMiddleware, (req, res) => {
  const pets = db.prepare('SELECT * FROM pets WHERE ownerId = ?').all(req.params.id);
  res.json(pets);
});

// Follow a user
router.post('/:id/follow', authMiddleware, (req, res) => {
  const targetUserId = req.params.id;
  
  if (targetUserId === req.userId) {
    return res.status(400).json({ error: 'Cannot follow yourself' });
  }
  
  const targetUser = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUserId);
  if (!targetUser) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const existingFollow = db.prepare('SELECT * FROM follows WHERE followerId = ? AND followingId = ?').get(req.userId, targetUserId);
  
  if (existingFollow) {
    return res.status(400).json({ error: 'Already following this user' });
  }
  
  const followId = `fol${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();
  
  db.prepare('INSERT INTO follows (id, followerId, followingId, createdAt) VALUES (?, ?, ?, ?)').run(followId, req.userId, targetUserId, now);
  
  res.json({ success: true, message: 'Followed successfully' });
});

// Unfollow a user
router.delete('/:id/follow', authMiddleware, (req, res) => {
  const targetUserId = req.params.id;
  
  const existingFollow = db.prepare('SELECT * FROM follows WHERE followerId = ? AND followingId = ?').get(req.userId, targetUserId);
  
  if (!existingFollow) {
    return res.status(400).json({ error: 'Not following this user' });
  }
  
  db.prepare('DELETE FROM follows WHERE followerId = ? AND followingId = ?').run(req.userId, targetUserId);
  
  res.json({ success: true, message: 'Unfollowed successfully' });
});

// Get user's following list
router.get('/:id/following', authMiddleware, (req, res) => {
  const following = db.prepare(`
    SELECT u.id, u.name, u.avatar, u.role, f.createdAt as followedAt
    FROM follows f
    JOIN users u ON f.followingId = u.id
    WHERE f.followerId = ?
    ORDER BY f.createdAt DESC
  `).all(req.params.id);
  
  res.json(following);
});

// Get user's followers list
router.get('/:id/followers', authMiddleware, (req, res) => {
  const followers = db.prepare(`
    SELECT u.id, u.name, u.avatar, u.role, f.createdAt as followedAt
    FROM follows f
    JOIN users u ON f.followerId = u.id
    WHERE f.followingId = ?
    ORDER BY f.createdAt DESC
  `).all(req.params.id);
  
  res.json(followers);
});

// Check if following a user
router.get('/:id/is-following', authMiddleware, (req, res) => {
  const existingFollow = db.prepare('SELECT * FROM follows WHERE followerId = ? AND followingId = ?').get(req.userId, req.params.id);
  
  res.json({ isFollowing: !!existingFollow });
});

// Get following count
router.get('/:id/following-count', authMiddleware, (req, res) => {
  const followingCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE followerId = ?').get(req.params.id)?.count || 0;
  const followersCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE followingId = ?').get(req.params.id)?.count || 0;
  
  res.json({ followingCount, followersCount });
});

export default router;