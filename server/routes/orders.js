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

// Statutory holidays for 2026
const STAT_HOLIDAYS = ['01-01', '04-04', '05-01', '05-02', '05-03', '06-10', '09-17', '10-01', '10-02', '10-03', '10-04', '10-05', '10-06', '10-07'];

function isHoliday(dateStr) {
  const date = new Date(dateStr);
  const mmdd = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return STAT_HOLIDAYS.includes(mmdd);
}

// Calculate price
function calculatePrice(configs, specialNeedType, customTip, camPrice, scheduledTime) {
  let maxBase = 0;
  let multiPetFee = 0;
  
  const sortedConfigs = [...configs].sort((a, b) => b.base - a.base);
  
  if (sortedConfigs.length > 0) {
    maxBase = sortedConfigs[0].base;
    
    for (let i = 1; i < sortedConfigs.length; i++) {
      multiPetFee += sortedConfigs[i].isDog ? 10 : 5;
    }
  }
  
  const specialCareFee = specialNeedType === 'medical' ? 5 : 0;
  const tipAmount = specialNeedType === 'other' ? (parseFloat(customTip) || 0) : 0;
  
  const subtotal = maxBase + multiPetFee + specialCareFee + camPrice + tipAmount;
  const holidaySurcharge = isHoliday(scheduledTime) ? subtotal * 0.05 : 0;
  
  return {
    maxBase,
    multiPetFee,
    specialCareFee,
    tipAmount,
    subtotal,
    holidaySurcharge,
    totalPrice: subtotal + holidaySurcharge,
    isHoliday: isHoliday(scheduledTime)
  };
}

// Get orders for current user
router.get('/', authMiddleware, (req, res) => {
  const { role, status } = req.query;
  
  let orders = [];
  
  if (role === 'caregiver') {
    const caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
    if (caregiver) {
      if (status === 'pending') {
        // Pending orders: show ALL pending orders (no caregiverId assigned yet)
        orders = db.prepare(`
          SELECT o.*, c.name as caregiverName, c.avatar as caregiverAvatar, c.rating as caregiverRating
          FROM orders o
          LEFT JOIN caregivers c ON o.caregiverId = c.userId
          WHERE o.status = 'pending'
        `).all();
      } else if (status && status !== 'all') {
        // Specific status (accepted, completed, etc.): filter by caregiverId
        orders = db.prepare(`
          SELECT o.*, c.name as caregiverName, c.avatar as caregiverAvatar, c.rating as caregiverRating
          FROM orders o
          LEFT JOIN caregivers c ON o.caregiverId = c.userId
          WHERE o.caregiverId = ? AND o.status = ?
        `).all(req.userId, status);
      } else {
        // No status filter: show caregiver's orders + all pending
        orders = db.prepare(`
          SELECT o.*, c.name as caregiverName, c.avatar as caregiverAvatar, c.rating as caregiverRating
          FROM orders o
          LEFT JOIN caregivers c ON o.caregiverId = c.userId
          WHERE o.caregiverId = ? OR o.status = 'pending'
        `).all(req.userId);
      }
    }
  } else {
    if (status && status !== 'all') {
      orders = db.prepare('SELECT * FROM orders WHERE ownerId = ? AND status = ?').all(req.userId, status);
    } else {
      orders = db.prepare('SELECT * FROM orders WHERE ownerId = ?').all(req.userId);
    }
  }
  
  // Parse JSON fields
  orders = orders.map(order => ({
    ...order,
    petIds: parseJson(order.petIds, []),
    petNames: parseJson(order.petNames, []),
    serviceConfig: parseJson(order.serviceConfig, {}),
    isHoliday: order.isHoliday === 1,
    riskExceed: order.riskExceed === 1,
    serviceLog: parseJson(order.serviceLog, null)
  }));
  
  res.json(orders);
});

// Get single order
router.get('/:id', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  // Check access
  const isOwner = order.ownerId === req.userId;
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
  const isCaregiver = caregiver && order.caregiverId === req.userId;
  
  if (!isOwner && !isCaregiver) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  // Get related info
  const owner = db.prepare('SELECT id, name, avatar FROM users WHERE id = ?').get(order.ownerId);
  const petIds = parseJson(order.petIds, []);
  const pets = petIds.length > 0 
    ? db.prepare(`SELECT * FROM pets WHERE id IN (${petIds.map(() => '?').join(',')})`).all(...petIds)
    : [];
  const orderCaregiver = order.caregiverId 
    ? db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(order.caregiverId)
    : null;
  
  res.json({
    ...order,
    petIds: parseJson(order.petIds, []),
    petNames: parseJson(order.petNames, []),
    serviceConfig: parseJson(order.serviceConfig, {}),
    isHoliday: order.isHoliday === 1,
    riskExceed: order.riskExceed === 1,
    ownerName: owner?.name,
    ownerAvatar: owner?.avatar,
    pets,
    caregiver: orderCaregiver,
    serviceLog: parseJson(order.serviceLog, null)
  });
});

// Create order
router.post('/', authMiddleware, (req, res) => {
  const { 
    petIds, 
    petNames,
    serviceConfig, 
    address, 
    scheduledTime, 
    specialNeedType, 
    otherNeedDesc, 
    customTip, 
    camPrice,
    // Store-based order fields
    storeId,
    boardingFee,
    pickupFee,
    productsTotal,
    insuranceFee,
    pickupEnabled,
    selectedProducts
  } = req.body;
  
  if (!petIds || petIds.length === 0) {
    return res.status(400).json({ error: 'At least one pet required' });
  }
  
  if (!address) {
    return res.status(400).json({ error: 'Address required' });
  }
  
  if (!scheduledTime) {
    return res.status(400).json({ error: 'Scheduled time required' });
  }
  
  const orderId = generateId('o');
  const now = new Date().toISOString();
  
  // Check if this is a store-based order
  if (storeId) {
    // Store-based order
    const totalPrice = (boardingFee || 0) + (pickupFee || 0) + (productsTotal || 0) + (insuranceFee || 0);
    
    db.prepare(`
      INSERT INTO orders (id, ownerId, petIds, petNames, address, scheduledTime, status, sopStage, totalPrice, boardingFee, pickupFee, productsTotal, insuranceFee, pickupEnabled, selectedProducts, orderType, storeId, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, ?, ?, 'store', ?, ?, ?)
    `).run(
      orderId,
      req.userId,
      JSON.stringify(petIds),
      JSON.stringify(petNames),
      address,
      scheduledTime,
      totalPrice,
      boardingFee || 0,
      pickupFee || 0,
      productsTotal || 0,
      insuranceFee || 0,
      pickupEnabled ? 1 : 0,
      JSON.stringify(selectedProducts || {}),
      storeId,
      now,
      now
    );
  } else {
    // Caregiver-based order
    // Get pet info for service type
    const pets = db.prepare(`SELECT * FROM pets WHERE id IN (${petIds.map(() => '?').join(',')})`).all(...petIds);
    
    // Calculate base prices
    const configs = petIds.map((petId, index) => {
      const pet = pets.find(p => p.id === petId);
      const cfg = serviceConfig?.[petId] || { service: pet?.type === '汪星人' ? 'walk' : 'feed', size: 'small' };
      
      let base = 25; // 喂养基准价
      if (cfg.service === 'walk') {
        if (cfg.size === 'small') base = 35;
        if (cfg.size === 'medium') base = 45;
        if (cfg.size === 'large') base = 55;
      }
      
      return { name: pet?.name || petNames[index], isDog: pet?.type === '汪星人', base, ...cfg };
    });
    
    const priceCalc = calculatePrice(configs, specialNeedType, customTip, camPrice || 0, scheduledTime);
    
    // Risk check
    let walkMediumLarge = 0;
    let walkSmall = 0;
    configs.forEach(c => {
      if (c.service === 'walk') {
        if (c.size === 'small') walkSmall++;
        else walkMediumLarge++;
      }
    });
    const riskScore = walkMediumLarge * 1.5 + walkSmall * 1;
    const riskExceed = riskScore > 3.01;
    
    db.prepare(`
      INSERT INTO orders (id, ownerId, caregiverId, petIds, petNames, serviceType, serviceConfig, address, scheduledTime, specialNeedType, otherNeedDesc, customTip, camPrice, status, sopStage, price, holidaySurcharge, totalPrice, isHoliday, riskExceed, videoUrl, createdAt, updatedAt)
      VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, NULL, ?, ?)
    `).run(
      orderId,
      req.userId,
      JSON.stringify(petIds),
      JSON.stringify(petNames),
      configs[0]?.service === 'walk' ? 'walk' : 'feed',
      JSON.stringify(serviceConfig || {}),
      address,
      scheduledTime,
      specialNeedType || 'none',
      otherNeedDesc || '',
      customTip || 0,
      camPrice || 0,
      priceCalc.maxBase + priceCalc.multiPetFee + priceCalc.specialCareFee + priceCalc.tipAmount + priceCalc.camPrice,
      priceCalc.holidaySurcharge,
      priceCalc.totalPrice,
      priceCalc.isHoliday ? 1 : 0,
      riskExceed ? 1 : 0,
      now,
      now
    );
  }
  
  const newOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({
    ...newOrder,
    petIds: parseJson(newOrder.petIds, []),
    petNames: parseJson(newOrder.petNames, []),
    serviceConfig: parseJson(newOrder.serviceConfig, {}),
    selectedProducts: parseJson(newOrder.selectedProducts, {}),
    isHoliday: newOrder.isHoliday === 1,
    riskExceed: newOrder.riskExceed === 1,
    pickupEnabled: newOrder.pickupEnabled === 1
  });
});

// Accept order (caregiver)
router.post('/:id/accept', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.status !== 'pending') {
    return res.status(400).json({ error: 'Order already accepted or completed' });
  }
  
  const caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(req.userId);
  if (!caregiver || !caregiver.certified) {
    return res.status(403).json({ error: 'Only certified caregivers can accept orders' });
  }
  
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE orders SET caregiverId = ?, status = 'accepted', sopStage = 'confirmed', updatedAt = ?
    WHERE id = ?
  `).run(req.userId, now, req.params.id);
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1
  });
});

// Update SOP stage
router.put('/:id/sop-stage', authMiddleware, (req, res) => {
  const { sopStage } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.caregiverId !== req.userId) {
    return res.status(403).json({ error: 'Only the assigned caregiver can update SOP stage' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET sopStage = ?, updatedAt = ? WHERE id = ?').run(sopStage, now, req.params.id);
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1
  });
});

// Complete order
router.post('/:id/complete', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.caregiverId !== req.userId && order.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE orders SET status = 'completed', sopStage = 'feedback_sent', completedAt = ?, updatedAt = ?
    WHERE id = ?
  `).run(now, now, req.params.id);
  
  // Update caregiver stats
  if (order.caregiverId) {
    db.prepare('UPDATE caregivers SET totalOrders = totalOrders + 1 WHERE userId = ?').run(order.caregiverId);
  }
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1
  });
});

// Cancel order
router.post('/:id/cancel', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Only owner can cancel order' });
  }
  
  if (order.status === 'completed' || order.status === 'cancelled') {
    return res.status(400).json({ error: 'Cannot cancel this order' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET status = \'cancelled\', updatedAt = ? WHERE id = ?').run(now, req.params.id);
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1
  });
});

// Start live stream (simulated)
router.post('/:id/start-stream', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.caregiverId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  if (order.sopStage !== 'arriving') {
    return res.status(400).json({ error: 'Can only start stream when arriving' });
  }
  
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET sopStage = ?, updatedAt = ? WHERE id = ?')
    .run('service_started', now, req.params.id);
  
  res.json({ success: true, message: 'Live stream started (simulated)' });
});

// Submit service log
router.post('/:id/service-log', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.caregiverId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const { 
    arrivalTime,
    departureTime,
    petStatus,
    petBehavior,
    serviceContent,
    anomalies,
    photos,
    rating,
    notes
  } = req.body;
  
  const serviceLog = {
    arrivalTime,
    departureTime,
    petStatus,
    petBehavior,
    serviceContent,
    anomalies,
    photos: photos || [],
    rating,
    notes,
    submittedAt: new Date().toISOString()
  };
  
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET serviceLog = ?, status = ?, sopStage = ?, updatedAt = ? WHERE id = ?')
    .run(JSON.stringify(serviceLog), 'pending_review', 'log_submitted', now, req.params.id);
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1,
    serviceLog: parseJson(updatedOrder.serviceLog, null)
  });
});

// Owner reviews and completes order after viewing service log
router.post('/:id/review', authMiddleware, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  if (order.ownerId !== req.userId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  if (order.status !== 'pending_review') {
    return res.status(400).json({ error: 'Order not pending review' });
  }
  
  const { rating, tags, dimensionRatings, content } = req.body;
  
  const now = new Date().toISOString();
  db.prepare('UPDATE orders SET status = ?, sopStage = ?, completedAt = ?, updatedAt = ? WHERE id = ?')
    .run('completed', 'feedback_sent', now, now, req.params.id);
  
  // Save review to reviews table
  if (order.caregiverId) {
    const reviewId = generateId('r');
    db.prepare(`
      INSERT INTO reviews (id, orderId, authorId, targetId, rating, tags, dimensionRatings, content, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      reviewId,
      order.id,
      req.userId,
      order.caregiverId,
      rating || 5,
      JSON.stringify(tags || []),
      JSON.stringify(dimensionRatings || {}),
      content || '',
      now
    );
    
    // Update caregiver stats - calculate average only from rated orders
    const caregiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(order.caregiverId);
    if (caregiver) {
      // Get all existing reviews for this caregiver
      const existingReviews = db.prepare('SELECT rating FROM reviews WHERE targetId = ?').all(order.caregiverId);
      const existingRatingSum = existingReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
      const newRatingCount = existingReviews.length + 1;
      const newRating = ((existingRatingSum + (rating || 5)) / newRatingCount);
      db.prepare('UPDATE caregivers SET totalOrders = totalOrders + 1, rating = ?, reviewCount = ? WHERE userId = ?')
        .run(newRating, newRatingCount, order.caregiverId);
    }
  }
  
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  res.json({
    ...updatedOrder,
    petIds: parseJson(updatedOrder.petIds, []),
    petNames: parseJson(updatedOrder.petNames, []),
    serviceConfig: parseJson(updatedOrder.serviceConfig, {}),
    isHoliday: updatedOrder.isHoliday === 1,
    riskExceed: updatedOrder.riskExceed === 1,
    serviceLog: parseJson(updatedOrder.serviceLog, null)
  });
});

export default router;