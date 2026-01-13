// backend/controllers/userController.js
const User = require('../models/User');

exports.searchUsers = async (req, res) => {
    const query = req.query.q;
    if (!query || query.length < 3) return res.json([]);

    try {
        // Search by username or email (case-insensitive)
        const users = await User.find({
            $or: [
                { username: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).limit(10).select('_id username email'); // Limit to 10 results

        res.json(users);
    } catch (error) {
        console.error('User search error:', error);
        res.status(500).json({ error: 'Failed to search users' });
    }
};

exports.getAllUsers = async (req, res) => {
  try {
    const loggedInUserId = req.user.id; // from auth middleware

    const users = await User.find({
      _id: { $ne: loggedInUserId }
    }).select('_id username email');

    res.status(200).json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};
