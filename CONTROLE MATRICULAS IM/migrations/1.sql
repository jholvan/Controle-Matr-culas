
CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_name TEXT NOT NULL,
  course TEXT NOT NULL,
  shift TEXT NOT NULL,
  salesperson TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_method TEXT NOT NULL,
  enrollment_date DATE NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_enrollments_enrollment_date ON enrollments(enrollment_date);
CREATE INDEX idx_enrollments_salesperson ON enrollments(salesperson);
CREATE INDEX idx_enrollments_course ON enrollments(course);
