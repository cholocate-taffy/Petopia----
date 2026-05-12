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

// Get all pets for current user
router.get('/', authMiddleware, (req, res) => {
  const pets = db.prepare('SELECT * FROM pets WHERE ownerId = ?').all(req.userId);
  res.json(pets);
});

// Get single pet
router.get('/:id', authMiddleware, (req, res) => {
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  
  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }
  
  if (pet.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  res.json(pet);
});

// Create pet
router.post('/', authMiddleware, (req, res) => {
  const { name, type, breed, gender, avatar, medical, personality, age } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Pet name required' });
  }
  
  // Check for duplicate name
  const existingPet = db.prepare('SELECT * FROM pets WHERE ownerId = ? AND name = ?').get(req.userId, name);
  if (existingPet) {
    return res.status(400).json({ error: 'Pet name already exists' });
  }
  
  const petId = generateId('p');
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO pets (id, ownerId, name, type, breed, gender, avatar, vaccineCert, medical, personality, age, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?)
  `).run(
    petId,
    req.userId,
    name,
    type || '其他',
    breed || '',
    gender || '',
    avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${name}&backgroundColor=e5fff7`,
    medical || '',
    personality || '',
    age || '',
    now,
    now
  );
  
  const newPet = db.prepare('SELECT * FROM pets WHERE id = ?').get(petId);
  res.status(201).json(newPet);
});

// Update pet
router.put('/:id', authMiddleware, (req, res) => {
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  
  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }
  
  if (pet.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const { name, type, breed, gender, avatar, medical, personality, age } = req.body;
  const now = new Date().toISOString();
  
  // Check for duplicate name if name is being changed
  if (name && name !== pet.name) {
    const existingPet = db.prepare('SELECT * FROM pets WHERE ownerId = ? AND name = ? AND id != ?').get(req.userId, name, req.params.id);
    if (existingPet) {
      return res.status(400).json({ error: 'Pet name already exists' });
    }
  }
  
  db.prepare(`
    UPDATE pets SET 
      name = COALESCE(?, name),
      type = COALESCE(?, type),
      breed = COALESCE(?, breed),
      gender = COALESCE(?, gender),
      avatar = COALESCE(?, avatar),
      medical = COALESCE(?, medical),
      personality = COALESCE(?, personality),
      age = COALESCE(?, age),
      updatedAt = ?
    WHERE id = ?
  `).run(name, type, breed, gender, avatar, medical, personality, age, now, req.params.id);
  
  const updatedPet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  res.json(updatedPet);
});

// Delete pet
router.delete('/:id', authMiddleware, (req, res) => {
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  
  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }
  
  if (pet.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  db.prepare('DELETE FROM pets WHERE id = ?').run(req.params.id);
  
  res.json({ success: true });
});

// Upload vaccine certificate
router.post('/:id/vaccine-cert', authMiddleware, (req, res) => {
  const { certificate } = req.body;
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(req.params.id);
  
  if (!pet) {
    return res.status(404).json({ error: 'Pet not found' });
  }
  
  if (pet.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE pets SET vaccineCert = ?, updatedAt = ? WHERE id = ?').run(certificate, now, req.params.id);
  
  res.json({ success: true, vaccineCert: certificate });
});

export default router;