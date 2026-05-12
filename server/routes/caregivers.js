import express from 'express';
import { db, sessions, generateId, parseJson } from '../db/index.js';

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

// Get nearby caregivers
router.get('/', (req, res) => {
  const caregivers = db.prepare('SELECT * FROM caregivers WHERE certified = 1').all();
  res.json(caregivers);
});

// Get single caregiver
router.get('/:id', (req, res) => {
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(req.params.id);
  
  if (!caregiver) {
    return res.status(404).json({ error: 'Caregiver not found' });
  }
  
  res.json(caregiver);
});

// Get caregiver reviews
router.get('/:id/reviews', (req, res) => {
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(req.params.id);
  
  if (!caregiver) {
    return res.status(404).json({ error: 'Caregiver not found' });
  }
  
  const reviews = db.prepare('SELECT * FROM reviews WHERE targetId = ?').all(caregiver.userId);
  const parsedReviews = reviews.map(review => ({
    ...review,
    tags: parseJson(review.tags, []),
    dimensionRatings: parseJson(review.dimensionRatings, {})
  }));
  res.json(parsedReviews);
});

// Get current user's caregiver profile
router.get('/me/profile', authMiddleware, (req, res) => {
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
  
  if (!caregiver) {
    return res.status(404).json({ error: 'Caregiver profile not found' });
  }
  
  res.json(caregiver);
});

// Apply for caregiver certification
router.post('/certification', authMiddleware, (req, res) => {
  const { idCard, idCardHandheld, backgroundCheckDoc, vaccineCert, bio } = req.body;
  
  // Check if already has caregiver profile
  let caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  
  const now = new Date().toISOString();
  
  if (caregiver) {
    // Update existing
    db.prepare(`
      UPDATE caregivers SET 
        idCard = COALESCE(?, idCard),
        idCardHandheld = COALESCE(?, idCardHandheld),
        backgroundCheckDoc = COALESCE(?, backgroundCheckDoc),
        vaccineCert = COALESCE(?, vaccineCert),
        bio = COALESCE(?, bio),
        updatedAt = ?
      WHERE userId = ?
    `).run(idCard, idCardHandheld, backgroundCheckDoc, vaccineCert, bio, now, req.userId);
    
    caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
  } else {
    // Create new - auto-approved for demo
    const caregiverId = generateId('c');
    const randomAvatar = `https://mockmind-api.uifaces.co/content/cartoon/${Math.floor(Math.random() * 32) + 1}.jpg`;

    db.prepare(`
      INSERT INTO caregivers (id, userId, name, avatar, idCard, idCardHandheld, backgroundCheckDoc, vaccineCert, certified, bio, rating, totalOrders, distance, certifiedAt, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, 0, '0 mi', ?, ?, ?)
    `).run(
      caregiverId,
      req.userId,
      user.name,
      randomAvatar,
      idCard || '',
      idCardHandheld || '',
      backgroundCheckDoc || '',
      vaccineCert || '',
      bio || '',
      now,
      now,
      now
    );
    
    caregiver = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(caregiverId);
  }
  
  res.json({ success: true, caregiver });
});

// Approve caregiver certification (admin action, simplified for demo)
router.post('/:id/approve', authMiddleware, (req, res) => {
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(req.params.id);
  
  if (!caregiver) {
    return res.status(404).json({ error: 'Caregiver not found' });
  }
  
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE caregivers SET certified = 1, certifiedAt = ?, backgroundCheck = 1, updatedAt = ?
    WHERE id = ?
  `).run(now, now, req.params.id);
  
  const updatedCaregiver = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(req.params.id);
  res.json({ success: true, caregiver: updatedCaregiver });
});

export default router;