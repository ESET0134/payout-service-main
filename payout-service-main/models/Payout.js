const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const payoutSchema = new Schema({
    payoutId: { type: String, required: true, unique: true }, // Razorpay payout ID
    amount: { type: Number, required: true }, // in paise
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['scheduled', 'processing', 'processed', 'failed', 'cancelled'], required: true },
    purpose: { type: String }, // e.g., "refund", "commission", "withdrawal"
    mode: { type: String }, // IMPS, UPI, NEFT, etc.
    fund_account_id: { type: String },
    notes: { type: Schema.Types.Mixed },
    userPhone: { type: String, required: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'ChargingSession', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Payout', payoutSchema);
