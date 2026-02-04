const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sequelize = require('./config/database');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import models
const Book = require('./models/Book');
const Member = require('./models/Member');
const Transaction = require('./models/Transaction');

// Database Connection
sequelize.authenticate()
  .then(() => {
    console.log('MySQL connected successfully');
    return sequelize.sync({ alter: true });
  })
  .then(() => console.log('Database tables synced'))
  .catch((err) => console.error('Database connection error:', err));

// Routes
const bookRoutes = require('./routes/books');
const memberRoutes = require('./routes/members');
const transactionRoutes = require('./routes/transactions');

app.use('/api/books', bookRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/transactions', transactionRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Library Management System API is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
