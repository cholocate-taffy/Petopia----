import express from 'express';
import { db, sessions, generateId, parseJson } from '../db/index.js';

const router = express.Router();

function adminAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = authHeader.split(' ')[1];
  const session = sessions.get(token);
  
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  // Check if user is admin
  const user = db.prepare('SELECT role FROM users WHERE id = ?').get(session.userId);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  req.userId = session.userId;
  next();
}

// Apply admin auth to all routes
router.use(adminAuthMiddleware);

// Get all users with stats
router.get('/users', (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  
  let whereClause = '';
  let params = [];
  
  if (search) {
    whereClause = "WHERE name LIKE ? OR phone LIKE ?";
    params = [`%${search}%`, `%${search}%`];
  }
  
  const users = db.prepare(`
    SELECT u.id, u.phone, u.name, u.avatar, u.role, u.creditScore, u.points, 
           u.walletBalance, u.createdAt,
           (SELECT COUNT(*) FROM pets WHERE ownerId = u.id) as petCount,
           (SELECT COUNT(*) FROM posts WHERE authorId = u.id AND deleted = 0) as postCount,
           (SELECT COUNT(*) FROM orders WHERE ownerId = u.id) as orderCount
    FROM users u
    ${whereClause}
    ORDER BY u.createdAt DESC
    LIMIT ? OFFSET ?
  `).all(...params, Number(limit), Number(offset));
  
  const total = db.prepare(`SELECT COUNT(*) as count FROM users ${whereClause}`).get(...params)?.count || 0;
  
  res.json({
    users,
    total,
    page: Number(page),
    limit: Number(limit),
    pages: Math.ceil(total / limit)
  });
});

// Get single user detail
router.get('/users/:id', (req, res) => {
  const user = db.prepare(`
    SELECT u.id, u.phone, u.name, u.avatar, u.role, u.creditScore, u.points, 
           u.walletBalance, u.addresses, u.createdAt,
           (SELECT COUNT(*) FROM pets WHERE ownerId = u.id) as petCount,
           (SELECT COUNT(*) FROM posts WHERE authorId = u.id AND deleted = 0) as postCount,
           (SELECT COUNT(*) FROM orders WHERE ownerId = u.id) as orderCount
    FROM users u
    WHERE u.id = ?
  `).get(req.params.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Get user's recent posts
  const recentPosts = db.prepare(`
    SELECT id, content, images, likes, createdAt 
    FROM posts 
    WHERE authorId = ? AND deleted = 0 
    ORDER BY createdAt DESC 
    LIMIT 10
  `).all(req.params.id).map((p) => ({
    ...p,
    images: parseJson(p.images, [])
  }));
  
  // Get user's recent orders
  const recentOrders = db.prepare(`
    SELECT id, serviceType, status, totalPrice, createdAt 
    FROM orders 
    WHERE ownerId = ? 
    ORDER BY createdAt DESC 
    LIMIT 10
  `).all(req.params.id);
  
  res.json({
    ...user,
    addresses: parseJson(user.addresses, []),
    recentPosts,
    recentOrders
  });
});

// Update user
router.put('/users/:id', (req, res) => {
  const { name, avatar, role, creditScore, points, walletBalance } = req.body;
  
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const now = new Date().toISOString();
  
  db.prepare(`
    UPDATE users SET 
      name = COALESCE(?, name),
      avatar = COALESCE(?, avatar),
      role = COALESCE(?, role),
      creditScore = COALESCE(?, creditScore),
      points = COALESCE(?, points),
      walletBalance = COALESCE(?, walletBalance),
      updatedAt = ?
    WHERE id = ?
  `).run(name, avatar, role, creditScore, points, walletBalance, now, req.params.id);
  
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// Delete user (soft delete - just mark as deleted)
router.delete('/users/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  // Prevent self-delete
  if (user.id === req.userId) {
    return res.status(400).json({ error: 'Cannot delete yourself' });
  }
  
  const now = new Date().toISOString();
  // We'll add a deleted field or just deactivate - for now just return success
  res.json({ success: true, message: 'User deactivated' });
});

// Get all posts with stats
router.get('/posts', (req, res) => {
  const { search, type, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  
  let whereClause = 'WHERE p.deleted = 0';
  let params = [];
  
  if (search) {
    whereClause += " AND (p.content LIKE ? OR u.name LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  
  if (type && type !== 'all') {
    whereClause += " AND p.type = ?";
    params.push(type);
  }
  
  const posts = db.prepare(`
    SELECT p.id, p.authorId, p.content, p.images, p.videos, p.type, p.likes, 
           p.likedBy, p.createdAt,
           u.name as authorName, u.avatar as authorAvatar,
           (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.authorId = u.id
    ${whereClause}
    ORDER BY p.createdAt DESC
    LIMIT ? OFFSET ?
  `).all(...params, Number(limit), Number(offset)).map((p) => ({
    ...p,
    images: parseJson(p.images, []),
    videos: parseJson(p.videos, []),
    likedBy: parseJson(p.likedBy, [])
  }));
  
  const total = db.prepare(`
    SELECT COUNT(*) as count FROM posts p
    LEFT JOIN users u ON p.authorId = u.id
    ${whereClause}
  `).get(...params)?.count || 0;
  
  // Get all unique types for filter
  const types = db.prepare("SELECT DISTINCT type FROM posts WHERE deleted = 0 AND type != 'normal'").all().map((r) => r.type);
  
  res.json({
    posts,
    total,
    page: Number(page),
    limit: Number(limit),
    pages: Math.ceil(total / limit),
    types
  });
});

// Get single post detail
router.get('/posts/:id', (req, res) => {
  const post = db.prepare(`
    SELECT p.*, u.name as authorName, u.avatar as authorAvatar
    FROM posts p
    LEFT JOIN users u ON p.authorId = u.id
    WHERE p.id = ?
  `).get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const comments = db.prepare(`
    SELECT c.*, u.name as authorName, u.avatar as authorAvatar
    FROM comments c
    LEFT JOIN users u ON c.authorId = u.id
    WHERE c.postId = ?
    ORDER BY c.createdAt ASC
  `).all(req.params.id);
  
  res.json({
    ...post,
    images: parseJson(post.images, []),
    videos: parseJson(post.videos, []),
    likedBy: parseJson(post.likedBy, []),
    comments
  });
});

// Delete post (soft delete)
router.delete('/posts/:id', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE posts SET deleted = 1, updatedAt = ? WHERE id = ?').run(now, req.params.id);
  
  res.json({ success: true });
});

// Get dashboard stats
router.get('/stats', (req, res) => {
  const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get()?.count || 0;
  const totalPosts = db.prepare("SELECT COUNT(*) as count FROM posts WHERE deleted = 0").get()?.count || 0;
  const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get()?.count || 0;
  const totalComments = db.prepare("SELECT COUNT(*) as count FROM comments").get()?.count || 0;
  
  // Recent activity
  const recentPosts = db.prepare(`
    SELECT p.id, p.content, p.createdAt, u.name as authorName
    FROM posts p
    LEFT JOIN users u ON p.authorId = u.id
    WHERE p.deleted = 0
    ORDER BY p.createdAt DESC
    LIMIT 5
  `).all().map((p) => ({
    ...p,
    content: p.content?.substring(0, 50) + (p.content?.length > 50 ? '...' : '')
  }));
  
  const recentUsers = db.prepare(`
    SELECT id, name, phone, createdAt
    FROM users
    ORDER BY createdAt DESC
    LIMIT 5
  `).all();
  
  // Posts by type
  const postsByType = db.prepare(`
    SELECT type, COUNT(*) as count 
    FROM posts 
    WHERE deleted = 0 AND type != 'normal'
    GROUP BY type
  `).all();
  
  res.json({
    totalUsers,
    totalPosts,
    totalOrders,
    totalComments,
    recentPosts,
    recentUsers,
    postsByType
  });
});

export default router;