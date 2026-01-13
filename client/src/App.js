import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import Login from './components/Login';

const API_URL = 'http://localhost:5001/api';

// Configure axios to include token in requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [showBookForm, setShowBookForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form data
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    genre: '',
    publishedYear: '',
    totalCopies: 1,
    description: ''
  });

  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  const [loanForm, setLoanForm] = useState({
    bookId: '',
    memberId: '',
    dueDate: ''
  });

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
        verifyToken();
      } catch (error) {
        handleLogout();
      }
    }
  }, []);

  // Verify token and fetch user data
  const verifyToken = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`);
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error) {
      handleLogout();
    }
  };

  // Handle login
  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  // Fetch data only if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
      
      // Real-time polling - refresh data every 5 seconds
      const interval = setInterval(() => {
        if (!showBookForm && !showMemberForm && !showLoanForm) {
          fetchData();
        }
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [activeTab, showBookForm, showMemberForm, showLoanForm, isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'books') {
        const res = await axios.get(`${API_URL}/books`);
        setBooks(res.data || []);
      } else if (activeTab === 'members') {
        const res = await axios.get(`${API_URL}/members`);
        setMembers(res.data || []);
      } else if (activeTab === 'loans') {
        const res = await axios.get(`${API_URL}/loans`);
        setLoans(res.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      const errorMessage = error.response 
        ? `Error: ${error.response.status} - ${error.response.statusText || error.response.data?.message || 'Server error'}`
        : error.message 
        ? `Error: ${error.message}`
        : 'Error fetching data. Please check if the server is running.';
      console.error('Full error:', error);
      // Only show alert for actual errors, not for empty responses
      if (error.response?.status !== 200) {
        alert(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert publishedYear and totalCopies to numbers
      const bookData = {
        ...bookForm,
        publishedYear: parseInt(bookForm.publishedYear, 10),
        totalCopies: parseInt(bookForm.totalCopies, 10)
      };
      
      if (editingItem) {
        await axios.put(`${API_URL}/books/${editingItem._id}`, bookData);
      } else {
        await axios.post(`${API_URL}/books`, bookData);
      }
      setShowBookForm(false);
      setEditingItem(null);
      resetBookForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving book');
    }
    setLoading(false);
  };

  const handleMemberSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await axios.put(`${API_URL}/members/${editingItem._id}`, memberForm);
      } else {
        await axios.post(`${API_URL}/members`, memberForm);
      }
      setShowMemberForm(false);
      setEditingItem(null);
      resetMemberForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving member');
    }
    setLoading(false);
  };

  const handleLoanSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/loans`, loanForm);
      setShowLoanForm(false);
      resetLoanForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating loan');
    }
    setLoading(false);
  };

  const handleReturnBook = async (loanId) => {
    if (!window.confirm('Mark this book as returned?')) return;
    setLoading(true);
    try {
      await axios.put(`${API_URL}/loans/${loanId}/return`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error returning book');
    }
    setLoading(false);
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_URL}/${type}/${id}`);
      fetchData();
    } catch (error) {
      alert('Error deleting item');
    }
    setLoading(false);
  };

  const handleEdit = (item, type) => {
    setEditingItem(item);
    if (type === 'book') {
      setBookForm({
        title: item.title,
        author: item.author,
        isbn: item.isbn,
        genre: item.genre,
        publishedYear: item.publishedYear,
        totalCopies: item.totalCopies,
        description: item.description || ''
      });
      setShowBookForm(true);
    } else if (type === 'member') {
      setMemberForm({
        name: item.name,
        email: item.email,
        phone: item.phone,
        address: item.address || ''
      });
      setShowMemberForm(true);
    }
  };

  const resetBookForm = () => {
    setBookForm({
      title: '',
      author: '',
      isbn: '',
      genre: '',
      publishedYear: '',
      totalCopies: 1,
      description: ''
    });
  };

  const resetMemberForm = () => {
    setMemberForm({
      name: '',
      email: '',
      phone: '',
      address: ''
    });
  };

  const resetLoanForm = () => {
    setLoanForm({
      bookId: '',
      memberId: '',
      dueDate: ''
    });
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchData();
      return;
    }
    setLoading(true);
    try {
      if (activeTab === 'books') {
        const res = await axios.get(`${API_URL}/books/search/${searchQuery}`);
        setBooks(res.data);
      } else if (activeTab === 'members') {
        const res = await axios.get(`${API_URL}/members/search/${searchQuery}`);
        setMembers(res.data);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
    setLoading(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <div>
              <h1>📚 Library Management System</h1>
              <p>Manage your library efficiently</p>
            </div>
            <div className="user-info">
              <div className="user-details">
                <span className="user-name">{user?.username}</span>
                <span className="user-role">{user?.role === 'admin' ? '👑 Admin' : '📖 Librarian'}</span>
              </div>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
          <div className="realtime-indicator">
            <span className="realtime-dot"></span>
            <span>Live Updates Active</span>
          </div>
        </header>

        <nav className="tabs">
          <button
            className={activeTab === 'books' ? 'active' : ''}
            onClick={() => setActiveTab('books')}
          >
            Books
          </button>
          <button
            className={activeTab === 'members' ? 'active' : ''}
            onClick={() => setActiveTab('members')}
          >
            Members
          </button>
          <button
            className={activeTab === 'loans' ? 'active' : ''}
            onClick={() => setActiveTab('loans')}
          >
            Loans
          </button>
        </nav>

        <div className="content">
          <div className="toolbar">
            <div className="search-bar">
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch}>🔍</button>
            </div>
            <button
              className="btn-primary"
              onClick={() => {
                if (activeTab === 'books') {
                  setEditingItem(null);
                  resetBookForm();
                  setShowBookForm(true);
                } else if (activeTab === 'members') {
                  setEditingItem(null);
                  resetMemberForm();
                  setShowMemberForm(true);
                } else if (activeTab === 'loans') {
                  resetLoanForm();
                  setShowLoanForm(true);
                }
              }}
            >
              + Add {activeTab === 'books' ? 'Book' : activeTab === 'members' ? 'Member' : 'Loan'}
            </button>
          </div>

          {loading && <div className="loading">Loading...</div>}

          {/* Books Tab */}
          {activeTab === 'books' && !showBookForm && (
            <div className="books-grid">
              {books.map((book) => {
                const activeLoans = book.activeLoans || [];
                const isAvailable = book.availableCopies > 0;
                return (
                  <div key={book._id} className={`book-card ${!isAvailable ? 'unavailable' : ''}`}>
                    <div className="book-card-header">
                      <h3>{book.title}</h3>
                      <span className={`availability-badge ${isAvailable ? 'available' : 'unavailable'}`}>
                        {isAvailable ? `✓ ${book.availableCopies} Available` : '✗ Unavailable'}
                      </span>
                    </div>
                    <div className="book-card-body">
                      <p className="book-author">by {book.author}</p>
                      <div className="book-details">
                        <span><strong>ISBN:</strong> {book.isbn}</span>
                        <span><strong>Genre:</strong> {book.genre}</span>
                        <span><strong>Year:</strong> {book.publishedYear}</span>
                        <span><strong>Copies:</strong> {book.availableCopies} / {book.totalCopies}</span>
                      </div>
                      
                      {activeLoans.length > 0 && (
                        <div className="borrowers-section">
                          <h4>Currently Borrowed By:</h4>
                          {activeLoans.map((loan) => {
                            const daysUntilDue = getDaysUntilDue(loan.dueDate);
                            const isOverdue = daysUntilDue < 0;
                            return (
                              <div key={loan._id} className={`borrower-info ${isOverdue ? 'overdue' : ''}`}>
                                <div className="borrower-details">
                                  <strong>{loan.member?.name || 'Unknown'}</strong>
                                  <span className="borrower-email">{loan.member?.email || ''}</span>
                                </div>
                                <div className="loan-dates">
                                  <div className="loan-date">
                                    <span className="date-label">Borrowed:</span>
                                    <span className="date-value">{formatDate(loan.loanDate)}</span>
                                  </div>
                                  <div className="loan-date">
                                    <span className="date-label">Due:</span>
                                    <span className={`date-value ${isOverdue ? 'overdue-text' : ''}`}>
                                      {formatDate(loan.dueDate)}
                                      {isOverdue && <span className="overdue-badge">OVERDUE</span>}
                                      {!isOverdue && daysUntilDue !== null && (
                                        <span className="days-remaining">({daysUntilDue} days left)</span>
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="book-card-actions">
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(book, 'book')}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete('books', book._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
              {books.length === 0 && !loading && (
                <p className="empty-state">No books found. Add your first book!</p>
              )}
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && !showMemberForm && (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member._id}>
                      <td>{member.name}</td>
                      <td>{member.email}</td>
                      <td>{member.phone}</td>
                      <td>{member.address || 'N/A'}</td>
                      <td>
                        <span className={member.isActive ? 'status-active' : 'status-inactive'}>
                          {member.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(member, 'member')}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete('members', member._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {members.length === 0 && !loading && (
                <p className="empty-state">No members found. Add your first member!</p>
              )}
            </div>
          )}

          {/* Loans Tab */}
          {activeTab === 'loans' && !showLoanForm && (
            <div className="loans-container">
              <div className="loans-stats">
                <div className="stat-card">
                  <h3>{loans.filter(l => l.status === 'active').length}</h3>
                  <p>Active Loans</p>
                </div>
                <div className="stat-card overdue-stat">
                  <h3>{loans.filter(l => l.status === 'overdue').length}</h3>
                  <p>Overdue</p>
                </div>
                <div className="stat-card">
                  <h3>{loans.filter(l => l.status === 'returned').length}</h3>
                  <p>Returned</p>
                </div>
                <div className="stat-card">
                  <h3>${loans.reduce((sum, l) => sum + (l.fine || 0), 0).toFixed(2)}</h3>
                  <p>Total Fines</p>
                </div>
              </div>
              
              <div className="loans-list">
                {loans.map((loan) => {
                  const daysUntilDue = getDaysUntilDue(loan.dueDate);
                  const isOverdue = loan.status === 'overdue' || (daysUntilDue < 0 && loan.status === 'active');
                  const isReturned = loan.status === 'returned';
                  
                  return (
                    <div key={loan._id} className={`loan-card ${loan.status}`}>
                      <div className="loan-card-header">
                        <div className="loan-book-info">
                          <h3>{loan.book?.title || 'Unknown Book'}</h3>
                          <p className="loan-author">by {loan.book?.author || 'Unknown Author'}</p>
                          <span className="loan-isbn">ISBN: {loan.book?.isbn || 'N/A'}</span>
                        </div>
                        <div className="loan-status-badge">
                          <span className={`status-badge status-${loan.status}`}>
                            {loan.status.toUpperCase()}
                          </span>
                          {isOverdue && <span className="overdue-indicator">⚠️ OVERDUE</span>}
                        </div>
                      </div>
                      
                      <div className="loan-card-body">
                        <div className="loan-member-info">
                          <h4>Borrower Information</h4>
                          <p><strong>Name:</strong> {loan.member?.name || 'Unknown'}</p>
                          <p><strong>Email:</strong> {loan.member?.email || 'N/A'}</p>
                        </div>
                        
                        <div className="loan-dates-info">
                          <div className="date-info-card">
                            <span className="date-label">📅 Borrowed On</span>
                            <span className="date-value">{formatDateTime(loan.loanDate)}</span>
                          </div>
                          <div className={`date-info-card ${isOverdue ? 'overdue' : ''}`}>
                            <span className="date-label">⏰ Due Date</span>
                            <span className="date-value">
                              {formatDateTime(loan.dueDate)}
                              {!isReturned && daysUntilDue !== null && (
                                <span className={`days-badge ${isOverdue ? 'overdue' : ''}`}>
                                  {isOverdue 
                                    ? `${Math.abs(daysUntilDue)} days overdue`
                                    : `${daysUntilDue} days remaining`
                                  }
                                </span>
                              )}
                            </span>
                          </div>
                          {isReturned && loan.returnDate && (
                            <div className="date-info-card returned">
                              <span className="date-label">✅ Returned On</span>
                              <span className="date-value">{formatDateTime(loan.returnDate)}</span>
                            </div>
                          )}
                        </div>
                        
                        {loan.fine > 0 && (
                          <div className="fine-info">
                            <span className="fine-label">💰 Fine Amount:</span>
                            <span className="fine-amount">${loan.fine.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                      
                      {!isReturned && (
                        <div className="loan-card-actions">
                          <button
                            className="btn-return"
                            onClick={() => handleReturnBook(loan._id)}
                          >
                            Mark as Returned
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {loans.length === 0 && !loading && (
                <p className="empty-state">No loans found. Create your first loan!</p>
              )}
            </div>
          )}

          {/* Book Form */}
          {showBookForm && (
            <div className="form-container">
              <h2>{editingItem ? '✏️ Edit Book' : '➕ Add New Book'}</h2>
              <form onSubmit={handleBookSubmit}>
                <div className="form-group">
                  <label htmlFor="book-title">Book Title *</label>
                  <input
                    id="book-title"
                    type="text"
                    placeholder="e.g., The Great Gatsby"
                    value={bookForm.title}
                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="book-author">Author *</label>
                  <input
                    id="book-author"
                    type="text"
                    placeholder="e.g., F. Scott Fitzgerald"
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="book-isbn">ISBN *</label>
                  <input
                    id="book-isbn"
                    type="text"
                    placeholder="e.g., 978-0-7432-7356-5"
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    required
                  />
                  <span className="help-text">Unique identifier for the book</span>
                </div>
                <div className="form-group">
                  <label htmlFor="book-genre">Genre *</label>
                  <input
                    id="book-genre"
                    type="text"
                    placeholder="e.g., Fiction, Science, History"
                    value={bookForm.genre}
                    onChange={(e) => setBookForm({ ...bookForm, genre: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="book-year">Published Year *</label>
                  <input
                    id="book-year"
                    type="number"
                    placeholder="e.g., 2020"
                    value={bookForm.publishedYear}
                    onChange={(e) => setBookForm({ ...bookForm, publishedYear: e.target.value })}
                    min="1000"
                    max={new Date().getFullYear()}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="book-copies">Total Copies *</label>
                  <input
                    id="book-copies"
                    type="number"
                    placeholder="e.g., 5"
                    value={bookForm.totalCopies}
                    onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })}
                    min="1"
                    required
                  />
                  <span className="help-text">Number of copies available in the library</span>
                </div>
                <div className="form-group">
                  <label htmlFor="book-description">Description</label>
                  <textarea
                    id="book-description"
                    placeholder="Brief description of the book (optional)"
                    value={bookForm.description}
                    onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                    rows="3"
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    {editingItem ? 'Update' : 'Add'} Book
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setShowBookForm(false);
                      setEditingItem(null);
                      resetBookForm();
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Member Form */}
          {showMemberForm && (
            <div className="form-container">
              <h2>{editingItem ? '✏️ Edit Member' : '➕ Add New Member'}</h2>
              <form onSubmit={handleMemberSubmit}>
                <div className="form-group">
                  <label htmlFor="member-name">Full Name *</label>
                  <input
                    id="member-name"
                    type="text"
                    placeholder="e.g., John Doe"
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="member-email">Email Address *</label>
                  <input
                    id="member-email"
                    type="email"
                    placeholder="e.g., john.doe@email.com"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    required
                  />
                  <span className="help-text">Must be unique</span>
                </div>
                <div className="form-group">
                  <label htmlFor="member-phone">Phone Number *</label>
                  <input
                    id="member-phone"
                    type="tel"
                    placeholder="e.g., +1 234-567-8900"
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="member-address">Address</label>
                  <input
                    id="member-address"
                    type="text"
                    placeholder="e.g., 123 Main St, City, State (optional)"
                    value={memberForm.address}
                    onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    {editingItem ? 'Update' : 'Add'} Member
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setShowMemberForm(false);
                      setEditingItem(null);
                      resetMemberForm();
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Loan Form */}
          {showLoanForm && (
            <div className="form-container">
              <h2>📖 Create New Loan</h2>
              <form onSubmit={handleLoanSubmit}>
                <div className="form-group">
                  <label htmlFor="loan-book">Select Book *</label>
                  <select
                    id="loan-book"
                    value={loanForm.bookId}
                    onChange={(e) => setLoanForm({ ...loanForm, bookId: e.target.value })}
                    required
                  >
                    <option value="">-- Choose a book --</option>
                    {books.filter(b => b.availableCopies > 0).map((book) => (
                      <option key={book._id} value={book._id}>
                        {book.title} by {book.author} ({book.availableCopies} available)
                      </option>
                    ))}
                  </select>
                  {books.filter(b => b.availableCopies > 0).length === 0 && (
                    <span className="help-text" style={{color: '#dc3545'}}>No books available for loan</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="loan-member">Select Member *</label>
                  <select
                    id="loan-member"
                    value={loanForm.memberId}
                    onChange={(e) => setLoanForm({ ...loanForm, memberId: e.target.value })}
                    required
                  >
                    <option value="">-- Choose a member --</option>
                    {members.filter(m => m.isActive).map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                  {members.filter(m => m.isActive).length === 0 && (
                    <span className="help-text" style={{color: '#dc3545'}}>No active members available</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="loan-due-date">Due Date *</label>
                  <input
                    id="loan-due-date"
                    type="date"
                    value={loanForm.dueDate}
                    onChange={(e) => setLoanForm({ ...loanForm, dueDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                  <span className="help-text">Default loan period is 14 days from today</span>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">
                    Create Loan
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setShowLoanForm(false);
                      resetLoanForm();
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

