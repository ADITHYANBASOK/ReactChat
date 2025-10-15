// backend/controllers/chatController.js
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const mongoose = require('mongoose');

exports.getRecentConversations = async (req, res) => {
    const userId = mongoose.Types.ObjectId(req.user.id); // ensure ObjectId

    try {
        const pipeline = [
            // Only conversations where user is a participant
            { $match: { participants: userId } },

            // Lookup the latest message for each conversation
            {
                $lookup: {
                    from: 'messages',
                    let: { convId: '$_id' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$conversationId', '$$convId'] } } },
                        { $sort: { createdAt: -1 } },
                        { $limit: 1 },
                        { $lookup: { from: 'users', localField: 'sender', foreignField: '_id', as: 'sender' } },
                        { $unwind: '$sender' },
                        { $project: { content: 1, createdAt: 1, sender: { username: 1, _id: 1 } } }
                    ],
                    as: 'latestMessage'
                }
            },

            // Flatten the latestMessage array
            {
                $addFields: {
                    latestMessage: { $arrayElemAt: ['$latestMessage', 0] }
                }
            },

            // Sort conversations by latest message timestamp
            { $sort: { 'latestMessage.createdAt': -1 } },

            // Project only necessary fields for sidebar
            {
                $project: {
                    _id: 1,
                    name: 1,
                    participants: 1,
                    latestMessage: 1
                }
            }
        ];

        const conversations = await Conversation.aggregate(pipeline);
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
