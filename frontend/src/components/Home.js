import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LoadingSpinner from './LoadingSpinner';

function Home() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    totalMembers: 0,
    activeTransactions: 0,
    overdueBooks: 0,
    totalFines: 0,
    categoryStats: []
  });
  const [loading, setLoading] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [booksRes, membersRes, transactionsRes] = await Promise.all([
        api.get('/books'),
        api.get('/members'),
        api.get('/transactions')
      ]);

      const books = booksRes.data;
      const members = membersRes.data;
      const transactions = transactionsRes.data;

      const availableBooks = books.reduce((sum, book) => sum + book.availableCopies, 0);
      const activeTransactions = transactions.filter(t => t.status === 'Borrowed').length;
      const overdueBooks = transactions.filter(t => t.status === 'Overdue').length;
      const totalFines = transactions.reduce((sum, t) => sum + (t.fine || 0), 0);

      // Category statistics
      const categoryMap = {};
      books.forEach(book => {
        categoryMap[book.category] = (categoryMap[book.category] || 0) + 1;
      });
      const categoryStats = Object.entries(categoryMap).map(([category, count]) => ({
        category,
        count
      }));

      setStats({
        totalBooks: books.length,
        availableBooks: availableBooks,
        totalMembers: members.length,
        activeTransactions: activeTransactions,
        overdueBooks: overdueBooks,
        totalFines: totalFines,
        categoryStats: categoryStats
      });

      setRecentTransactions(transactions.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      <h1 className="page-title">📊 Library Dashboard</h1>
      
      <div className="stats-container">
        <div className="stat-card">
          <h3>{stats.totalBooks}</h3>
          <p>Total Books</p>
        </div>
        
        <div className="stat-card">
          <h3>{stats.availableBooks}</h3>
          <p>Available Copies</p>
        </div>
        
        <div className="stat-card">
          <h3>{stats.totalMembers}</h3>
          <p>Total Members</p>
        </div>
        
        <div className="stat-card">
          <h3>{stats.activeTransactions}</h3>
          <p>Active Loans</p>
        </div>

        <div className="stat-card">
          <h3 style={{ color: stats.overdueBooks > 0 ? '#ef4444' : '#10b981' }}>
            {stats.overdueBooks}
          </h3>
          <p>Overdue Books</p>
        </div>

        <div className="stat-card">
          <h3>${stats.totalFines.toFixed(2)}</h3>
          <p>Total Fines</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', color: '#1a1a2e', fontSize: '1.1rem' }}>📚 Books by Category</h2>
          {stats.categoryStats.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '1rem' }}>No books available</p>
          ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.categoryStats.map((cat, index) => {
              const maxCount = Math.max(...stats.categoryStats.map(c => c.count));
              const percentage = (cat.count / maxCount) * 100;
              return (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ minWidth: '100px', fontWeight: '500', color: '#374151', fontSize: '0.9rem' }}>
                    {cat.category}
                  </div>
                  <div style={{ flex: 1, background: '#e5e7eb', borderRadius: '4px', height: '24px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{
                      width: `${percentage}%`,
                      height: '100%',
                      background: '#4f46e5',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      paddingLeft: '8px',
                      color: 'white',
                      fontWeight: '600',
                      fontSize: '0.8rem'
                    }}>
                      {cat.count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '1.25rem', color: '#1a1a2e', fontSize: '1.1rem' }}>🔄 Recent Transactions</h2>
          {recentTransactions.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '1rem' }}>No recent transactions</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentTransactions.map((trans, index) => (
                <div key={index} style={{
                  padding: '0.75rem 1rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  borderLeft: `3px solid ${
                    trans.status === 'Returned' ? '#10b981' :
                    trans.status === 'Overdue' ? '#ef4444' : '#4f46e5'
                  }`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <strong style={{ color: '#1f2937', fontSize: '0.9rem' }}>{trans.book?.title || 'N/A'}</strong>
                    <span className={`badge ${
                      trans.status === 'Returned' ? 'badge-success' :
                      trans.status === 'Overdue' ? 'badge-danger' : 'badge-info'
                    }`}>
                      {trans.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    {trans.member?.name || 'N/A'} • {formatDate(trans.borrowDate)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem', color: '#1a1a2e', fontSize: '1.1rem' }}>Welcome to Library Management System</h2>
        <p style={{ lineHeight: '1.6', color: '#6b7280', fontSize: '0.95rem' }}>
          Manage your library efficiently with powerful features for books, members, and transactions.
        </p>
        <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📚</div>
            <h3 style={{ marginBottom: '0.25rem', color: '#1a1a2e', fontSize: '0.95rem', fontWeight: '600' }}>Book Management</h3>
            <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Add, edit, and manage your book collection</p>
          </div>
          <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>👥</div>
            <h3 style={{ marginBottom: '0.25rem', color: '#1a1a2e', fontSize: '0.95rem', fontWeight: '600' }}>Member Management</h3>
            <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Track library members and memberships</p>
          </div>
          <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔄</div>
            <h3 style={{ marginBottom: '0.25rem', color: '#1a1a2e', fontSize: '0.95rem', fontWeight: '600' }}>Transaction Tracking</h3>
            <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Monitor borrowing and returns</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
