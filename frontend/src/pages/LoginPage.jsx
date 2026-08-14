import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, message, Row, Col } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import './LoginPage.css'; // Додайте цей CSS файл для стилів

const { Title, Text } = Typography;

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            setLoading(true);
            const res = await API.post('/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            message.success('Вхід успішний');
            navigate('/estimates');
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Невірні дані для входу';
            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterRedirect = () => {
        navigate('/register');
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <Title level={2} className="login-title">Вхід</Title>
                <Form
                    layout="vertical"
                    onFinish={handleLogin}
                    initialValues={{ email, password }}
                    className="login-form"
                >
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Введіть email' },
                            { type: 'email', message: 'Введіть коректний email' }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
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
                            className="login-button"
                        >
                            Увійти
                        </Button>
                    </Form.Item>

                    <Row justify="center">
                        <Col>
                            <Text>Ще немає акаунта? </Text>
                            <a href="#" onClick={handleRegisterRedirect} className="register-link">
                                Зареєструватися
                            </a>
                        </Col>
                    </Row>
                </Form>
            </div>
        </div>
    );
};

export default LoginPage;