// backend/models/Conversation.js
const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
    participants: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    ],
    isGroupChat: {
        type: Boolean,
        default: false,
    },
    groupName: {
        type: String,
        trim: true,
        required: function() { return this.isGroupChat; } // Only required if isGroupChat is true
    },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message', // Reference to the last message for quick lookup
    }
}, {
    timestamps: true // Crucial for sorting recent chats
});

module.exports = mongoose.model('Conversation', ConversationSchema);
