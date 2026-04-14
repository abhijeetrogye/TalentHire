const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const uploadChat = require('../middleware/uploadChat');
const { getConversations, getMessages, sendMessage, getChatUsers, uploadMedia } = require('../controllers/message.controller');

// @route   GET /api/messages/conversations
// @desc    Get all conversations for logged-in user
// @access  Private
router.get('/conversations', auth, getConversations);

// @route   GET /api/messages/users
// @desc    Get all users available to chat with
// @access  Private
router.get('/users', auth, getChatUsers);

// @route   GET /api/messages/:userId
// @desc    Get message history with a user
// @access  Private
router.get('/:userId', auth, getMessages);

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', auth, sendMessage);

// @route   POST /api/messages/upload
// @desc    Upload media/audio for a chat message
// @access  Private
router.post('/upload', auth, uploadChat.single('file'), uploadMedia);

module.exports = router;
