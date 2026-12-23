const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth'); // <-- บรรทัดที่เพิ่มเข้ามา (1)
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// เรียกใช้ Auth Routes (/api/auth/register และ /api/auth/login)
app.use('/api/auth', authRoutes); // <-- บรรทัดที่เพิ่มเข้ามา (2)

// ทดสอบเซิร์ฟเวอร์
app.get('/', (req, res) => {
    res.send('SWDTC Room Booking API is running!');
});

// ทดสอบดึงข้อมูลห้องจาก TiDB Cloud
app.get('/api/rooms', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM rooms');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Database error', error: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});