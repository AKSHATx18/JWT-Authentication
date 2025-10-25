const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const USER = {
  username: 'admin',
  password: 'password123'
};

const JWT_SECRET = 'myjwtsecretkey';

let account = {
  balance: 1000
};

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Bearer token missing' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token });
  } else {
    res.status(401).json({ error: 'Invalid username or password' });
  }
});

app.get('/balance', verifyToken, (req, res) => {
  res.json({ balance: account.balance });
});

app.post('/deposit', verifyToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid deposit amount' });
  }
  account.balance += amount;
  res.json({ message: 'Deposit successful', newBalance: account.balance });
});

app.post('/withdraw', verifyToken, (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid withdrawal amount' });
  }
  if (amount > account.balance) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }
  account.balance -= amount;
  res.json({ message: 'Withdrawal successful', newBalance: account.balance });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Banking API running on http://localhost:${PORT}`);
});
