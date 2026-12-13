const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let savedShelf = [];
let readingHistory = [];

// Get all saved books and reading history
app.get('/api/shelf', (req, res) => {
  res.json({ shelf: savedShelf, history: readingHistory });
});

// Add a book to the shelf (defaults to "Want to Read")
app.post('/api/shelf', (req, res) => {
  const book = {
    ...req.body,
    status: req.body.status || 'Want to Read',
  };

  if (!savedShelf.some((item) => item.key === book.key)) {
    savedShelf.push(book);
    readingHistory.unshift({
      action: `Added "${book.title}" to ${book.status}`,
      date: new Date().toLocaleString(),
    });
  }

  res.status(201).json({ shelf: savedShelf, history: readingHistory });
});

// Update reading status ("Want to Read", "Currently Reading", "Completed")
app.patch('/api/shelf/:key', (req, res) => {
  const bookKey = decodeURIComponent(req.params.key);
  const { status } = req.body;

  savedShelf = savedShelf.map((item) => {
    if (item.key === bookKey) {
      readingHistory.unshift({
        action: `Changed "${item.title}" to ${status}`,
        date: new Date().toLocaleString(),
      });
      return { ...item, status };
    }
    return item;
  });

  res.json({ shelf: savedShelf, history: readingHistory });
});

// Remove a book from the shelf
app.delete('/api/shelf/:key', (req, res) => {
  const bookKey = decodeURIComponent(req.params.key);
  const removed = savedShelf.find((item) => item.key === bookKey);
  savedShelf = savedShelf.filter((item) => item.key !== bookKey);

  if (removed) {
    readingHistory.unshift({
      action: `Removed "${removed.title}" from shelf`,
      date: new Date().toLocaleString(),
    });
  }

  res.json({ shelf: savedShelf, history: readingHistory });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`BookSphere Backend running on port ${PORT}`);
});