// Import Express
const express = require('express');
const app = express();

// ✅ Middleware to parse JSON body
app.use(express.json());

// Sample in-memory "database"
let users = [
  { id: 1, name: "Naresh Kumar", email: "naresh@gmail.com" },
  { id: 2, name: "John Doe", email: "john@gmail.com" }
];

// ---------------------- CRUD Routes ----------------------

// 1️⃣ CREATE a new user
app.post('/users', (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Request body is missing" });
  }

  const { id, name, email } = req.body;

  if (!id || !name || !email) {
    return res.status(400).json({ message: "Please provide id, name, and email" });
  }

  const existingUser = users.find(u => u.id === id);
  if (existingUser) {
    return res.status(409).json({ message: "User with this ID already exists" });
  }

  const newUser = { id, name, email };
  users.push(newUser);
  res.status(201).json({ message: "User created successfully", data: newUser });
});

// 2️⃣ READ all users
app.get('/users', (req, res) => {
  res.json(users);
});

// 3️⃣ READ user by ID
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id == req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

// 4️⃣ UPDATE user by ID
app.put('/users/:id', (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: "Request body is missing" });
  }

  const user = users.find(u => u.id == req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const { name, email } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;

  res.json({ message: "User updated successfully", data: user });
});

// 5️⃣ DELETE user by ID
app.delete('/users/:id', (req, res) => {
  const userExists = users.find(u => u.id == req.params.id);
  if (!userExists) return res.status(404).json({ message: "User not found" });

  users = users.filter(u => u.id != req.params.id);
  res.json({ message: "User deleted successfully" });
});

// ---------------------- Welcome Route ----------------------
app.get('/', (req, res) => {
  res.send('Welcome to CodVeda REST API');
});

// ---------------------- Start Server ----------------------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
