const express = require("express");
const router  = express.Router();
const { courses, students } = require("../data/students");


router.get("/", (req, res) => {
  res.json({
    success: true,
    count: courses.length,
    data: courses
  });
});


router.get("/:id", (req, res) => {
  const course = courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({
      success: false,
      message: "Course not found"
    });
  }

  const enrolled = students.filter(s => s.course === course.name);

  res.json({
    success: true,
    data: {
      ...course,
      studentsEnrolled: enrolled.length,
      students: enrolled
    }
  });
});

module.exports = router;