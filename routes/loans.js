const express = require('express');
const router = express.Router();
const Loan = require('../models/Loan');
const Book = require('../models/Book');
const Member = require('../models/Member');

// Get all loans
router.get('/', async (req, res) => {
  try {
    const loans = await Loan.find()
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ createdAt: -1 });
    
    // Update overdue status in real-time
    const now = new Date();
    for (let loan of loans) {
      if (loan.status === 'active' && loan.dueDate < now && !loan.returnDate) {
        loan.status = 'overdue';
        await loan.save();
      }
    }
    
    // Re-fetch to get updated status
    const updatedLoans = await Loan.find()
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(updatedLoans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single loan
router.get('/:id', async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('book')
      .populate('member');
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new loan
router.post('/', async (req, res) => {
  try {
    const { bookId, memberId, dueDate } = req.body;

    // Check if book exists and has available copies
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'No available copies of this book' });
    }

    // Check if member exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (!member.isActive) {
      return res.status(400).json({ message: 'Member is not active' });
    }

    // Create loan
    const loan = new Loan({
      book: bookId,
      member: memberId,
      dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // Default 14 days
    });

    // Decrease available copies
    book.availableCopies -= 1;
    await book.save();

    const newLoan = await loan.save();
    const populatedLoan = await Loan.findById(newLoan._id)
      .populate('book', 'title author isbn')
      .populate('member', 'name email');

    res.status(201).json(populatedLoan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Return a book
router.put('/:id/return', async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }
    if (loan.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    loan.returnDate = new Date();
    loan.status = 'returned';

    // Calculate fine
    const daysOverdue = Math.max(0, Math.floor((loan.returnDate - loan.dueDate) / (1000 * 60 * 60 * 24)));
    loan.fine = daysOverdue > 0 ? daysOverdue * 1 : 0; // $1 per day

    // Increase available copies
    const book = await Book.findById(loan.book);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    await loan.save();
    const populatedLoan = await Loan.findById(loan._id)
      .populate('book', 'title author isbn')
      .populate('member', 'name email');

    res.json(populatedLoan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get loans by member
router.get('/member/:memberId', async (req, res) => {
  try {
    const loans = await Loan.find({ member: req.params.memberId })
      .populate('book', 'title author isbn')
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get active loans
router.get('/status/active', async (req, res) => {
  try {
    const loans = await Loan.find({ status: 'active' })
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ dueDate: 1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get overdue loans
router.get('/status/overdue', async (req, res) => {
  try {
    const loans = await Loan.find({ status: 'overdue' })
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ dueDate: 1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

