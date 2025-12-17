const express = require('express');
const mysql = require('mysql2');    // or 'mysql'
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// parse JSON request bodies
app.use(bodyParser.json());

// MySQL connection (adjust credentials/db username as needed)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',        // your empty password
  database: 'user'     // your DB username
});

db.connect(err => {
  if (err) {
    console.error('Error connecting to DB:', err);
    process.exit(1);
  }
  console.log('Connected to MySQL database');
});


// — CREATE (POST) new user
app.post('/users', (req, res) => {
  const { username, password } = req.body;
  db.query(
    'INSERT INTO users (userusername, password) VALUES (?, ?)',
    [username, password],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({ id: result.insertId, username, password });
    }
  );
});

// — READ (GET) all users
app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// — READ (GET) single user by id
app.get('/users/:id', (req, res) => {
  const id = req.params.id;
  db.query('SELECT * FROM users WHERE id = ?', [id], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(rows[0]);
  });
});

// — UPDATE (PUT) an existing user by id
app.put('/users/:id', (req, res) => {
  const id = req.params.id;
  const { username, password } = req.body;
  db.query(
    'UPDATE users SET username = ?, password = ? WHERE id = ?',
    [username, password, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Database error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ id, username, password });
    }
  );
});

// — DELETE (DELETE) a user by id
app.delete('/users/:id', (req, res) => {
  const id = req.params.id;
  db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});


