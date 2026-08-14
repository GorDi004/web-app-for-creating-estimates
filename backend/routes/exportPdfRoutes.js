const PDFDocument = require('pdfkit');
const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const { getEstimateWithItems } = require('../services/estimateService');

router.get('/export-pdf/:estimateId', async (req, res) => {
    try {
        const estimate = await getEstimateWithItems(req.params.estimateId);
        if (!estimate) return res.status(404).send('Кошторис не знайдено');

        const doc = new PDFDocument({ margin: 50 });
        doc.registerFont('Roboto', path.join(__dirname, '../fonts/Roboto-VariableFont_wdth,wght.ttf'));
        doc.font('Roboto');

        res.setHeader('Content-Disposition', `attachment; filename=estimate-${estimate.id}.pdf`);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Cache-Control', 'no-store');

        doc.pipe(res);

        // Логотип
        const logoPath = path.join(__dirname, '../public/logo.jpg');
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 45, { width: 50, height: 50 });
        }

        // Заголовок
        doc.fontSize(20).text(`Кошторис №${estimate.id}`, 0, 50, { align: 'center' });

        // Дата (форматування)
        const createdAt = new Date(estimate.created_at);
        const formattedDate = createdAt.toLocaleDateString('uk-UA', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
        doc.moveDown();
        doc.fontSize(12).text(`Дата створення: ${formattedDate}`, { align: 'center' });

        doc.moveDown(2);

        // Назва і опис
        doc.fontSize(14).text(`Назва: ${estimate.title}`, 50);
        doc.moveDown(0.5);
        doc.fontSize(12).text(`Опис: ${estimate.description || '-'}`, 50);

        doc.moveDown();

        // Таблиця позицій — колонки: № | Назва | Кількість | Ціна | Сума
        const tableTop = doc.y + 10;
        const itemNumberX = 50;
        const itemNameX = 80;
        const itemQtyX = 320;
        const itemPriceX = 390;
        const itemTotalX = 460;
        const rowHeight = 20;

        // Заголовок таблиці
        doc.fontSize(12).text('№', itemNumberX, tableTop, { bold: true });
        doc.text('Назва', itemNameX, tableTop);
        doc.text('Кількість', itemQtyX, tableTop);
        doc.text('Ціна', itemPriceX, tableTop);
        doc.text('Сума', itemTotalX, tableTop);

        // Лінія під заголовком
        doc.moveTo(itemNumberX, tableTop + 15)
            .lineTo(itemTotalX + 70, tableTop + 15)
            .stroke();

        // Позиції
        let y = tableTop + 20;

        if (!estimate.items || estimate.items.length === 0) {
            doc.text('Немає позицій', itemNumberX, y);
            y += rowHeight;
        } else {
            estimate.items.forEach((item, i) => {
                const rawPrice = item.custom_price ?? item.price ?? 0;
                const price = Number(rawPrice);
                const quantity = Number(item.quantity) || 0;
                const total = quantity * price;
                const name = item.name || 'Без назви';

                doc.text((i + 1).toString(), itemNumberX, y);
                doc.text(name, itemNameX, y, { width: 220 });
                doc.text(quantity.toString(), itemQtyX, y, { width: 50, align: 'right' });
                doc.text(price.toFixed(2), itemPriceX, y, { width: 60, align: 'right' });
                doc.text(total.toFixed(2), itemTotalX, y, { width: 60, align: 'right' });

                y += rowHeight;
            });
        }

        // Лінія внизу таблиці
        doc.moveTo(itemNumberX, y - 5)
            .lineTo(itemTotalX + 70, y - 5)
            .stroke();

        // Накладні витрати та загальна сума
        const total = Number(estimate.total) || 0;
        const overheadPercentage = Number(estimate.overhead_percentage) || 0;
        const overheadAmount = (total * overheadPercentage) / 100;

        y += 10;
        doc.fontSize(12).text(`Накладні витрати (${overheadPercentage}%): ${overheadAmount.toFixed(2)} грн`, 50, y, { align: 'right' }, 30);
        y += 30;
        doc.fontSize(14).text(`Загальна сума: ${total.toFixed(2)} грн`, 50, y, { align: 'right'}, 30);

        // Підписи внизу сторінки
        y += 70;
        const signatureX1 = 50;
        const signatureX2 = 350;
        const signatureY = y;

        doc.moveTo(signatureX1, signatureY)
            .lineTo(signatureX1 + 200, signatureY)
            .stroke();
        doc.text('Склав:', signatureX1, signatureY + 5);

        doc.moveTo(signatureX2, signatureY)
            .lineTo(signatureX2 + 200, signatureY)
            .stroke();
        doc.text('Затвердив:', signatureX2, signatureY + 5);

        // Рамка по краях сторінки
        const pageWidth = doc.page.width;
        const pageHeight = doc.page.height;
        const margin = 50;

        doc.lineWidth(1);
        doc.rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin).stroke();

        doc.end();

        doc.on('finish', () => {
            console.log(`PDF для кошторису ${estimate.id} успішно згенеровано.`);
        });

    } catch (error) {
        console.error('PDF помилка:', error.stack || error);
        res.status(500).send('Помилка генерації PDF');
    }
});

module.exports = router;
