// models/User.js - User schema definition
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        trim: true,
        match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true,
        maxlength: [200, 'Address cannot exceed 200 characters']
    },
    role: {
        type: String,
        enum: {
            values: ['customer', 'merchant'],
            message: 'Role must be either customer or merchant'
        },
        required: [true, 'Role is required'],
        default: 'customer'
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for faster queries
userSchema.index({ phone: 1 }); // Index on phone number
userSchema.index({ role: 1 });   // Index on role

// Virtual for getting user's orders (not stored in DB, just for reference)
userSchema.virtual('orders', {
    ref: 'Order',
    localField: '_id',
    foreignField: 'customerId',
    justOne: false
});

// Ensure virtuals are included in JSON output
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Pre-save middleware to clean phone number
userSchema.pre('save', function(next) {
    // Remove any non-digit characters from phone
    if (this.phone) {
        this.phone = this.phone.replace(/\D/g, '');
    }
    next();
});

const User = mongoose.model('User', userSchema);

module.exports = User;
