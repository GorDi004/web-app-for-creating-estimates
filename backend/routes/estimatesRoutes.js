const express = require('express');
const router = express.Router();
const Estimate = require('../models/estimateModel');
const authenticate = require('../middleware/authenticate'); // JWT middleware

router.use(authenticate);

// Get all estimates for current user
router.get('/', async (req, res) => {
    const estimates = await Estimate.findByUser(req.user.id);
    res.json(estimates);
});

// Create estimate
router.post('/', async (req, res) => {
    const { title, description, total, overhead_percentage, overhead_amount } = req.body;
    const estimate = await Estimate.create({
        user_id: req.user.id,
        title,
        description,
        total,
        overhead_percentage,
        overhead_amount
    });
    res.status(201).json(estimate);
});


// Update estimate
router.put('/:id', async (req, res) => {
    const estimate = await Estimate.update(req.params.id, req.body);
    res.json(estimate);
});

// Delete estimate
router.delete('/:id', async (req, res) => {
    await Estimate.delete(req.params.id);
    res.status(204).send();
});

module.exports = router;
