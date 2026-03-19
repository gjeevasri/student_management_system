-- ============================================================
-- Student Information & Result Management System
-- Full MySQL Schema + Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_result_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_result_db;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: students
-- ============================================================
CREATE TABLE IF NOT EXISTS students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  reg_number VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20),
  department VARCHAR(100) NOT NULL,
  semester INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  address TEXT,
  photo_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: subjects
-- ============================================================
CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(20) NOT NULL UNIQUE,
  subject_name VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  semester INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  max_marks INT NOT NULL DEFAULT 100
);

-- ============================================================
-- TABLE: results
-- ============================================================
CREATE TABLE IF NOT EXISTS results (
  result_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  exam_type ENUM('Internal', 'External', 'Final') NOT NULL,
  marks_obtained DECIMAL(6, 2) NOT NULL,
  exam_date DATE,
  academic_year VARCHAR(10) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
  UNIQUE KEY unique_result (student_id, subject_id, exam_type, academic_year)
);

-- ============================================================
-- SEED DATA: Admin User
-- Password: Admin@123 (bcrypt hashed)
-- ============================================================
INSERT INTO users (username, password, role) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('student1', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student');

-- NOTE: The hashed password above corresponds to "password" for demo purposes.
-- Change immediately in production!

-- ============================================================
-- SEED DATA: Students
-- ============================================================
INSERT INTO students (reg_number, full_name, date_of_birth, gender, email, phone, department, semester, address) VALUES
('2024CS001', 'Aarav Sharma',       '2005-03-15', 'Male',   'aarav.sharma@email.com',    '9876543210', 'Computer Science', 3, '12 MG Road, Delhi'),
('2024CS002', 'Priya Patel',        '2005-07-22', 'Female', 'priya.patel@email.com',     '9876543211', 'Computer Science', 3, '45 Park Street, Mumbai'),
('2024CS003', 'Rahul Verma',        '2004-11-10', 'Male',   'rahul.verma@email.com',     '9876543212', 'Computer Science', 5, '7 Lake View, Bangalore'),
('2024EC001', 'Sneha Nair',         '2005-01-18', 'Female', 'sneha.nair@email.com',      '9876543213', 'Electronics',      3, '90 Anna Nagar, Chennai'),
('2024EC002', 'Karthik Rajan',      '2004-09-05', 'Male',   'karthik.rajan@email.com',   '9876543214', 'Electronics',      3, '22 Velachery, Chennai'),
('2024ME001', 'Ananya Gupta',       '2005-05-30', 'Female', 'ananya.gupta@email.com',    '9876543215', 'Mechanical',       1, '56 Civil Lines, Jaipur'),
('2024ME002', 'Vikram Singh',       '2004-12-20', 'Male',   'vikram.singh@email.com',    '9876543216', 'Mechanical',       5, '31 Sadar Bazaar, Agra'),
('2024CS004', 'Divya Krishnamurthy','2005-08-14', 'Female', 'divya.k@email.com',         '9876543217', 'Computer Science', 1, '5 Indira Nagar, Hyderabad'),
('2024EC003', 'Arjun Mehta',        '2004-04-25', 'Male',   'arjun.mehta@email.com',     '9876543218', 'Electronics',      5, '18 Sector 22, Chandigarh'),
('2024CS005', 'Lakshmi Sundaram',   '2005-02-08', 'Female', 'lakshmi.s@email.com',       '9876543219', 'Computer Science', 3, '67 T Nagar, Chennai');

-- ============================================================
-- SEED DATA: Subjects
-- ============================================================
INSERT INTO subjects (subject_code, subject_name, department, semester, max_marks) VALUES
-- CS Sem 3
('CS301', 'Data Structures & Algorithms', 'Computer Science', 3, 100),
('CS302', 'Object Oriented Programming',  'Computer Science', 3, 100),
('CS303', 'Database Management Systems',  'Computer Science', 3, 100),
('CS304', 'Computer Networks',            'Computer Science', 3, 100),
('CS305', 'Discrete Mathematics',         'Computer Science', 3, 100),
-- CS Sem 5
('CS501', 'Operating Systems',            'Computer Science', 5, 100),
('CS502', 'Compiler Design',              'Computer Science', 5, 100),
('CS503', 'Software Engineering',         'Computer Science', 5, 100),
-- CS Sem 1
('CS101', 'Engineering Mathematics I',    'Computer Science', 1, 100),
('CS102', 'Programming Fundamentals',     'Computer Science', 1, 100),
-- EC Sem 3
('EC301', 'Digital Electronics',          'Electronics', 3, 100),
('EC302', 'Signals & Systems',            'Electronics', 3, 100),
('EC303', 'Electric Circuits',            'Electronics', 3, 100),
-- EC Sem 5
('EC501', 'Microprocessors',              'Electronics', 5, 100),
('EC502', 'Communication Systems',        'Electronics', 5, 100),
-- ME Sem 1
('ME101', 'Engineering Mechanics',        'Mechanical', 1, 100),
('ME102', 'Engineering Drawing',          'Mechanical', 1, 100),
-- ME Sem 5
('ME501', 'Thermodynamics',               'Mechanical', 5, 100),
('ME502', 'Fluid Mechanics',              'Mechanical', 5, 100);

-- ============================================================
-- SEED DATA: Results
-- ============================================================
INSERT INTO results (student_id, subject_id, exam_type, marks_obtained, exam_date, academic_year) VALUES
-- Aarav Sharma CS Sem 3
(1, 1, 'Final', 88, '2024-11-20', '2024-25'),
(1, 2, 'Final', 76, '2024-11-21', '2024-25'),
(1, 3, 'Final', 92, '2024-11-22', '2024-25'),
(1, 4, 'Final', 65, '2024-11-23', '2024-25'),
(1, 5, 'Final', 55, '2024-11-24', '2024-25'),
-- Priya Patel CS Sem 3
(2, 1, 'Final', 95, '2024-11-20', '2024-25'),
(2, 2, 'Final', 89, '2024-11-21', '2024-25'),
(2, 3, 'Final', 91, '2024-11-22', '2024-25'),
(2, 4, 'Final', 87, '2024-11-23', '2024-25'),
(2, 5, 'Final', 93, '2024-11-24', '2024-25'),
-- Rahul Verma CS Sem 5
(3, 6, 'Final', 72, '2024-11-20', '2024-25'),
(3, 7, 'Final', 68, '2024-11-21', '2024-25'),
(3, 8, 'Final', 80, '2024-11-22', '2024-25'),
-- Sneha Nair EC Sem 3
(4, 11, 'Final', 83, '2024-11-20', '2024-25'),
(4, 12, 'Final', 77, '2024-11-21', '2024-25'),
(4, 13, 'Final', 69, '2024-11-22', '2024-25'),
-- Karthik Rajan EC Sem 3
(5, 11, 'Final', 58, '2024-11-20', '2024-25'),
(5, 12, 'Final', 35, '2024-11-21', '2024-25'),
(5, 13, 'Final', 62, '2024-11-22', '2024-25'),
-- Ananya Gupta ME Sem 1
(6, 16, 'Final', 91, '2024-11-20', '2024-25'),
(6, 17, 'Final', 85, '2024-11-21', '2024-25'),
-- Vikram Singh ME Sem 5
(7, 18, 'Final', 74, '2024-11-20', '2024-25'),
(7, 19, 'Final', 66, '2024-11-21', '2024-25'),
-- Divya CS Sem 1
(8, 9,  'Final', 78, '2024-11-20', '2024-25'),
(8, 10, 'Final', 84, '2024-11-21', '2024-25'),
-- Arjun EC Sem 5
(9, 14, 'Final', 90, '2024-11-20', '2024-25'),
(9, 15, 'Final', 86, '2024-11-21', '2024-25'),
-- Lakshmi CS Sem 3
(10, 1, 'Final', 61, '2024-11-20', '2024-25'),
(10, 2, 'Final', 73, '2024-11-21', '2024-25'),
(10, 3, 'Final', 68, '2024-11-22', '2024-25'),
(10, 4, 'Final', 55, '2024-11-23', '2024-25'),
(10, 5, 'Final', 48, '2024-11-24', '2024-25');
