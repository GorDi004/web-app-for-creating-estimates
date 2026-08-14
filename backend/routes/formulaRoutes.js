const express = require('express');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middleware/authenticate'); // JWT auth middleware
const math = require('mathjs');

// GET формули для поточного користувача
router.get('/formulas', authenticate, async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await db.query(
            'SELECT id, name, expression FROM user_formulas WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).send('Помилка отримання формул');
    }
});

// POST: додати нову формулу
router.post('/formulas', authenticate, async (req, res) => {
    const userId = req.user.id;
    const { name, expression } = req.body;
    try {
        await db.query(
            'INSERT INTO user_formulas (user_id, name, expression) VALUES ($1, $2, $3)',
            [userId, name, expression]
        );
        res.status(201).send('Формулу додано');
        console.log('Отримано:', req.body);
    } catch (error) {
        console.error('Помилка формули:', error);
        res.status(500).send('Помилка додавання формули');
    }
});

// DELETE: видалити формулу
router.delete('/formulas/:id', authenticate, async (req, res) => {
    const userId = req.user.id;
    const { id } = req.params;
    try {
        await db.query('DELETE FROM user_formulas WHERE id = $1 AND user_id = $2', [id, userId]);
        res.send('Формулу видалено');
    } catch (error) {
        res.status(500).send('Помилка видалення формули');
    }
});

// Обчислення формули
router.post('/formulas/evaluate', async (req, res) => {
    try {
        const { formula, variables } = req.body;

        if (!formula || typeof variables !== 'object') {
            return res.status(400).send('Неправильні дані');
        }

        const numericVariables = {};
        for (const key in variables) {
            numericVariables[key] = Number(variables[key]);
        }

        const compiled = math.compile(formula);
        const result = compiled.evaluate(numericVariables);

        res.json({ result });
    } catch (error) {
        console.error('Помилка обчислення формули:', error);
        res.status(400).send('Помилка у формулі або значеннях змінних');
    }
});

module.exports = router;