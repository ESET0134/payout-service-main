const razorpay = require('../config/razorpayConfig');
const Payment = require('../models/PaymentModel');
const Payout = require('../models/Payout');

const crypto = require('crypto');

// === Create Order/Payment (frontend calls this) ===
exports.createPayment = async (req, res) => {
    try {
        const { amount, currency = 'INR', sessionId, userPhone } = req.body;

        const options = {
            amount,
            currency,
            receipt: `receipt_${Date.now()}`,
            payment_capture: 1
        };

        const order = await razorpay.orders.create(options);

        res.status(200).json({ status: true, order });
    } catch (error) {
        console.error('Error in createPayment:', error);
        res.status(500).json({ status: false, message: 'Payment creation failed' });
    }
};

// === Payment Verification ===
exports.verifyPayment = async (req, res) => {
    try {
        const paymentData = req.body; // Entire Razorpay payment response
        const { sessionId, userPhone } = req.body;

        const saved = await Payment.create({ ...paymentData, sessionId, contact: userPhone });
        res.status(200).json({ status: true, saved });
    } catch (err) {
        console.error('Error saving payment:', err);
        res.status(500).json({ status: false, message: 'Failed to save payment' });
    }
};

// === Create Payout ===
exports.createPayout = async (req, res) => {
    try {
        const { fund_account_id, amount, userPhone, sessionId, purpose } = req.body;

        const payout = await razorpay.payouts.create({
            account_number: process.env.RAZORPAY_ACCOUNT_ID,
            fund_account_id,
            amount,
            currency: 'INR',
            mode: 'IMPS',
            purpose,
            queue_if_low_balance: true,
            reference_id: `payout_${Date.now()}`,
            narration: purpose,
            notes: {
                sessionId,
                userPhone
            }
        });

        const savedPayout = await Payout.create({
            payoutId: payout.id,
            amount: payout.amount,
            currency: payout.currency,
            status: payout.status,
            purpose: payout.purpose,
            mode: payout.mode,
            fund_account_id,
            userPhone,
            sessionId,
            notes: payout.notes
        });

        res.status(200).json({ status: true, savedPayout });
    } catch (err) {
        console.error('Payout error:', err);
        res.status(500).json({ status: false, message: 'Payout failed' });
    }
};


exports.handleWebhook = async (req, res) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const signature = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);

    const expectedSignature = crypto.createHmac('sha256', secret)
        .update(body)
        .digest('hex');

    if (signature !== expectedSignature) {
        console.warn('⚠️  Webhook signature mismatch');
        return res.status(400).json({ status: false, message: 'Invalid signature' });
    }

    const event = req.body.event;

    try {
        if (event === 'payment.captured') {
            const payload = req.body.payload.payment.entity;

            // Optional: add sessionId / userPhone if you store metadata via Notes or receipt
            await Payment.create(payload);
            console.log('✅ Payment captured and saved');
        }

        if (event === 'payment.failed') {
            const payload = req.body.payload.payment.entity;
            console.log('❌ Payment failed:', payload.id);
            // Optionally store failed payments too
        }

        res.status(200).json({ status: true, message: 'Webhook received' });
    } catch (err) {
        console.error('Webhook error:', err);
        res.status(500).json({ status: false, message: 'Server error in webhook' });
    }
};



// === Get Payouts by User ===
exports.getUserPayouts = async (req, res) => {
    try {
        const { phone } = req.params;
        const payouts = await Payout.find({ userPhone: phone }).sort({ createdAt: -1 });
        res.status(200).json({ status: true, payouts });
    } catch (err) {
        res.status(500).json({ status: false, message: 'Failed to fetch payouts' });
    }
};
