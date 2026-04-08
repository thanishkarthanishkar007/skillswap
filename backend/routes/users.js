const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update profile
router.put('/profile/update', protect, async (req, res) => {
  try {
    const { name, bio, location, skillsOffered, skillsWanted, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, location, skillsOffered, skillsWanted, avatar },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET community members
router.get('/', async (req, res) => {
  try {
    const { search, skill, page = 1, limit = 12 } = req.query;
    const query = { isActive: true, role: 'user' };
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }];
    
    const users = await User.find(query)
      .select('-password -email')
      .sort('-totalExchanges')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await User.countDocuments(query);
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
