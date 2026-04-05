const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// All users routes require admin role
router.use(authenticate, requireRole('admin'));

// GET /users – list all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    console.error('[Users] List error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
});

// POST /users – create a new user
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const validRoles = ['admin', 'operator', 'viewer'];
    const assignedRole = validRoles.includes(role) ? role : 'viewer';

    const user = await User.create({ name, email, password, role: assignedRole });

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user
    });
  } catch (error) {
    console.error('[Users] Create error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to create user.' });
  }
});

// PATCH /users/:id – update role or isActive
router.patch('/:id', async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const { id } = req.params;

    // Prevent admin from demoting themselves
    if (String(req.user._id) === String(id) && role && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'You cannot change your own role.' });
    }

    const validRoles = ['admin', 'operator', 'viewer'];
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (role && validRoles.includes(role)) user.role = role;
    if (typeof isActive === 'boolean') user.isActive = isActive;

    await user.save();

    res.json({ success: true, message: 'User updated successfully.', user });
  } catch (error) {
    console.error('[Users] Update error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
});

// DELETE /users/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (String(req.user._id) === String(id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    console.error('[Users] Delete error:', error.message);
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
});

module.exports = router;
