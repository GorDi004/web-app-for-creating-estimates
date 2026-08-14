const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticate = require('../middleware/authenticate');
const checkAdmin = require('../middleware/checkAdmin');

router.use(authenticate);
router.use(checkAdmin);

// GET користувачі з кошторисами
router.get('/users-estimates', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.id AS user_id, u.username, u.email, u.role,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'id', e.id,
                            'title', e.title,
                            'description', e.description,
                            'total', e.total
                        )
                    ) FILTER (WHERE e.id IS NOT NULL),
                    '[]'
                ) AS estimates
            FROM users u
            LEFT JOIN estimates e ON e.user_id = u.id
            GROUP BY u.id, u.username, u.email, u.role
            ORDER BY u.id
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка сервера' });
    }
});

// DELETE кошторису за id
router.delete('/estimates/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const deleted = await pool.query('DELETE FROM estimates WHERE id = $1 RETURNING *', [id]);
        if (deleted.rowCount === 0) return res.status(404).json({ message: 'Кошторис не знайдено' });
        res.json({ message: 'Кошторис видалено' });
    } catch (err) {
        res.status(500).json({ error: 'Помилка при видаленні' });
    }
});

// Створити нового користувача
router.post('/users', async (req, res) => {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password || !role) {
        return res.status(400).json({ message: 'Всі поля обовʼязкові' });
    }
    try {
        const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ message: 'Email вже використовується' });
        }
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4)',
            [username, email, hashedPassword, role]
        );
        res.status(201).json({ message: 'Користувача створено' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка сервера при створенні користувача' });
    }
});

// Видалити користувача та всі його кошториси
router.delete('/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM estimates WHERE user_id = $1', [id]);
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Користувача не знайдено' });
        }
        res.json({ message: 'Користувача видалено' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при видаленні користувача' });
    }
});

// Редагувати користувача
router.put('/users/:id', async (req, res) => {
    const { id } = req.params;
    const { username, email, role } = req.body;
    if (!username || !email || !role) {
        return res.status(400).json({ message: 'Всі поля обовʼязкові' });
    }
    try {
        const result = await pool.query(
            'UPDATE users SET username = $1, email = $2, role = $3 WHERE id = $4 RETURNING *',
            [username, email, role, id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Користувача не знайдено' });
        }
        res.json({ message: 'Користувача оновлено' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при оновленні користувача' });
    }
});

// GET всі каталоги
router.get('/catalogs', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM catalogs');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при завантаженні каталогів' });
    }
});

// GET всі пункти items
router.get('/items', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM items');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при завантаженні пунктів' });
    }
});

// CREATE каталог
router.post('/catalogs', async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Назва каталогів обов\'язкова' });
    try {
        const result = await pool.query('INSERT INTO catalogs (name) VALUES ($1) RETURNING *', [name]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при створенні каталогу' });
    }
});

// CREATE item
router.post('/items', async (req, res) => {
    const { name, unit, price, catalog_id } = req.body;
    if (!name || !unit || !price || !catalog_id) {
        return res.status(400).json({ message: 'Усі поля обов\'язкові' });
    }
    try {
        const catalogCheck = await pool.query('SELECT id FROM catalogs WHERE id = $1', [catalog_id]);
        if (catalogCheck.rowCount === 0) {
            return res.status(404).json({ message: 'Каталог не знайдено' });
        }
        const result = await pool.query(
            'INSERT INTO items (name, unit, price, catalog_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, unit, price, catalog_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при створенні пункту' });
    }
});

// UPDATE каталог
router.put('/catalogs/:id', async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Назва каталогів обов\'язкова' });
    try {
        const result = await pool.query(
            'UPDATE catalogs SET name = $1 WHERE id = $2 RETURNING *',
            [name, id]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Каталог не знайдено' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при оновленні каталогу' });
    }
});

// UPDATE item
router.put('/items/:id', async (req, res) => {
    const { id } = req.params;
    const { name, unit, price, catalog_id } = req.body;
    if (!name || !unit || !price || !catalog_id) {
        return res.status(400).json({ message: 'Усі поля обов\'язкові' });
    }
    try {
        const catalogCheck = await pool.query('SELECT id FROM catalogs WHERE id = $1', [catalog_id]);
        if (catalogCheck.rowCount === 0) {
            return res.status(404).json({ message: 'Каталог не знайдено' });
        }
        const result = await pool.query(
            'UPDATE items SET name = $1, unit = $2, price = $3, catalog_id = $4 WHERE id = $5 RETURNING *',
            [name, unit, price, catalog_id, id]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: 'Пункт не знайдено' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при оновленні пункту' });
    }
});

// DELETE каталог
router.delete('/catalogs/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM items WHERE catalog_id = $1', [id]);
        const result = await pool.query('DELETE FROM catalogs WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) return res.status(404).json({ message: 'Каталог не знайдено' });
        res.json({ message: 'Каталог видалено' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при видаленні каталогу' });
    }
});

// DELETE item
router.delete('/items/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) return res.status(404).json({ message: 'Пункт не знайдено' });
        res.json({ message: 'Пункт видалено' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка при видаленні пункту' });
    }
});

router.get('/user-role', async (req, res) => {
    try {
        const result = await pool.query('SELECT role FROM users WHERE id = $1', [req.user.id]); // req.user.id припускає, що middleware authenticate додає користувача
        if (result.rowCount === 0) return res.status(404).json({ message: 'Користувача не знайдено' });
        res.json({ role: result.rows[0].role });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Помилка сервера' });
    }
});

module.exports = router;