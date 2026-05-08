const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// GET all invoices
app.get('/invoices', (req, res) => {
  const { status } = req.query;
  let query = 'SELECT * FROM invoices ORDER BY created_at DESC';
  let params = [];
  if (status) {
    query = 'SELECT * FROM invoices WHERE status = ? ORDER BY created_at DESC';
    params = [status];
  }
  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST - add invoice
app.post('/invoices', (req, res) => {
  const { client_name, amount, due_date } = req.body;
  if (!client_name || !amount || !due_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const status = new Date(due_date) < new Date() ? 'Overdue' : 'Open';
  db.query(
    'INSERT INTO invoices (client_name, amount, status, due_date) VALUES (?, ?, ?, ?)',
    [client_name, amount, status, due_date],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Invoice created!', id: result.insertId });
    }
  );
});

// PATCH - update status manually
app.patch('/invoices/:id', (req, res) => {
  const { status } = req.body;
  if (!['Open', 'Paid', 'Overdue'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.query(
    'UPDATE invoices SET status = ? WHERE id = ?',
    [status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Status updated!' });
    }
  );
});

// DELETE - delete invoice
app.delete('/invoices/:id', (req, res) => {
  db.query('DELETE FROM invoices WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Invoice deleted!' });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});