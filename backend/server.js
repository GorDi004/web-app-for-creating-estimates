const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const app = express();
dotenv.config();

// app.use(cors());
app.use(cors({
    origin: 'http://localhost:3000',
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const estimatesRoutes = require('./routes/estimatesRoutes');
app.use('/api/estimates', estimatesRoutes);

// Тестовий маршрут
app.get('/', (req, res) => {
    res.send('Backend працює!');
});

const adminRoutes = require('./routes/adminRoutes');
app.use('/api', adminRoutes);

const catalogRoutes = require('./routes/catalogRoutes');
app.use('/api/catalogs', catalogRoutes);

const estimateItemRoutes = require('./routes/estimateItemRoutes');
app.use('/api/estimates', estimateItemRoutes);

const exportPdfRoutes = require('./routes/exportPdfRoutes');
app.use('/api', exportPdfRoutes);

const exportExcelRoutes = require('./routes/exportExcelRoutes');
app.use('/api', exportExcelRoutes);

const formulaRoutes = require('./routes/formulaRoutes');
app.use('/api', formulaRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
