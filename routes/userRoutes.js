// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../controllers/authController');
const { searchUsers, getAllUsers } = require('../controllers/userController');

// Search users by query (name/email)
router.get('/search', protect, searchUsers);
router.get('/allUser',protect,getAllUsers)

module.exports = router;
