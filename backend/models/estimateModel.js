const db = require('../db'); // модуль для підключення до БД

const Estimate = {
    async create(data) {
        const result = await db.query(
            `INSERT INTO estimates (user_id, title, description, total, overhead_percentage, overhead_amount)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
            [
                data.user_id,
                data.title,
                data.description,
                data.total,
                data.overhead_percentage || 0,
                data.overhead_amount || 0
            ]
        );
        return result.rows[0];
    },


    async findByUser(user_id) {
        const result = await db.query(
            `SELECT * FROM estimates WHERE user_id = $1`,
            [user_id]
        );
        return result.rows;
    },

    async update(id, data) {
        const result = await db.query(
            `UPDATE estimates
         SET title = $1,
             description = $2,
             total = $3,
             overhead_percentage = $4,
             overhead_amount = $5
         WHERE id = $6
         RETURNING *`,
            [
                data.title,
                data.description,
                data.total,
                data.overhead_percentage || 0,
                data.overhead_amount || 0,
                id
            ]
        );
        return result.rows[0];
    },


    async delete(id) {
        await db.query(`DELETE FROM estimates WHERE id = $1`, [id]);
    },

    async findById(id) {
        const result = await db.query(`SELECT * FROM estimates WHERE id = $1`, [id]);
        return result.rows[0];
    }
};

module.exports = Estimate;
