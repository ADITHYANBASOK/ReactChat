// backend/routes/authRoutes.js
const express = require('express');
const { registerUser, loginUser, protect } = require('../controllers/authController');
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
// A protected route for validating if a token is still active 
router.get('/validate', protect, (req, res) => {
    // If we reach here, the token is valid, return minimal user info
    res.json({ user: req.user }); 
});

module.exports = router;