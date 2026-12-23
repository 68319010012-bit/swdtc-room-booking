CREATE DATABASE IF NOT EXISTS swdtc_booking;
USE swdtc_booking;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_name VARCHAR(100) NOT NULL,
    room_type ENUM('meeting', 'lab') NOT NULL,
    building VARCHAR(100),
    capacity INT NOT NULL,
    equipment TEXT,
    status ENUM('available', 'maintenance') DEFAULT 'available'
);

CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
);

INSERT INTO rooms (room_name, room_type, building, capacity, equipment) VALUES
('ห้องประชุมใหญ่ อาคาร 1', 'meeting', 'อาคารอำนวยการ', 50, 'โปรเจกเตอร์, ไมโครโฟน 4 ตัว, ระบบเสียง'),
('ห้องปฏิบัติการคอมพิวเตอร์ 1', 'lab', 'อาคารเทคโนโลยีสารสนเทศ', 40, 'คอมพิวเตอร์ 40 เครื่อง, โปรเจกเตอร์, อินเทอร์เน็ต');