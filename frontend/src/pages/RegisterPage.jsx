import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, message, Row, Col } from 'antd';
import { LockOutlined, UserOutlined, MailOutlined } from '@ant-design/icons';
import './RegisterPage.css'; // Додайте цей CSS файл для стилів

const { Title, Text } = Typography;

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async () => {
        try {
            setLoading(true);
            await API.post('/api/auth/register', { username, email, password });
            message.success('Реєстрація успішна! Перейдіть до входу.');
            navigate('/login');
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Помилка при реєстрації';
            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleLoginRedirect = () => {
        navigate('/api/login');
    };

    return (
        <div className="register-container">
            <div className="register-box">
                <Title level={2} className="register-title">Реєстрація</Title>
                <Form
                    layout="vertical"
                    onFinish={handleRegister}
                    initialValues={{ username, email, password }}
                    className="register-form"
                >
                    <Form.Item
                        label="Ім'я користувача"
                        name="username"
                        rules={[
                            { required: true, message: 'Введіть ім’я' },
                            { min: 3, message: 'Ім’я має містити щонайменше 3 символи' },
                            { max: 20, message: 'Ім’я не може перевищувати 20 символів' }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            value={username}
                            onChange={(e) => setUsername(e.target.value.trim())}
                            placeholder="Введіть ім’я"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Введіть email' },
                            { type: 'email', message: 'Введіть коректний email' }
                        ]}
                    >
                        <Input
                            prefix={<MailOutlined />}
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value.trim())}
                            placeholder="Введіть email"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Пароль"
                        name="password"
                        rules={[
                            { required: true, message: 'Введіть пароль' },
                            { min: 6, message: 'Пароль має містити щонайменше 6 символів' }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Введіть пароль"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                            className="register-button"
                        >
                            Зареєструватися
                        </Button>
                    </Form.Item>

                    <Row justify="center">
                        <Col>
                            <Text>Вже маєте акаунт? </Text>
                            <a href="#" onClick={handleLoginRedirect} className="login-link">
                                Увійти
                            </a>
                        </Col>
                    </Row>
                </Form>
            </div>
        </div>
    );
};

export default RegisterPage;