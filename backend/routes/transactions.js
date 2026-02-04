const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const Member = require('../models/Member');
const { Op } = require('sequelize');

// Get all transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { model: Book },
        { model: Member }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single transaction
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id, {
      include: [
        { model: Book },
        { model: Member }
      ]
    });
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Borrow a book
router.post('/borrow', async (req, res) => {
  try {
    const { bookId, memberId, dueDate } = req.body;

    // Check if book exists and is available
    const book = await Book.findByPk(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    // Check if member exists
    const member = await Member.findByPk(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (!member.isActive) {
      return res.status(400).json({ message: 'Member is not active' });
    }

    // Create transaction
    const transaction = await Transaction.create({
      bookId: bookId,
      memberId: memberId,
      dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // Default 14 days
    });

    // Update book available copies
    book.availableCopies -= 1;
    await book.save();

    const populatedTransaction = await Transaction.findByPk(transaction.id, {
      include: [
        { model: Book },
        { model: Member }
      ]
    });

    res.status(201).json(populatedTransaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Return a book
router.put('/:id/return', async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.status === 'Returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Update transaction
    transaction.returnDate = new Date();
    transaction.status = 'Returned';

    // Calculate fine if overdue
    if (transaction.returnDate > transaction.dueDate) {
      const daysLate = Math.ceil((transaction.returnDate - transaction.dueDate) / (1000 * 60 * 60 * 24));
      transaction.fine = daysLate * 2; // $2 per day fine
    }

    // Update book available copies
    const book = await Book.findByPk(transaction.bookId);
    book.availableCopies += 1;
    await book.save();

    await transaction.save();
    const populatedTransaction = await Transaction.findByPk(transaction.id, {
      include: [
        { model: Book },
        { model: Member }
      ]
    });

    res.json(populatedTransaction);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get member's transactions
router.get('/member/:memberId', async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { memberId: req.params.memberId },
      include: [
        { model: Book },
        { model: Member }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
