const express = require('express');
const router = express.Router();
const ExcelJS = require('exceljs');
const { getEstimateWithItems } = require('../services/estimateService');

router.get('/export-excel/:estimateId', async (req, res) => {
    try {
        const estimate = await getEstimateWithItems(req.params.estimateId);
        if (!estimate) return res.status(404).send('Кошторис не знайдено');

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet(`Estimate ${estimate.id}`);

        // Заголовок
        sheet.mergeCells('A1', 'E1');
        sheet.getCell('A1').value = `Кошторис №${estimate.id}`;
        sheet.getCell('A1').font = { bold: true, size: 16 };
        sheet.getCell('A1').alignment = { vertical: 'middle', horizontal: 'center' };

        sheet.addRow([]);

        // Основна інформація
        sheet.addRow(['Назва', estimate.title || '']);
        sheet.addRow(['Опис', estimate.description || '']);
        sheet.addRow(['Дата створення', new Date(estimate.created_at).toLocaleDateString('uk-UA')]);
        sheet.addRow([]);

        // Заголовки таблиці
        const headerRow = sheet.addRow(['№', 'Назва', 'Кількість', 'Ціна', 'Сума']);
        headerRow.eachCell((cell) => {
            cell.font = { bold: true };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });

        // Таблиця з позиціями
        estimate.items.forEach((item, index) => {
            const price = item.custom_price ?? item.price ?? 0;
            const quantity = item.quantity || 0;
            const total = quantity * price;

            sheet.addRow([
                index + 1,
                item.name || 'Без назви',
                quantity,
                price,
                total
            ]);
        });

        sheet.addRow([]);

        // Накладні витрати та загальна сума
        const total = Number(estimate.total) || 0;
        const overheadPercentage = Number(estimate.overhead_percentage) || 0;
        const overheadAmount = (total * overheadPercentage) / 100;

        sheet.addRow(['Накладні витрати', `${overheadPercentage}%`, '', '', overheadAmount]);
        sheet.addRow(['Загальна сума', '', '', '', total]);

        // Стилі останніх рядків
        const lastRow1 = sheet.lastRow;
        lastRow1.eachCell(cell => cell.font = { bold: true });

        const lastRow2 = sheet.getRow(sheet.lastRow.number - 1);
        lastRow2.eachCell(cell => cell.font = { bold: true });

        // 📏 Автоматична ширина колонок
        sheet.columns.forEach((column) => {
            let maxLength = 10;
            column.eachCell({ includeEmpty: true }, (cell) => {
                const value = cell.value ? cell.value.toString() : '';
                maxLength = Math.max(maxLength, value.length + 2);
            });
            column.width = maxLength;
        });

        // Відправлення файлу
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=estimate-${estimate.id}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Excel помилка:', error.stack || error);
        res.status(500).send('Помилка генерації Excel');
    }
});

module.exports = router;
