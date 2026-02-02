import React, { useState, useEffect } from 'react';
import api from '../services/api';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    bookId: '',
    memberId: '',
    dueDate: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transactionsRes, booksRes, membersRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/books'),
        api.get('/members')
      ]);
      setTransactions(transactionsRes.data);
      setBooks(booksRes.data.filter(book => book.availableCopies > 0));
      setMembers(membersRes.data.filter(member => member.isActive));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage({ type: 'error', text: 'Failed to fetch data' });
      setLoading(false);
    }
  };

  const handleBorrow = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/borrow', formData);
      setMessage({ type: 'success', text: 'Book borrowed successfully!' });
      fetchData();
      resetForm();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Operation failed' });
    }
  };

  const handleReturn = async (id) => {
    if (window.confirm('Confirm book return?')) {
      try {
        await api.put(`/transactions/${id}/return`);
        setMessage({ type: 'success', text: 'Book returned successfully!' });
        fetchData();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } catch (error) {
        setMessage({ type: 'error', text: 'Failed to return book' });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      bookId: '',
      memberId: '',
      dueDate: ''
    });
    setShowForm(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDefaultDueDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return date.toISOString().split('T')[0];
  };

  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  return (
    <div>
      <h1 className="page-title">Transactions</h1>

      {message.text && (
        <div className={message.type}>{message.text}</div>
      )}

      <button 
        className="btn btn-primary"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Cancel' : 'Borrow Book'}
      </button>

      {showForm && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>Borrow Book</h2>
          <form onSubmit={handleBorrow}>
            <div className="form-group">
              <label>Select Book *</label>
              <select
                value={formData.bookId}
                onChange={(e) => setFormData({...formData, bookId: e.target.value})}
                required
              >
                <option value="">Choose a book...</option>
                {books.map((book) => (
                  <option key={book._id} value={book._id}>
                    {book.title} by {book.author} (Available: {book.availableCopies})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Select Member *</label>
              <select
                value={formData.memberId}
                onChange={(e) => setFormData({...formData, memberId: e.target.value})}
                required
              >
                <option value="">Choose a member...</option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Due Date *</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
                defaultValue={getDefaultDueDate()}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-success">
                Borrow Book
              </button>
              <button type="button" className="btn btn-danger" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: '2rem' }}>
        <h2>Transaction History</h2>
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Member</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
              <th>Fine</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction._id}>
                <td>{transaction.book?.title || 'N/A'}</td>
                <td>{transaction.member?.name || 'N/A'}</td>
                <td>{formatDate(transaction.borrowDate)}</td>
                <td>{formatDate(transaction.dueDate)}</td>
                <td>{transaction.returnDate ? formatDate(transaction.returnDate) : '-'}</td>
                <td>
                  <span style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    backgroundColor: 
                      transaction.status === 'Returned' ? '#c6f6d5' :
                      transaction.status === 'Overdue' ? '#fed7d7' : '#bee3f8',
                    color:
                      transaction.status === 'Returned' ? '#22543d' :
                      transaction.status === 'Overdue' ? '#c53030' : '#2c5282'
                  }}>
                    {transaction.status}
                  </span>
                </td>
                <td>${transaction.fine || 0}</td>
                <td>
                  {transaction.status === 'Borrowed' && (
                    <button 
                      className="btn btn-success btn-small"
                      onClick={() => handleReturn(transaction._id)}
                    >
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Transactions;
