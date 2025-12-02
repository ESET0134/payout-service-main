const express = require('express');
const router = express.Router();
const payoutController = require('../controllers/payoutController');

// Payout routes
router.post('/create-payment', payoutController.createPayment); // For charging
router.post('/verify-payment', payoutController.verifyPayment); // Webhook/Frontend call
router.post('/create-payout', payoutController.createPayout);   // Admin/backend trigger
router.get('/user/:phone', payoutController.getUserPayouts);    // Get user payouts
router.post('/webhook', payoutController.handleWebhook); 

module.exports = router;
//shivansh
