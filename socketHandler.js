// backend/socketHandler.js
const Message = require('./models/Message');
const Conversation = require('./models/Conversation');

// Global map to track active user IDs to their socket IDs (for presence/private messages)
const activeUsers = new Map(); 

const registerSocketHandlers = (socket, io) => {

    // Runs after successful JWT verification (socket.user is populated)
    const userId = socket.user.id;
    activeUsers.set(userId, socket.id); // Store active user [1]

    // 1. Handle user joining a specific chat room
    socket.on('join_chat', (conversationId) => {
        socket.join(conversationId);
        console.log(`${socket.user.username} joined room ${conversationId}`);
    });

    // 2. Handle incoming messages
    socket.on('send_message', async (data) => {
        const { conversationId, content } = data;
        
        // Security Check: Ensure the sender ID matches the authenticated socket user ID
        if (data.senderId!== userId) {
            console.warn('Unauthorized message attempt');
            return;
        }

        try {
            // A. Save the message to MongoDB
            const savedMessage = await Message.create({
                conversationId,
                sender: userId,
                content,
            });

            // B. Update the parent Conversation's lastMessage field and timestamp
            await Conversation.findByIdAndUpdate(conversationId, {
                lastMessage: savedMessage._id,
                updatedAt: new Date()
            });

            // C. Populate sender details for broadcasting
            const populatedMessage = await Message.findById(savedMessage._id)
               .populate('sender', 'username');

            // D. Broadcast the new message to all members of the conversation room
            io.to(conversationId).emit('new_message', populatedMessage);
        
        } catch (error) {
            console.error('Error saving or broadcasting message:', error);
            socket.emit('error', 'Message failed to send.');
        }
    });

    // 3. Handle user disconnection
    socket.on('disconnect', () => {
        console.log(`${socket.user.username} disconnected`);
        activeUsers.delete(userId); // Remove user from active map
    });
};

module.exports = { registerSocketHandlers, activeUsers };