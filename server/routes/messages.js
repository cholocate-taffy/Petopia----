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

// Get conversations
router.get('/conversations', authMiddleware, (req, res) => {
  const conversations = db.prepare('SELECT * FROM conversations ORDER BY updatedAt DESC').all();
  
  const result = conversations
    .map(conv => {
      const participants = parseJson(conv.participants, []);
      if (!participants.includes(req.userId)) return null;
      
      const otherParticipantId = participants.find(p => p !== req.userId);
      const otherUser = otherParticipantId ? db.prepare('SELECT id, name, avatar FROM users WHERE id = ?').get(otherParticipantId) : null;
      const caregiver = otherUser ? db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(otherUser.id) : null;
      
      let convType = conv.type || 'private';
      if (otherUser && caregiver) {
        convType = 'caregiver_order';
      } else if (convType === 'private' && otherParticipantId) {
        convType = 'post_private';
      }
      
      return {
        ...conv,
        participants,
        type: convType,
        otherUser: otherUser ? {
          id: otherUser.id,
          name: otherUser.name,
          avatar: otherUser.avatar,
          isCaregiver: !!caregiver,
          certified: caregiver?.certified === 1
        } : null
      };
    })
    .filter(Boolean);
  
  res.json(result);
});

// Get or create conversation without sending message
router.post('/conversation', authMiddleware, (req, res) => {
  const { receiverId } = req.body;
  
  if (!receiverId) {
    return res.status(400).json({ error: 'Receiver ID required' });
  }
  
  const existingConv = db.prepare(`
    SELECT * FROM conversations 
    WHERE participants LIKE ? AND participants LIKE ?
  `).get(`%"${req.userId}"%`, `%"${receiverId}"%`);
  
  if (existingConv) {
    return res.json({ conversationId: existingConv.id });
  }
  
  const convId = generateId('conv');
  const now = new Date().toISOString();
  
  const receiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(receiverId);
  const convType = receiver ? 'caregiver_order' : 'post_private';
  
  db.prepare(`
    INSERT INTO conversations (id, participants, lastMessage, updatedAt, type)
    VALUES (?, ?, ?, ?, ?)
  `).run(convId, JSON.stringify([req.userId, receiverId]), '', now, convType);
  
  res.status(201).json({ conversationId: convId });
});

// Get messages for a conversation
router.get('/conversations/:id/messages', authMiddleware, (req, res) => {
  const conversation = db.prepare('SELECT * FROM conversations WHERE id = ?').get(req.params.id);
  
  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  const participants = parseJson(conversation.participants, []);
  if (!participants.includes(req.userId)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  const messages = db.prepare('SELECT * FROM messages WHERE conversationId = ? ORDER BY createdAt ASC').all(req.params.id);
  
  res.json(messages);
});

// Send message
router.post('/', authMiddleware, (req, res) => {
  const { conversationId, receiverId, content, type } = req.body;
  
  if (!receiverId || !content) {
    return res.status(400).json({ error: 'Receiver and content required' });
  }
  
  const existingConv = db.prepare(`
    SELECT * FROM conversations 
    WHERE participants LIKE ? AND participants LIKE ?
  `).get(`%"${req.userId}"%`, `%"${receiverId}"%`);
  
  let convId = existingConv?.id;
  const now = new Date().toISOString();
  
  if (!existingConv) {
    convId = generateId('conv');
    const receiver = db.prepare('SELECT * FROM caregivers WHERE userId = ?').get(receiverId);
    const convType = receiver ? 'caregiver_order' : 'post_private';
    db.prepare(`
      INSERT INTO conversations (id, participants, lastMessage, updatedAt, type)
      VALUES (?, ?, ?, ?, ?)
    `).run(convId, JSON.stringify([req.userId, receiverId]), content, now, convType);
  } else {
    db.prepare('UPDATE conversations SET lastMessage = ?, updatedAt = ? WHERE id = ?')
      .run(content, now, existingConv.id);
    convId = existingConv.id;
  }
  
  const messageId = generateId('m');
  
  db.prepare(`
    INSERT INTO messages (id, conversationId, senderId, content, createdAt)
    VALUES (?, ?, ?, ?, ?)
  `).run(messageId, convId, req.userId, content, now);
  
  const newMessage = db.prepare('SELECT * FROM messages WHERE id = ?').get(messageId);
  res.status(201).json({ ...newMessage, conversationId: convId });
});

export default router;
