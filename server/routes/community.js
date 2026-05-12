import express from 'express';
import { db, sessions, generateId, parseJson } from '../db/index.js';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const uploadsDir = join(__dirname, '..', 'uploads');

// Ensure uploads directory exists
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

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

// Get posts with optional type filter
router.get('/posts', (req, res) => {
  const { type } = req.query;
  
  let posts;
  if (type && type !== 'all') {
    posts = db.prepare("SELECT * FROM posts WHERE type = ? AND deleted = 0 ORDER BY createdAt DESC").all(type);
  } else {
    posts = db.prepare("SELECT * FROM posts WHERE deleted = 0 ORDER BY createdAt DESC").all();
  }
  
  // Add author info and comment count
  const result = posts.map(post => {
    const author = db.prepare('SELECT id, name, avatar FROM users WHERE id = ?').get(post.authorId);
    const commentCount = db.prepare('SELECT COUNT(*) as c FROM comments WHERE postId = ?').get(post.id)?.c || 0;
    
    return {
      ...post,
      images: parseJson(post.images, []),
      videos: parseJson(post.videos, []),
      tags: parseJson(post.tags, []),
      likedBy: parseJson(post.likedBy, []),
      author: { id: author?.id, name: author?.name || '匿名用户', avatar: author?.avatar || '' },
      commentCount,
      isLiked: false
    };
  });
  
  res.json(result);
});

// Get single post with comments
router.get('/posts/:id', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted = 0').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const author = db.prepare('SELECT id, name, avatar FROM users WHERE id = ?').get(post.authorId);
  const comments = db.prepare('SELECT * FROM comments WHERE postId = ? ORDER BY createdAt ASC').all(req.params.id);
  
  res.json({
    ...post,
    images: parseJson(post.images, []),
    videos: parseJson(post.videos, []),
    tags: parseJson(post.tags, []),
    likedBy: parseJson(post.likedBy, []),
    author: { id: author?.id, name: author?.name || '匿名用户', avatar: author?.avatar || '' },
    comments
  });
});

// Create post
router.post('/posts', authMiddleware, (req, res) => {
  const { content, images, videos, tags, type } = req.body;
  
  if (!content && (!images || images.length === 0) && (!videos || videos.length === 0)) {
    return res.status(400).json({ error: 'Content, images or videos required' });
  }
  
  const user = db.prepare('SELECT name, avatar FROM users WHERE id = ?').get(req.userId);
  const postId = generateId('post');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO posts (id, authorId, content, images, videos, tags, type, likes, likedBy, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, '[]', ?)
  `).run(
    postId,
    req.userId,
    content || '',
    JSON.stringify(images || []),
    JSON.stringify(videos || []),
    JSON.stringify(tags || []),
    type || 'normal',
    now
  );
  
  const newPost = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);
  res.status(201).json({
    ...newPost,
    images: parseJson(newPost.images, []),
    videos: parseJson(newPost.videos, []),
    tags: parseJson(newPost.tags, []),
    likedBy: parseJson(newPost.likedBy, []),
    author: { id: user?.id, name: user?.name || '匿名用户', avatar: user?.avatar || '' },
    commentCount: 0,
    comments: []
  });
});

// Delete post (soft delete)
router.delete('/posts/:id', authMiddleware, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  if (post.authorId !== req.userId) {
    return res.status(403).json({ error: 'Cannot delete others posts' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE posts SET deleted = 1, updatedAt = ? WHERE id = ?').run(now, req.params.id);
  
  res.json({ success: true });
});

// Like/unlike post
router.post('/posts/:id/like', authMiddleware, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted = 0').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const likedBy = parseJson(post.likedBy, []);
  const hasLiked = likedBy.includes(req.userId);
  const now = new Date().toISOString();
  
  let newLikes;
  let newLikedBy;
  
  if (hasLiked) {
    newLikedBy = likedBy.filter(id => id !== req.userId);
    newLikes = Math.max(0, post.likes - 1);
  } else {
    newLikedBy = [...likedBy, req.userId];
    newLikes = post.likes + 1;
  }
  
  db.prepare('UPDATE posts SET likes = ?, likedBy = ?, updatedAt = ? WHERE id = ?')
    .run(newLikes, JSON.stringify(newLikedBy), now, req.params.id);
  
  res.json({
    success: true,
    likes: newLikes,
    likedBy: newLikedBy,
    hasLiked: !hasLiked
  });
});

// Get comments for a post
router.get('/posts/:id/comments', (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted = 0').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const comments = db.prepare('SELECT * FROM comments WHERE postId = ? ORDER BY createdAt ASC').all(req.params.id);
  
  res.json(comments);
});

// Add comment
router.post('/posts/:id/comments', authMiddleware, (req, res) => {
  const { content } = req.body;
  
  if (!content) {
    return res.status(400).json({ error: 'Content required' });
  }
  
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted = 0').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const user = db.prepare('SELECT name, avatar FROM users WHERE id = ?').get(req.userId);
  const commentId = generateId('cmt');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO comments (id, postId, authorId, authorName, authorAvatar, content, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(commentId, req.params.id, req.userId, user?.name || '匿名用户', user?.avatar || '', content, now);
  
  const newComment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId);
  res.status(201).json(newComment);
});

// Delete comment
router.delete('/posts/:postId/comments/:commentId', authMiddleware, (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.commentId);
  
  if (!comment) {
    return res.status(404).json({ error: 'Comment not found' });
  }
  
  if (comment.authorId !== req.userId) {
    return res.status(403).json({ error: 'Cannot delete others comments' });
  }
  
  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.commentId);
  
  res.json({ success: true });
});

// Upload file (base64)
router.post('/upload', authMiddleware, (req, res) => {
  const { data, filename } = req.body;
  
  if (!data || !filename) {
    return res.status(400).json({ error: 'Data and filename required' });
  }
  
  const ext = filename.split('.').pop() || 'jpg';
  const newFilename = `${generateId('file')}.${ext}`;
  const filepath = join(uploadsDir, newFilename);
  
  // Remove data URL prefix if present
  const base64Data = data.replace(/^data:[^;]+;base64,/, '');
  
  try {
    writeFileSync(filepath, Buffer.from(base64Data, 'base64'));
    const url = `/uploads/${newFilename}`;
    res.json({ success: true, url, filename: newFilename });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Get market items
router.get('/market', (req, res) => {
  const items = db.prepare("SELECT * FROM market WHERE status = 'available' ORDER BY createdAt DESC").all();
  const result = items.map(item => ({
    ...item,
    images: parseJson(item.images, [])
  }));
  res.json(result);
});

// Create market item
router.post('/market', authMiddleware, (req, res) => {
  const { title, description, price, images, tag } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title required' });
  }
  
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.userId);
  const itemId = generateId('item');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO market (id, sellerId, title, description, price, images, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, 'available', ?)
  `).run(
    itemId,
    req.userId,
    title,
    description || '',
    price || 0,
    JSON.stringify(images || []),
    now
  );
  
  const newItem = db.prepare('SELECT * FROM market WHERE id = ?').get(itemId);
  res.status(201).json({
    ...newItem,
    images: parseJson(newItem.images, []),
    userName: user?.name || '匿名用户'
  });
});

// Exchange/buy item
router.post('/market/:id/exchange', authMiddleware, (req, res) => {
  const item = db.prepare('SELECT * FROM market WHERE id = ?').get(req.params.id);
  
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  
  if (item.status !== 'available') {
    return res.status(400).json({ error: 'Item not available' });
  }
  
  if (item.sellerId === req.userId) {
    return res.status(400).json({ error: 'Cannot exchange your own item' });
  }
  
  const user = db.prepare('SELECT points FROM users WHERE id = ?').get(req.userId);
  
  if (item.tag === 'points') {
    if (user.points < item.price) {
      return res.status(400).json({ error: 'Insufficient points' });
    }
    db.prepare('UPDATE users SET points = points - ? WHERE id = ?').run(item.price, req.userId);
  }
  
  const newStatus = item.tag === 'free' ? 'exchanged' : 'sold';
  db.prepare("UPDATE market SET status = ? WHERE id = ?").run(newStatus, req.params.id);
  
  res.json({ success: true, message: 'Exchange successful' });
});

// Toggle favorite (add/remove from favorites)
router.post('/posts/:id/favorite', authMiddleware, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ? AND deleted = 0').get(req.params.id);
  
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  
  const user = db.prepare('SELECT favorites FROM users WHERE id = ?').get(req.userId);
  const favorites = parseJson(user?.favorites, []);
  
  const postId = req.params.id;
  const index = favorites.indexOf(postId);
  
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(postId);
  }
  
  db.prepare('UPDATE users SET favorites = ? WHERE id = ?').run(JSON.stringify(favorites), req.userId);
  
  res.json({
    success: true,
    isFavorited: index === -1,
    favorites
  });
});

// Get user's favorites
router.get('/favorites', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT favorites FROM users WHERE id = ?').get(req.userId);
  const favorites = parseJson(user?.favorites, []);
  
  if (favorites.length === 0) {
    return res.json([]);
  }
  
  const posts = db.prepare(`
    SELECT p.*, u.name as authorName, u.avatar as authorAvatar
    FROM posts p
    LEFT JOIN users u ON p.authorId = u.id
    WHERE p.id IN (${favorites.map(() => '?').join(',')}) AND p.deleted = 0
    ORDER BY p.createdAt DESC
  `).all(...favorites).map((p) => ({
    ...p,
    images: parseJson(p.images, []),
    videos: parseJson(p.videos, []),
    tags: parseJson(p.tags, []),
    likedBy: parseJson(p.likedBy, []),
    author: { id: p.authorId, name: p.authorName || '匿名', avatar: p.authorAvatar || '' }
  }));
  
  res.json(posts);
});

export default router;