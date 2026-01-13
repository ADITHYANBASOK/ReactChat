// backend/server.js
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const socketio = require('socket.io');
require('dotenv').config();

// --- Configuration ---
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// --- Express App Setup ---
const app = express();
app.use(cors({
    origin: 'http://localhost:5173', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
}));
app.use(express.json());

// --- Database Connection ---
mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
   .then(() => console.log('✅ MongoDB connection successful.'))
   .catch(err => console.error('❌ MongoDB connection error:', err));

// --- HTTP Server and Socket.IO Integration ---
const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: 'http://localhost:5173', // ✅ Match your frontend
        methods: ['GET', 'POST'],
    },
});

// --- Import Middleware and Routes ---
const { socketAuthHandler } = require('./middleware/socketAuth');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const userRoutes = require('./routes/userRoutes');
const { registerSocketHandlers } = require('./socketHandler');

// --- Apply Middleware and Routes ---
io.use(socketAuthHandler); // Secure sockets with JWT
app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/users', userRoutes);

// --- Socket.IO Connection Handler ---
io.on('connection', (socket) => {
    console.log(`✅ Authenticated client connected: ${socket.user.username}`);
    registerSocketHandlers(socket, io);
});

// --- Start Server ---
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
