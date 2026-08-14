const jwt = require('jsonwebtoken');
const secretKey = process.env.JWT_SECRET || 'your_secret_key';

module.exports = function (req, res, next) {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        console.log('authHeader відсутній');
        return res.status(401).json({ message: 'Немає токена, доступ заборонено' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        console.log('Токен відсутній у заголовку');
        return res.status(401).json({ message: 'Немає токена, доступ заборонено' });
    }

    console.log('Authorization header:', authHeader);
    console.log('Token:', token);

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
        console.log('Токен валідний, користувач:', user);
        req.user = user;
        next();
    } catch (error) {
        console.log('Недійсний токен:', error.message);
        return res.status(403).json({ message: 'Недійсний токен' });
    }
};
