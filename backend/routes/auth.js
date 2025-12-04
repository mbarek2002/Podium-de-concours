import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = express.Router();

// GET /auth/check - Check if admin accounts exist (public endpoint)
router.get('/check', async (req, res) => {
  try {
    const adminCount = await User.countDocuments();
    res.json({ 
      hasAdmins: adminCount > 0,
      adminCount,
      requiresKey: adminCount > 0
    });
  } catch (error) {
    console.error('Check error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /auth/register - Create admin account
// Allows registration if no admins exist, or with registration key
router.post('/register', async (req, res) => {
  try {
    const { username, password, registrationKey } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Check if any admins exist
    const adminCount = await User.countDocuments();
    
    // If admins exist, require registration key (optional security)
    if (adminCount > 0) {
      const requiredKey = process.env.REGISTRATION_KEY || 'admin-register-2025';
      if (!registrationKey || registrationKey !== requiredKey) {
        return res.status(403).json({ 
          error: 'Registration key required. Use the key from your environment variables or contact an administrator.' 
        });
      }
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Hash password and create user
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      passwordHash,
      role: 'admin'
    });

    await user.save();

    res.status(201).json({ 
      message: 'Admin account created successfully',
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'Username already exists' });
    } else {
      res.status(500).json({ error: 'Server error during registration' });
    }
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

export default router;

