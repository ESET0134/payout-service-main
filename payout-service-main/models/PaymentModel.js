const mongoose = require('mongoose');

// Use the same schema used in your main backend
const paymentSchema = new mongoose.Schema({}, { strict: false }); // Accepts everything

const Payment = mongoose.model('Payment', paymentSchema, 'payments'); // third arg sets collection name

module.exports = Payment;
