const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// 1. API สมัครสมาชิก (POST /api/auth/register)
router.post('/register', async (req, res) => {
    try {
        const { username, password, full_name, department } = req.body;

        // ตรวจสอบว่ากรอกข้อมูลครบไหม
        if (!username || !password || !full_name) {
            return res.status(400).json({ message: 'กรุณากรอก username, password และชื่อ-นามสกุล ให้ครบถ้วน' });
        }

        // ตรวจสอบว่ามี username นี้ในระบบหรือยัง
        const [existingUsers] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'ชื่อผู้ใช้งานนี้ถูกใช้ไปแล้ว' });
        }

        // เข้ารหัสรหัสผ่านก่อนเก็บลงฐานข้อมูล
        const hashedPassword = await bcrypt.hash(password, 10);

        // บันทึกผู้ใช้ใหม่ลงตาราง users
        const [result] = await db.query(
            'INSERT INTO users (username, password, full_name, department, role) VALUES (?, ?, ?, ?, ?)',
            [username, hashedPassword, full_name, department || '', 'user']
        );

        res.status(201).json({
            message: 'สมัครสมาชิกสำเร็จ',
            userId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์', error: error.message });
    }
});

// 2. API เข้าสู่ระบบ (POST /api/auth/login)
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'กรุณากรอก username และ password' });
        }

        // ค้นหาผู้ใช้จาก username
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
        }

        const user = users[0];

        // ตรวจสอบรหัสผ่านที่กรอกกับรหัสผ่านที่เข้ารหัสไว้ในฐานข้อมูล
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
        }

        // สร้าง JWT Token สำหรับยืนยันตัวตน (มีอายุ 1 วัน)
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'เข้าสู่ระบบสำเร็จ',
            token,
            user: {
                id: user.id,
                username: user.username,
                full_name: user.full_name,
                department: user.department,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์', error: error.message });
    }
});

module.exports = router;