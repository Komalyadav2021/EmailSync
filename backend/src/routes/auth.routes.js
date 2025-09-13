const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Validation rules
const registerValidation = [
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least one lowercase, one uppercase, and one number'),
  body('firstName').optional().isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters').trim(),
  body('lastName').optional().isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters').trim()
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('New password must contain at least one lowercase, one uppercase, and one number')
];

const resetPasswordValidation = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('newPassword')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('New password must contain at least one lowercase, one uppercase, and one number')
];

const updateProfileValidation = [
  body('firstName').optional().isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters').trim(),
  body('lastName').optional().isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters').trim(),
  body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
  body('preferences').optional().isObject().withMessage('Preferences must be an object')
];

// Public routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/refresh-token', authController.refreshToken);
// router.post('/request-password-reset', authController.requestPasswordReset);
// router.post('/reset-password', resetPasswordValidation, authController.resetPassword);
// router.get('/verify-email/:token', authController.verifyEmail);

// Protected routes
router.use(authMiddleware.authenticate);

router.post('/logout', authController.logout);
router.get('/profile', authController.getProfile);
// router.put('/profile', updateProfileValidation, authController.updateProfile);
// router.put('/change-password', changePasswordValidation, authController.changePassword);

// Admin routes
// router.get('/stats', authMiddleware.requireRole('admin'), authController.getUserStats);

module.exports = router;
