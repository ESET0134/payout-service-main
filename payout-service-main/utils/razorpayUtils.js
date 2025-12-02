const crypto = require('crypto');

exports.validateSignature = (orderId, paymentId, razorpaySignature, secret) => {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(`${orderId}|${paymentId}`);
    const generatedSignature = hmac.digest('hex');
    return generatedSignature === razorpaySignature;
};
