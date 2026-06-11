// models/Order.js - Order schema definition
const mongoose = require('mongoose');

// Sub-schema for parsed items
const parsedItemSchema = new mongoose.Schema({
    item: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
        maxlength: [100, 'Item name cannot exceed 100 characters']
    },
    qty: {
        type: String,
        required: [true, 'Quantity is required'],
        trim: true
    }
}, { _id: false }); // No separate _id for sub-documents

const orderSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Customer ID is required'],
        index: true
    },
    merchantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Merchant ID is required'],
        index: true
    },
    imageUrl: {
        type: String,
        required: [true, 'Image URL is required'],
        trim: true,
        validate: {
            validator: function(url) {
                // Basic URL validation
                return /^(https?:\/\/).+\.(jpg|jpeg|png|webp|heic|heif)$/i.test(url);
            },
            message: 'Please provide a valid image URL (JPG, PNG, WEBP, HEIC)'
        }
    },
    parsedItems: {
        type: [parsedItemSchema],
        default: [],
        validate: {
            validator: function(items) {
                return items.length > 0; // At least one item required
            },
            message: 'Order must have at least one item'
        }
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'packed', 'dispatched', 'delivered'],
            message: 'Status must be: pending, packed, dispatched, or delivered'
        },
        default: 'pending',
        index: true
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Compound index for common queries
orderSchema.index({ customerId: 1, createdAt: -1 }); // Get customer's orders by date
orderSchema.index({ merchantId: 1, status: 1 });      // Get merchant's orders by status
orderSchema.index({ status: 1, createdAt: 1 });       // Process orders by status

// Virtual for formatted date
orderSchema.virtual('formattedDate').get(function() {
    return this.createdAt ? this.createdAt.toLocaleDateString('en-IN') : null;
});

// Virtual for time ago
orderSchema.virtual('timeAgo').get(function() {
    const minutes = Math.floor((new Date() - this.createdAt) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)} hours ago`;
    return `${Math.floor(minutes / 1440)} days ago`;
});

// Pre-save middleware to validate items
orderSchema.pre('save', function(next) {
    if (this.parsedItems && this.parsedItems.length === 0) {
        next(new Error('Order must contain at least one item'));
    }
    next();
});

// Method to update status safely
orderSchema.methods.updateStatus = async function(newStatus) {
    const validTransitions = {
        'pending': ['packed', 'dispatched', 'delivered'],
        'packed': ['dispatched', 'delivered'],
        'dispatched': ['delivered'],
        'delivered': []
    };
    
    if (validTransitions[this.status] && validTransitions[this.status].includes(newStatus)) {
        this.status = newStatus;
        return await this.save();
    } else {
        throw new Error(`Invalid status transition from ${this.status} to ${newStatus}`);
    }
};

// Ensure virtuals are included in JSON output
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
