const express = require("express");
const router = express.Router();
const { students } = require("../data/students");


router.get("/", (req, res) => {
  const { course, fees, year, search } = req.query;
  let result = [...students];

  if (course) {
    result = result.filter(s =>
      s.course.toLowerCase().includes(course.toLowerCase())
    );
  }
  if (fees) {
    result = result.filter(s => s.fees === fees);
  }
  if (year) {
    result = result.filter(s => s.year === parseInt(year));
  }
  if (search) {
    result = result.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase())
    );
  }

  res.json({
    success: true,
    count: result.length,
    data: result
  });
});

// GET stats
router.get("/stats", (req, res) => {
  const total   = students.length;
  const paid    = students.filter(s => s.fees === "paid").length;
  const pending = students.filter(s => s.fees === "pending").length;
  const gradeA  = students.filter(s => s.grade === "A").length;

  const courseCount = {};
  students.forEach(s => {
    courseCount[s.course] = (courseCount[s.course] || 0) + 1;
  });

  res.json({
    success: true,
    data: {
      total,
      feesPaid: paid,
      feesPending: pending,
      gradeA,
      courseWise: courseCount
    }
  });
});

router.get("/:id", (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({
      success: false,
      message: `Student ${req.params.id} not found`
    });
  }
  res.json({ success: true, data: student });
});


router.post("/", (req, res) => {
  const { name, age, email, phone, course, year } = req.body;

  if (!name || !age || !email || !phone || !course || !year) {
    return res.status(400).json({
      success: false,
      message: "name, age, email, phone, course, year are required"
    });
  }

  if (students.find(s => s.email === email)) {
    return res.status(400).json({
      success: false,
      message: "Email already exists"
    });
  }

  const newStudent = {
    id:          `S${String(students.length + 1).padStart(3, "0")}`,
    name,
    age:         parseInt(age),
    email,
    phone,
    course,
    year:        parseInt(year),
    grade:       req.body.grade   || "N/A",
    fees:        req.body.fees    || "pending",
    joiningDate: new Date().toISOString().split("T")[0],
    address:     req.body.address || "Not provided"
  };

  students.push(newStudent);

  res.status(201).json({
    success: true,
    message: "Student created successfully",
    data: newStudent
  });
});

router.put("/:id", (req, res) => {
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({
      success: false,
      message: "Student not found"
    });
  }

  students[idx] = { ...students[idx], ...req.body, id: req.params.id };

  res.json({
    success: true,
    message: "Student updated successfully",
    data: students[idx]
  });
});


router.patch("/:id/fees", (req, res) => {
  const { status } = req.body;

  if (!["paid", "pending"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "status must be paid or pending"
    });
  }

  const student = students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student not found"
    });
  }

  student.fees = status;

  res.json({
    success: true,
    message: `Fees updated to ${status}`,
    data: student
  });
});


router.delete("/:id", (req, res) => {
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({
      success: false,
      message: "Student not found"
    });
  }

  const deleted = students.splice(idx, 1);

  res.json({
    success: true,
    message: "Student deleted successfully",
    data: deleted[0]
  });
});

module.exports = router;