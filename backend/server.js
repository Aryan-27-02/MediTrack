// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Schemas
const patientSchema = new mongoose.Schema({
    medicalId: String,
    name: String,
    email: String,
    password: String,
    birthdate: String,
    bloodGroup: String,
    visits: [{ date: String, issue: String, bp: Number, sugar: Number }]
});
const doctorSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    patients: [String] // list of patient medicalIds
});

const Patient = mongoose.model("Patient", patientSchema);
const Doctor = mongoose.model("Doctor", doctorSchema);

// Routes

// Signup (Patient or Doctor)
app.post("/signup", async (req, res) => {
    const { role, name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    if (role === "patient") {
        const medicalId = "P" + Math.floor(Math.random() * 10000);
        const newPatient = new Patient({ medicalId, name, email, password: hashedPassword });
        await newPatient.save();
        return res.json({ message: "Patient registered", medicalId });
    } else {
        const newDoctor = new Doctor({ name, email, password: hashedPassword });
        await newDoctor.save();
        return res.json({ message: "Doctor registered" });
    }
});

// Login
app.post("/login", async (req, res) => {
    const { role, email, password } = req.body;
    const user = role === "patient" ? await Patient.findOne({ email }) : await Doctor.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Incorrect password" });

    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, role, name: user.name, medicalId: user.medicalId || null });
});

// Get Patient Dashboard
app.get("/patient/:id", async (req, res) => {
    const patient = await Patient.findOne({ medicalId: req.params.id });
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    res.json({ name: patient.name, visits: patient.visits });
});

// Doctor Dashboard (list all patients)
app.get("/doctor/:id/patients", async (req, res) => {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const patients = await Patient.find({ medicalId: { $in: doctor.patients } });
    res.json(patients);
});

// Add patient visit (Patient adds visit info)
app.post("/patient/:id/visit", async (req, res) => {
    const { date, issue, bp, sugar } = req.body;
    const patient = await Patient.findOne({ medicalId: req.params.id });
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    patient.visits.push({ date, issue, bp, sugar });
    await patient.save();

    res.json({ message: "Visit added" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));