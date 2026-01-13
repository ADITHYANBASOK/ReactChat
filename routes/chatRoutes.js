// backend/routes/chatRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../controllers/authController');
const { startChat, getRecentConversations, getMessages } = require('../controllers/chatController');

router.post('/start', protect, startChat);


// Get recent conversations for logged-in user
router.get('/recent', protect, getRecentConversations);

// Get messages for a conversation (with optional pagination)
router.get('/:conversationId/messages', protect, getMessages);

module.exports = router;
