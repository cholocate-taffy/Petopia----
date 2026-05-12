import express from 'express';
import db, { generateId, parseJson } from '../db/index.js';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const stores = db.prepare(`
      SELECT * FROM pet_stores WHERE certified = 1 ORDER BY rating DESC, totalOrders DESC
    `).all();
    
    const result = stores.map(store => ({
      ...store,
      photos: parseJson(store.photos, []),
      serviceTypes: parseJson(store.serviceTypes, ['boarding', 'pickup']),
      openingHours: parseJson(store.openingHours, {}),
    }));
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching pet stores:', error);
    res.status(500).json({ error: 'Failed to fetch pet stores' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const store = db.prepare('SELECT * FROM pet_stores WHERE id = ?').get(req.params.id);
    if (!store) {
      return res.status(404).json({ error: 'Pet store not found' });
    }
    
    res.json({
      ...store,
      photos: parseJson(store.photos, []),
      serviceTypes: parseJson(store.serviceTypes, ['boarding', 'pickup']),
      openingHours: parseJson(store.openingHours, {}),
    });
  } catch (error) {
    console.error('Error fetching pet store:', error);
    res.status(500).json({ error: 'Failed to fetch pet store' });
  }
});

router.get('/:id/products', (req, res) => {
  try {
    const products = db.prepare(`
      SELECT * FROM store_products WHERE storeId = ? ORDER BY createdAt DESC
    `).all(req.params.id);
    
    const result = products.map(p => ({
      ...p,
      images: parseJson(p.images, []),
    }));
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching store products:', error);
    res.status(500).json({ error: 'Failed to fetch store products' });
  }
});

router.get('/:id/reviews', (req, res) => {
  try {
    const reviews = db.prepare(`
      SELECT r.*, u.name as authorName, u.avatar as authorAvatar
      FROM reviews r
      JOIN users u ON r.authorId = u.id
      WHERE r.targetId = ?
      ORDER BY r.createdAt DESC
    `).all(req.params.id);
    
    const result = reviews.map(review => ({
      ...review,
      tags: parseJson(review.tags, []),
      dimensionRatings: parseJson(review.dimensionRatings, {}),
    }));
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching store reviews:', error);
    res.status(500).json({ error: 'Failed to fetch store reviews' });
  }
});

export default router;
