const express = require('express');
const router = express.Router();

// Mock Login Route - Bypass Database Check
router.post('/login', async (req, res) => {
  try {
    const { email } = req.body;
    console.log(`[Mock Login] User attempting login: ${email}`);
    
    // நேரடியாக வெற்றிகரமான டோக்கன் மற்றும் பயனர் விவரங்களை அனுப்புகிறது
    return res.json({
      token: 'mock_jwt_token_for_hackathon_demo_mode',
      user: {
        id: 'mock_user_123',
        name: 'Yamini Venkatachalam',
        email: email,
        role: 'student'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// Mock Register Route
router.post('/register', async (req, res) => {
  return res.json({ message: 'User registered successfully (Mock Mode)' });
});

module.exports = router;
