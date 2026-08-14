const express = require('express');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middleware/authenticate');

// POST /estimates/:estimateId/items (без /api, враховується через server.js)
router.post('/:estimateId/items', authenticate, async (req, res) => {
    const { item_id, quantity, custom_price } = req.body;
    const estimateId = req.params.estimateId;

    console.log('Отримані дані:', { estimateId, item_id, quantity, custom_price });

    try {
        const estimateCheck = await db.query('SELECT user_id FROM estimates WHERE id = $1', [estimateId]);
        if (estimateCheck.rows.length === 0 || estimateCheck.rows[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Доступ до кошторису заборонено' });
        }

        if (!item_id || !quantity) {
            return res.status(400).json({ message: 'item_id і quantity обовʼязкові' });
        }

        const parsedQuantity = parseFloat(quantity);
        let price = custom_price !== undefined && custom_price !== null
            ? parseFloat(custom_price)
            : null;

        if (isNaN(parsedQuantity)) {
            return res.status(400).json({ message: 'Некоректна кількість' });
        }

        if (!price) {
            const item = await db.query('SELECT price FROM items WHERE id = $1', [item_id]);
            if (item.rows.length === 0) return res.status(404).json({ message: 'Елемент не знайдено' });
            price = parseFloat(item.rows[0].price);
        }

        const total = price * parsedQuantity;

        console.log('Додаємо до бази:', { estimateId, item_id, parsedQuantity, custom_price, total });
        const insert = await db.query(
            'INSERT INTO estimate_items (estimate_id, item_id, quantity, custom_price, total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [estimateId, item_id, parsedQuantity, custom_price !== undefined && custom_price !== null ? custom_price : null, total]
        );

        res.status(201).json(insert.rows[0]);
    } catch (err) {
        console.error('Помилка при створенні пункту кошторису:', err);
        res.status(500).json({ message: 'Помилка при створенні пункту кошторису' });
    }
});

// GET /estimates/:estimateId/items
router.get('/:estimateId/items', authenticate, async (req, res) => {
    try {
        const estimateCheck = await db.query('SELECT user_id FROM estimates WHERE id = $1', [req.params.estimateId]);
        if (estimateCheck.rows.length === 0 || estimateCheck.rows[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Доступ до кошторису заборонено' });
        }

        const result = await db.query(`
            SELECT ei.id, i.name, i.unit, i.price, ei.quantity, ei.total
            FROM estimate_items ei
            JOIN items i ON ei.item_id = i.id
            WHERE ei.estimate_id = $1
        `, [req.params.estimateId]);

        res.json(result.rows);
    } catch (err) {
        console.error('Помилка при завантаженні пунктів:', err);
        res.status(500).json({ message: 'Помилка при завантаженні пунктів' });
    }
});

router.put('/items/:id', authenticate, async (req, res) => {
    const { quantity, custom_price } = req.body;
    const id = req.params.id;

    try {
        // Оновлюємо основні поля
        await db.query(
            'UPDATE estimate_items SET quantity = $1, custom_price = $2 WHERE id = $3',
            [quantity, custom_price !== undefined ? custom_price : null, id]
        );

        // Забираємо всю інформацію після оновлення
        const result = await db.query('SELECT * FROM estimate_items WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Пункт не знайдено' });
        }

        const item = result.rows[0];

        // Якщо ціна кастомна — беремо її, інакше шукаємо ціну з таблиці items
        let price = item.custom_price;
        if (price === null || price === undefined) {
            const itemRes = await db.query('SELECT price FROM items WHERE id = $1', [item.item_id]);
            if (itemRes.rows.length === 0) {
                return res.status(404).json({ message: 'Позицію не знайдено в базі items' });
            }
            price = itemRes.rows[0].price;
        }

        const total = price * item.quantity;

        // Оновлюємо total
        await db.query(
            'UPDATE estimate_items SET total = $1 WHERE id = $2',
            [total, id]
        );

        // Повертаємо оновлену інформацію
        res.json({ ...item, total });
    } catch (err) {
        console.error('Помилка при оновленні пункту:', err);
        res.status(500).json({ message: 'Помилка при оновленні пункту' });
    }
});

module.exports = router;