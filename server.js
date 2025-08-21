const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());
app.use(cors());

// --- MongoDB connection (schoolDB) ---
mongoose
  .connect("mongodb://127.0.0.1:27017/schoolDB") // no deprecated options
  .then(() => console.log("MongoDB Connected (schoolDB)"))
  .catch((err) => console.error(" MongoDB connect error:", err));

// --- Schema/Model: students ---
const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, unique: true },
    department: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0, max: 100 }
  },
  { timestamps: true, collection: "students" }
);
const Student = mongoose.model("Student", studentSchema);

// --- Seed: add defaults if empty (DB-only convenience) ---
async function seedIfEmpty() {
  const count = await Student.countDocuments();
  if (count === 0) {
    await Student.insertMany([
      { name: "Haritha", rollNo: 101, department: "IT",  marks: 95 },
      { name: "Zia",     rollNo: 102, department: "CSE", marks: 88 },
      { name: "Anu",     rollNo: 103, department: "ECE", marks: 92 },
      { name: "Vikram",  rollNo: 104, department: "IT",  marks: 85 },
    ]);
    console.log("🌱 Seeded default students.");
  }
}
seedIfEmpty();

// --- Health route ---
app.get("/", (_req, res) => res.send("Student Management API (DB layer)"));

// --- CRUD ---
// Create
app.post("/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Read all
app.get("/students", async (_req, res) => {
  const students = await Student.find().sort({ rollNo: 1 });
  res.json(students);
});

// Read one (by id)
app.get("/students/:id", async (req, res) => {
  try {
    const s = await Student.findById(req.params.id);
    if (!s) return res.status(404).json({ error: "Not found" });
    res.json(s);
  } catch (e) {
    res.status(400).json({ error: "Invalid ID" });
  }
});

// Update (by id)
app.put("/students/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!s) return res.status(404).json({ error: "Not found" });
    res.json(s);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete (by id)
app.delete("/students/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndDelete(req.params.id);
    if (!s) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Student deleted" });
  } catch (e) {
    res.status(400).json({ error: "Invalid ID" });
  }
});

// --- Aggregation: average marks per department ---
app.get("/students/average", async (_req, res) => {
  const result = await Student.aggregate([
    { $group: { _id: "$department", avgMarks: { $avg: "$marks" } } },
    { $project: { _id: 0, department: "$_id", avgMarks: { $round: ["$avgMarks", 2] } } },
    { $sort: { department: 1 } }
  ]);
  res.json(result);
});

// --- Start server ---
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
