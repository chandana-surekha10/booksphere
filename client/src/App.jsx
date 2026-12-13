import { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Search, Plus, Check, Trash2, History } from 'lucide-react';

export default function App() {
  const [query, setQuery] = useState('harry potter');
  const [books, setBooks] = useState([]);
  const [shelf, setShelf] = useState([]);
  const [history, setHistory] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(false);

  const backendHost = ['localhost', '5000'].join(':');
  const apiHost = ['openlibrary', 'org'].join('.');
  const coverHost = ['covers', 'openlibrary', 'org'].join('.');

  const searchBooks = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `https://${apiHost}/search.json?q=${encodeURIComponent(query)}&limit=12`
      );
      setBooks(res.data.docs || []);
    } catch (err) {
      console.error('Error fetching books:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchBooks();
    axios
      .get(`http://${backendHost}/api/shelf`)
      .then((res) => {
        setShelf(res.data.shelf || []);
        setHistory(res.data.history || []);
      })
      .catch((err) => console.error('Error loading shelf:', err));
  }, []);

  const addToShelf = async (book) => {
    try {
      const res = await axios.post(`http://${backendHost}/api/shelf`, {
        ...book,
        status: 'Want to Read',
      });
      setShelf(res.data.shelf || []);
      setHistory(res.data.history || []);
    } catch (err) {
      console.error('Error adding book:', err);
    }
  };

  const updateStatus = async (key, newStatus) => {
    try {
      const res = await axios.patch(
        `http://${backendHost}/api/shelf/${encodeURIComponent(key)}`,
        { status: newStatus }
      );
      setShelf(res.data.shelf || []);
      setHistory(res.data.history || []);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const removeFromShelf = async (key) => {
    try {
      const res = await axios.delete(
        `http://${backendHost}/api/shelf/${encodeURIComponent(key)}`
      );
      setShelf(res.data.shelf || []);
      setHistory(res.data.history || []);
    } catch (err) {
      console.error('Error removing book:', err);
    }
  };

  const filteredShelf =
    filterStatus === 'All'
      ? shelf
      : shelf.filter((b) => (b.status || 'Want to Read') === filterStatus);

  const completedBooks = shelf.filter((b) => b.status === 'Completed');

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: '1100px', margin: '0 auto', padding: '20px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: '15px', marginBottom: '25px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BookOpen size={32} color="#2563eb" />
          <h1 style={{ margin: 0, fontSize: '1.8rem' }}>BookSphere</h1>
        </div>
        <div style={{ display: 'flex', gap: '15px', fontWeight: 'bold', color: '#2563eb' }}>
          <span>My Shelf ({shelf.length})</span>
          <span>•</span>
          <span style={{ color: '#16a34a' }}>Completed ({completedBooks.length})</span>
        </div>
      </header>

      <form onSubmit={searchBooks} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search books by title, author, or topic..."
          style={{ flex: 1, padding: '12px', fontSize: '1rem', borderRadius: '8px', border: '1px solid #ccc' }}
        />
        <button
          type="submit"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '12px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1rem' }}
        >
          <Search size={18} /> Search
        </button>
      </form>

      {shelf.length > 0 && (
        <section style={{ marginBottom: '35px', background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
            <h2 style={{ margin: 0 }}>📚 My Saved Bookshelf</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['All', 'Want to Read', 'Currently Reading', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterStatus(tab)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    border: '1px solid #cbd5e1',
                    background: filterStatus === tab ? '#2563eb' : '#fff',
                    color: filterStatus === tab ? '#fff' : '#334155',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredShelf.length === 0 ? (
            <p style={{ color: '#64748b' }}>No books in "{filterStatus}" yet.</p>
          ) : (
            <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '10px' }}>
              {filteredShelf.map((book) => {
                const currentStatus = book.status || 'Want to Read';
                const badgeColor =
                  currentStatus === 'Completed'
                    ? '#dcfce7'
                    : currentStatus === 'Currently Reading'
                    ? '#fef3c7'
                    : '#e0e7ff';

                return (
                  <div key={book.key} style={{ minWidth: '220px', background: '#fff', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.95rem', marginBottom: '4px' }}>{book.title}</strong>
                      <small style={{ color: '#64748b', display: 'block', marginBottom: '10px' }}>
                        {book.author_name?.[0] || 'Unknown Author'}
                      </small>
                      <select
                        value={currentStatus}
                        onChange={(e) => updateStatus(book.key, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: badgeColor,
                          fontWeight: '600',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="Want to Read">📌 Want to Read</option>
                        <option value="Currently Reading">📖 Currently Reading</option>
                        <option value="Completed">✅ Completed</option>
                      </select>
                    </div>
                    <button
                      onClick={() => removeFromShelf(book.key)}
                      style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '4px', background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', width: 'fit-content' }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(completedBooks.length > 0 || history.length > 0) && (
        <section style={{ marginBottom: '35px', background: '#fffbeb', padding: '20px', borderRadius: '12px', border: '1px solid #fde68a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <History size={22} color="#b45309" />
            <h2 style={{ margin: 0, color: '#92400e' }}>Reader Past History</h2>
          </div>

          {completedBooks.length > 0 && (
            <div style={{ marginBottom: '15px' }}>
              <strong style={{ color: '#166534', display: 'block', marginBottom: '6px' }}>
                ✅ Completed Books ({completedBooks.length}):
              </strong>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {completedBooks.map((b) => (
                  <span key={b.key} style={{ background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: '14px', fontSize: '0.85rem', fontWeight: '600' }}>
                    {b.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div>
              <strong style={{ color: '#92400e', display: 'block', marginBottom: '6px' }}>
                🕒 Recent Reading Activity:
              </strong>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#78350f', fontSize: '0.9rem' }}>
                {history.slice(0, 6).map((entry, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>
                    <strong>{entry.action}</strong> <span>({entry.date})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <h2>Explore Books</h2>
      {loading ? (
        <p>Searching BookSphere library...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
          {books.map((book) => {
            const savedBook = shelf.find((item) => item.key === book.key);
            const coverUrl = book.cover_i
              ? `https://${coverHost}/b/id/${book.cover_i}-M.jpg`
              : '';

            return (
              <div key={book.key} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt={book.title}
                      style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: '6px', marginBottom: '10px' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '240px', background: '#e2e8f0', borderRadius: '6px', marginBottom: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                      No Cover
                    </div>
                  )}
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '1.05rem' }}>{book.title}</h3>
                  <p style={{ margin: '0 0 10px 0', color: '#64748b', fontSize: '0.9rem' }}>
                    {book.author_name?.[0] || 'Unknown Author'} • {book.first_publish_year || 'N/A'}
                  </p>
                </div>

                <button
                  onClick={() => addToShelf(book)}
                  disabled={!!savedBook}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '10px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: savedBook ? 'default' : 'pointer',
                    background: savedBook ? '#dcfce7' : '#2563eb',
                    color: savedBook ? '#166534' : '#fff',
                    fontWeight: '600',
                  }}
                >
                  {savedBook ? <><Check size={16} /> {savedBook.status}</> : <><Plus size={16} /> Want to Read</>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}