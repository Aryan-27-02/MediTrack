const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const Patient = require('./Patient');
const Doctor = require('./Doctor');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// ---------- AUTH ROUTES ----------

// Signup (Patient or Doctor)
app.post('/api/signup', async (req, res) => {
  const { role, name, email, password, age, medicalHistory, specialization } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    let user;
    if (role === 'patient') {
      user = new Patient({ name, email, password: hashedPassword, age, medicalHistory });
    } else if (role === 'doctor') {
      user = new Doctor({ name, email, password: hashedPassword, specialization });
    } else {
      return res.status(400).json({ msg: 'Invalid role' });
    }

    await user.save();
    res.status(201).json({ msg: 'User created' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { role, email, password } = req.body;
  try {
    const User = role === 'patient' ? Patient : Doctor;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, role, name: user.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- GET DASHBOARD DATA ----------
app.get('/api/patient/:id', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).select('-password');
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/doctor/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select('-password');
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));