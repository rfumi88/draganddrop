const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get("/lesson", async (req, rec) =>{
    try {
        const result = await pool.query(`
            SELECT
            l. id,
            l. title,
            l.description,
            u.full_name AS teacher_name
            FROMlessons l
            LEFT JOIN users u ON 1.teacher_id = u.id
            ORDER BY l.id` 

        );

        result.json(result.rows)
    } catch (error) {
        console.error(error);
        res.status(500).json({error: 'Ошибка получения уроков'})
    }
});


router.get('/schedule', async (req, res) => {
    try {
    const result = await pool.query(`
    SELECT
    s.id,
    l.title AS lesson_title,
    l.description,
    u.full_name AS teacher_name,
    s.lesson_date,
    s.lesson_time,
    s.room
    FROM schedule s
    JOIN lessons l ON s.lesson_id = l.id
    LEFT JOIN users u ON l.teacher_id = u.id
    ORDER BY s.lesson_date, s.lesson_time
    `);
    
    res.json(result.rows);
    } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Ошибка получения расписания' });
    }
});

module.exports = router;