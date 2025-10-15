// backend/middleware/socketAuth.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

const socketAuthHandler = (socket, next) => {
    // 1. Extract token from handshake query [1]
    const { token = null } = socket.handshake.query || {};

    if (!token) {
        // Reject connection if no token is provided
        return next(new Error('Authentication failed: No token provided'));
    }

    try {
        // 2. Verify the JWT
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Attach authenticated user details to the socket object [1]
        socket.user = { id: decoded.id, username: decoded.username };
        
        // 4. Proceed with connection
        next();
    } catch (error) {
        // Reject connection if token is invalid or expired
        console.error('Socket authentication error:', error.message);
        next(new Error('Authentication failed: Invalid token'));
    }
};

module.exports = { socketAuthHandler };
