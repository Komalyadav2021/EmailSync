const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/user.model');
const logger = require('../utils/logger');

class AuthController {
  /**
   * Register
   */
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { email, password, firstName, lastName } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      const user = new User({email, password, firstName, lastName });
      await user.save();

      logger.info(`New user registered: ${user.email}`);

      res.status(201).json({
        success: true,
        message: 'User registered successfully. Please login.',
        data: {
          user: {
            id: user._id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isEmailVerified: user.isEmailVerified,
            subscription: user.subscription,
            preferences: user.preferences
          }
        }
      });
    } catch (error) {
      logger.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Login
   */
  // async login(req, res) {
  //   try {
  //     const errors = validationResult(req);
  //     if (!errors.isEmpty()) {
  //       return res.status(400).json({
  //         success: false,
  //         message: 'Validation failed',
  //         errors: errors.array()
  //       });
  //     }

  //     const { email, password } = req.body;
  //     const user = await User.findOne({ email }).select('+password');

  //     if (!user || !(await user.comparePassword(password))) {
  //       return res.status(401).json({
  //         success: false,
  //         message: 'Invalid credentials'
  //       });
  //     }

  //     if (user.isLocked) {
  //       return res.status(423).json({ success: false, message: 'Account locked' });
  //     }

  //     if (!user.isActive) {
  //       return res.status(403).json({ success: false, message: 'Account inactive' });
  //     }

  //     await user.resetLoginAttempts();
  //     await user.updateLastLogin();

  //     const token = AuthController.generateToken(user._id);
  //     const refreshToken = AuthController.generateRefreshToken(user._id);

  //     logger.info(`User logged in: ${user.email}`);

  //     res.json({
  //       success: true,
  //       message: 'Login successful',
  //       data: {
  //         user: {
  //           id: user._id,
  //           username: user.username,
  //           email: user.email,
  //           firstName: user.firstName,
  //           lastName: user.lastName,
  //           isEmailVerified: user.isEmailVerified,
  //           subscription: user.subscription,
  //           preferences: user.preferences,
  //           lastLogin: user.lastLogin
  //         },
  //         token,
  //         refreshToken
  //       }
  //     });
  //   } catch (error) {
  //     logger.error('Login error:', error);
  //     res.status(500).json({
  //       success: false,
  //       message: 'Internal server error'
  //     });
  //   }
  // }

  async login(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (user.isLocked) {
      return res.status(423).json({ success: false, message: 'Account locked' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account inactive' });
    }

    await user.resetLoginAttempts();
    await user.updateLastLogin();

    const token = AuthController.generateToken(user._id);
    const refreshToken = AuthController.generateRefreshToken(user._id);

    logger.info(`User logged in: ${user.email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isEmailVerified: user.isEmailVerified,
          subscription: user.subscription,
          preferences: user.preferences,
          lastLogin: user.lastLogin
        },
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error("🔥 Login error details:", error); // Full error in console
    logger.error("Login error:", error);

    // Show real error only in development mode
    if (process.env.NODE_ENV === "development") {
      return res.status(500).json({
        success: false,
        message: error.message,
        stack: error.stack
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}


  /**
   * Refresh token
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({ success: false, message: 'Refresh token required' });
      }

      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) {
        return res.status(401).json({ success: false, message: 'Invalid refresh token' });
      }

      const newToken = AuthController.generateToken(user._id);
      const newRefreshToken = AuthController.generateRefreshToken(user._id);

      res.json({
        success: true,
        message: 'Token refreshed',
        data: { token: newToken, refreshToken: newRefreshToken }
      });
    } catch (error) {
      logger.error('Refresh token error:', error);
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }
  }

  /**
   * Logout
   */
  async logout(req, res) {
    try {
      logger.info(`User logged out: ${req.user.email}`);
      res.json({ success: true, message: 'Logout successful' });
    } catch (error) {
      logger.error('Logout error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  /**
   * Get profile
   */
  async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  /**
   * Generate JWT token
   */
  static generateToken(id) {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    });
  }

  /**
   * Generate refresh token
   */
  static generateRefreshToken(id) {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
    });
  }
}

module.exports = new AuthController();
