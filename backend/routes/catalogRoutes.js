const express = require('express');
const router = express.Router();

const pool = require('../db');
const authenticate = require('../middleware/authenticate');
const checkAdmin = require('../middleware/checkAdmin');

// Дозволяємо авторизованим користувачам (включаючи user) переглядати каталоги
router.use(authenticate);

router.use((req, res, next) => {
    console.log('Каталог - користувач:', req.user);
    next();
});

// GET /api/catalogs
router.get('/', async (req, res) => {
    const result = await pool.query('SELECT * FROM catalogs');
    res.json(result.rows);
});

// GET /api/catalogs/:id/items
router.get('/:id/items', async (req, res) => {
    const result = await pool.query('SELECT * FROM items WHERE catalog_id = $1', [req.params.id]);
    res.json(result.rows);
});

// Додати каталог (тільки для admin)
router.post('/', checkAdmin, async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Поле name є обовʼязковим' });
    }
    try {
        console.log('Додавання каталогу:', { name });
        const result = await pool.query(
            'INSERT INTO catalogs (name) VALUES ($1) RETURNING *',
            [name]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Помилка при створенні каталогу:', err);
        if (err.code === '23505') {
            res.status(409).json({ error: 'Конфлікт: запис із таким id уже існує', details: err.message });
        } else {
            res.status(500).json({ error: 'Помилка при створенні каталогу', details: err.message });
        }
    }
});

// Додати пункт до каталогу (тільки для admin)
router.post('/items', checkAdmin, async (req, res) => {
    const { name, unit, price, catalog_id } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO items (name, unit, price, catalog_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, unit, price, catalog_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Помилка при створенні пункту:', err);
        res.status(500).json({ error: 'Помилка при створенні пункту', details: err.message });
    }
});

module.exports = router;