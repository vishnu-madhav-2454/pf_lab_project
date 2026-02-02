import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import Toast from './Toast';
import SearchBar from './SearchBar';
import Pagination from './Pagination';
import Modal from './Modal';

function Books() {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'Fiction',
    publisher: '',
    publishedYear: new Date().getFullYear(),
    copies: 1,
    description: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    filterBooks();
  }, [books, searchTerm, categoryFilter]);

  const filterBooks = () => {
    let filtered = books;

    if (searchTerm) {
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.isbn.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter(book => book.category === categoryFilter);
    }

    setFilteredBooks(filtered);
    setCurrentPage(1);
  };

  const fetchBooks = async () => {
    try {
      const response = await api.get('/books');
      setBooks(response.data);
      setFilteredBooks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching books:', error);
      setToast({ type: 'error', message: 'Failed to fetch books' });
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingBook) {
        await api.put(`/books/${editingBook._id}`, formData);
        setToast({ type: 'success', message: 'Book updated successfully!' });
      } else {
        await api.post('/books', formData);
        setToast({ type: 'success', message: 'Book added successfully!' });
      }
      fetchBooks();
      resetForm();
    } catch (error) {
      setToast({ type: 'error', message: error.response?.data?.message || 'Operation failed' });
      setLoading(false);
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || new Date().getFullYear(),
      copies: book.copies,
      description: book.description || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/books/${id}`);
      setToast({ type: 'success', message: 'Book deleted successfully!' });
      fetchBooks();
      setShowModal(false);
    } catch (error) {
      setToast({ type: 'error', message: 'Failed to delete book' });
    }
  };

  const confirmDelete = (book) => {
    setBookToDelete(book);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      isbn: '',
      category: 'Fiction',
      publisher: '',
      publishedYear: new Date().getFullYear(),
      copies: 1,
      description: ''
    });
    setEditingBook(null);
    setShowForm(false);
  };

  const exportToCSV = () => {
    const headers = ['Title', 'Author', 'ISBN', 'Category', 'Publisher', 'Year', 'Copies', 'Available'];
    const data = filteredBooks.map(book => [
      book.title,
      book.author,
      book.isbn,
      book.category,
      book.publisher || '',
      book.publishedYear || '',
      book.copies,
      book.availableCopies
    ]);

    let csv = headers.join(',') + '\n';
    data.forEach(row => {
      csv += row.map(field => `"${field}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `books_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    setToast({ type: 'success', message: 'Books exported successfully!' });
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBooks = filteredBooks.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);

  if (loading && books.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 className="page-title">📚 Books Management</h1>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="action-bar" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add New Book'}
        </button>
        <button 
          className="btn btn-success"
          onClick={exportToCSV}
          disabled={filteredBooks.length === 0}
        >
          📥 Export to CSV
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Author *</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({...formData, author: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>ISBN *</label>
              <input
                type="text"
                value={formData.isbn}
                onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
              >
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Science">Science</option>
                <option value="Technology">Technology</option>
                <option value="History">History</option>
                <option value="Biography">Biography</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Publisher</label>
              <input
                type="text"
                value={formData.publisher}
                onChange={(e) => setFormData({...formData, publisher: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>Published Year</label>
              <input
                type="number"
                value={formData.publishedYear}
                onChange={(e) => setFormData({...formData, publishedYear: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>Number of Copies *</label>
              <input
                type="number"
                min="1"
                value={formData.copies}
                onChange={(e) => setFormData({...formData, copies: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-success">
                {editingBook ? 'Update Book' : 'Add Book'}
              </button>
              <button type="button" className="btn btn-danger" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: '1', minWidth: '250px' }}>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by title, author, or ISBN..."
            />
          </div>
          <div style={{ minWidth: '200px' }}>
            <select
              className="form-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ padding: '0.85rem', borderRadius: '10px', border: '2px solid #e2e8f0', width: '100%' }}
            >
              <option value="All">All Categories</option>
              <option value="Fiction">Fiction</option>
              <option value="Non-Fiction">Non-Fiction</option>
              <option value="Science">Science</option>
              <option value="Technology">Technology</option>
              <option value="History">History</option>
              <option value="Biography">Biography</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '1rem', color: '#4a5568', fontWeight: '600' }}>
          Showing {currentBooks.length} of {filteredBooks.length} books
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Copies</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentBooks.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>No books found</div>
                    <div style={{ marginTop: '0.5rem' }}>Try adjusting your search or filters</div>
                  </td>
                </tr>
              ) : (
                currentBooks.map((book) => (
                  <tr key={book._id}>
                    <td style={{ fontWeight: '600' }}>{book.title}</td>
                    <td>{book.author}</td>
                    <td><code style={{ background: '#f7fafc', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{book.isbn}</code></td>
                    <td>
                      <span style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '0.3rem 0.8rem',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: '600'
                      }}>
                        {book.category}
                      </span>
                    </td>
                    <td>{book.copies}</td>
                    <td>
                      <span style={{ 
                        color: book.availableCopies > 0 ? '#48bb78' : '#f56565',
                        fontWeight: '700'
                      }}>
                        {book.availableCopies}
                      </span>
                    </td>
                    <td className="action-buttons">
                      <button 
                        className="btn btn-primary btn-small"
                        onClick={() => handleEdit(book)}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-small"
                        onClick={() => confirmDelete(book)}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Confirm Delete"
      >
        {bookToDelete && (
          <div>
            <p style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>
              Are you sure you want to delete <strong>"{bookToDelete.title}"</strong> by {bookToDelete.author}?
            </p>
            <p style={{ color: '#f56565', marginBottom: '1.5rem' }}>
              ⚠️ This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-primary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger"
                onClick={() => handleDelete(bookToDelete._id)}
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Books;
