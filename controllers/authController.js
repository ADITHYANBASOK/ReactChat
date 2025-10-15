// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Assume User model is defined above

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey'; // Use secure env variable [5]

// Helper function for JWT generation
const generateToken = (id, username) => {
    return jwt.sign({ id, username }, JWT_SECRET, { expiresIn: '1h' }); // Short-lived token [5]
};

exports.registerUser = async (req, res) => {
    const { username, email, password } = req.body;
    try {
        if (await User.findOne({ email })) {
            return res.status(400).json({ error: 'User already exists' });
        }
        const user = await User.create({ username, email, password });
        
        // Password hashing happens via the pre-save hook in the User model [7]

        res.status(201).json({ 
            _id: user._id,
            username: user.username,
            token: generateToken(user._id, user.username),
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password); // Using the helper method

        if (isMatch) {
            return res.json({ token: generateToken(user._id, user.username) }); // Return token [5]
        } else {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Middleware to protect routes (checks token in Authorization header)
exports.protect = (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET); // Validation logic [5]
            // Attach user data to the request object
            req.user = { id: decoded.id, username: decoded.username };
            next();
        } catch (error) {
            res.status(401).json({ error: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ error: 'Not authorized, no token' });
    }
};