// index.js - JWT Banking API demo
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const auth = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwt';
const JWT_EXPIRES = '1h';

app.use(express.json());

// In-memory "database"
const users = []; // { id, username, passwordHash, balance }

// Helper to find user
function findUserByUsername(username) {
  return users.find(u => u.username === username);
}

// Register - creates a user with initial balance
app.post('/register', async (req, res) => {
  const { username, password, initialBalance } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  if (findUserByUsername(username)) return res.status(409).json({ error: 'username already exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), username, passwordHash: hash, balance: Number(initialBalance) || 0 };
  users.push(user);
  res.status(201).json({ message: 'user registered', userId: user.id });
});

// Login - returns JWT
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = findUserByUsername(username);
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  res.json({ token, expiresIn: JWT_EXPIRES });
});

// Protected: get account info
app.get('/account', auth(JWT_SECRET), (req, res) => {
  const user = users.find(u => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: 'user not found' });
  res.json({ id: user.id, username: user.username, balance: user.balance });
});

// Protected: deposit
app.post('/account/deposit', auth(JWT_SECRET), (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0) return res.status(400).json({ error: 'invalid amount' });
  const user = users.find(u => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: 'user not found' });
  user.balance += amount;
  res.json({ message: 'deposit successful', balance: user.balance });
});

// Protected: withdraw
app.post('/account/withdraw', auth(JWT_SECRET), (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0) return res.status(400).json({ error: 'invalid amount' });
  const user = users.find(u => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: 'user not found' });
  if (user.balance < amount) return res.status(400).json({ error: 'insufficient funds' });
  user.balance -= amount;
  res.json({ message: 'withdrawal successful', balance: user.balance });
});

// Protected: transfer to another user by username
app.post('/account/transfer', auth(JWT_SECRET), (req, res) => {
  const { toUsername, amount } = req.body;
  if (!toUsername || typeof amount !== 'number' || amount <= 0) return res.status(400).json({ error: 'invalid payload' });
  const from = users.find(u => u.id === req.user.sub);
  if (!from) return res.status(404).json({ error: 'sender not found' });
  const to = findUserByUsername(toUsername);
  if (!to) return res.status(404).json({ error: 'recipient not found' });
  if (from.balance < amount) return res.status(400).json({ error: 'insufficient funds' });
  from.balance -= amount;
  to.balance += amount;
  res.json({ message: 'transfer complete', fromBalance: from.balance, toBalance: to.balance });
});

// Simple health
app.get('/', (req, res) => res.json({ message: 'JWT Banking API demo is running' }));

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'internal server error' });
});

app.listen(PORT, () => {
  console.log(`JWT Banking API running on http://localhost:${PORT}`);
  console.log('Register a user: POST /register { username, password, initialBalance }');
  console.log('Login: POST /login { username, password } -> returns token');
  console.log('Use Authorization: Bearer <token> to access protected endpoints');
});
