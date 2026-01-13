const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member',
    required: true
  },
  loanDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  returnDate: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'returned', 'overdue'],
    default: 'active'
  },
  fine: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Calculate fine before saving
loanSchema.pre('save', function(next) {
  if (this.returnDate && this.status === 'active') {
    const daysOverdue = Math.max(0, Math.floor((this.returnDate - this.dueDate) / (1000 * 60 * 60 * 24)));
    this.fine = daysOverdue > 0 ? daysOverdue * 1 : 0; // $1 per day
    this.status = 'returned';
  } else if (!this.returnDate && this.dueDate < new Date() && this.status === 'active') {
    this.status = 'overdue';
  }
  next();
});

module.exports = mongoose.model('Loan', loanSchema);

