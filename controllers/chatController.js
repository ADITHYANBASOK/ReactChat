// backend/controllers/chatController.js
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const mongoose = require('mongoose');

exports.getRecentConversations = async (req, res) => {
    const userId = new mongoose.Types.ObjectId(req.user.id); // ✅ use 'new' once

    try {
        const pipeline = [
            { $match: { participants: { $in: [userId] } } }, // ✅ use directly

            {
                $lookup: {
                    from: 'messages',
                    let: { convId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$conversationId', '$$convId'] } } },
                        { $sort: { createdAt: -1 } },
                        { $limit: 1 },
                        { $lookup: { from: 'users', localField: 'sender', foreignField: '_id', as: 'sender' } },
                        { $unwind: { path: '$sender', preserveNullAndEmptyArrays: true } },
                        { $project: { content: 1, createdAt: 1, sender: { username: 1, _id: 1 } } }
                    ],
                    as: 'latestMessage'
                }
            },

            {
                $addFields: {
                    latestMessage: { $arrayElemAt: ['$latestMessage', 0] }
                }
            },

            { $sort: { 'latestMessage.createdAt': -1, updatedAt: -1 } },

            {
                $project: {
                    _id: 1,
                    participants: 1,
                    isGroupChat: 1,
                    groupName: 1,
                    latestMessage: 1
                }
            }
        ];

        const conversations = await Conversation.aggregate(pipeline);
        console.log('Fetched conversations:', conversations);
        res.status(200).json(conversations);

    } catch (error) {
        console.error('Error fetching recent chats:', error);
        res.status(500).json({ error: 'Failed to retrieve conversations' });
    }
};

// Fetch paginated messages (your original code is fine)
exports.getMessages = async (req, res) => {
    const { conversationId } = req.params;
    const { limit = 30, skip = 0 } = req.query;

    try {
        const messages = await Message.find({ conversationId })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip))
            .populate('sender', 'username');

        res.json(messages.reverse());
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ error: 'Failed to retrieve messages' });
    }
};

exports.startChat = async (req, res) => {
    const userId = req.user.id;
    const { userId: otherUserId } = req.body;

    if (userId === otherUserId) {
        return res.status(400).json({ error: 'Cannot start chat with yourself' });
    }

    try {
        // Check if conversation already exists
        let conversation = await Conversation.findOne({
            isGroupChat: false,
            participants: { $all: [userId, otherUserId], $size: 2 }
        }).populate('participants', 'username');

        // If not exists, create a new conversation
        if (!conversation) {
            conversation = await Conversation.create({
                participants: [userId, otherUserId],
                isGroupChat: false,
            });
            conversation = await conversation.populate('participants', 'username');
        }

        res.json(conversation);
    } catch (error) {
        console.error('Start chat error:', error);
        res.status(500).json({ error: 'Failed to start chat' });
    }
};
