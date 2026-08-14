const db = require('../db');

async function getEstimateWithItems(estimateId) {
    const estimateQuery = `
        SELECT id, title, description, overhead_percentage, total, created_at
        FROM estimates
        WHERE id = $1
    `;

    const itemsQuery = `
    SELECT
        ei.id,
        ei.quantity,
        ei.custom_price,
        i.name,
        i.price
    FROM estimate_items ei
    LEFT JOIN items i ON ei.item_id = i.id
    WHERE ei.estimate_id = $1
`;


    const client = await db.connect();
    try {
        const estimateResult = await client.query(estimateQuery, [estimateId]);
        if (estimateResult.rows.length === 0) return null;

        const estimate = estimateResult.rows[0];
        const itemsResult = await client.query(itemsQuery, [estimateId]);
        estimate.items = itemsResult.rows;

        return estimate;
    } finally {
        client.release();
    }
}

module.exports = { getEstimateWithItems };
