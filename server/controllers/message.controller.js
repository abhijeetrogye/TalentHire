const Message = require('../models/Message');
const User = require('../models/User');

// GET /api/messages/conversations — list unique conversations for the logged-in user
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all distinct users this user has chatted with
    const sent = await Message.distinct('recipient', { sender: userId });
    const received = await Message.distinct('sender', { recipient: userId });
    const contactIds = [...new Set([...sent, ...received].map(id => id.toString()))];

    const contacts = await User.find({ _id: { $in: contactIds } }).select('name email role');

    // For each contact, get the last message
    const conversations = await Promise.all(
      contacts.map(async (contact) => {
        const lastMessage = await Message.findOne({
          $or: [
            { sender: userId, recipient: contact._id },
            { sender: contact._id, recipient: userId }
          ]
        }).sort({ createdAt: -1 });

        const unreadCount = await Message.countDocuments({
          sender: contact._id,
          recipient: userId,
          read: false
        });

        return {
          contact,
          lastMessage,
          unreadCount
        };
      })
    );

    // Sort by last message time
    conversations.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || 0;
      const bTime = b.lastMessage?.createdAt || 0;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    res.json(conversations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// GET /api/messages/:userId — get message history with a specific user
exports.getMessages = async (req, res) => {
  try {
    const myId = req.user.id;
    const otherId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: myId, recipient: otherId },
        { sender: otherId, recipient: myId }
      ]
    }).sort({ createdAt: 1 }).limit(200);

    // Mark received messages as read
    await Message.updateMany(
      { sender: otherId, recipient: myId, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// POST /api/messages — send a message
exports.sendMessage = async (req, res) => {
  try {
    const { recipientId, content, msgType, mediaUrl, location } = req.body;
    if (!recipientId) {
      return res.status(400).json({ msg: 'recipientId is required' });
    }

    const message = await Message.create({
      sender: req.user.id,
      recipient: recipientId,
      content,
      msgType: msgType || 'text',
      mediaUrl,
      location
    });

    res.status(201).json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// GET /api/messages/users — get all users available to chat with
exports.getChatUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select('name email role');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// POST /api/messages/upload — upload file strictly for chats
exports.uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const mediaUrl = `/uploads/chat/${req.file.filename}`;
    res.json({ message: 'File uploaded successfully', mediaUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error uploading file' });
  }
};
