import React, { useEffect, useState } from 'react';
import { Layout, Menu, Button } from 'antd';
import {
    UserOutlined,
    FileTextOutlined,
    PlusCircleOutlined,
    LogoutOutlined,
    CalculatorOutlined,
    FunctionOutlined,
} from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import API, { getFormulas } from '../services/api';

const { Header, Content, Footer, Sider } = Layout;

const MainLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [formulas, setFormulas] = useState([]);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        const fetchFormulas = async () => {
            try {
                const response = await getFormulas();
                setFormulas(response.data);
            } catch (error) {
                console.error('Помилка завантаження формул:', error);
            }
        };

        const fetchUserRole = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await API.get('/api/user-role', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const role = response.data.role;
                setUserRole(role);
                localStorage.setItem('role', role);
            } catch (error) {
                console.error('Помилка завантаження ролі:', error);
            }
        };


        const storedRole = localStorage.getItem('role');
        if (storedRole) {
            setUserRole(storedRole);
        } else {
            fetchUserRole();
        }

        fetchFormulas();

        const handleUpdate = () => fetchFormulas();
        window.addEventListener('formulaAdded', handleUpdate);

        return () => {
            window.removeEventListener('formulaAdded', handleUpdate);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const menuItems = [
        {
            key: '/estimates',
            icon: <FileTextOutlined />,
            label: 'Мої кошториси',
            onClick: () => navigate('/estimates'),
        },
        {
            key: '/create-estimate',
            icon: <PlusCircleOutlined />,
            label: 'Створити кошторис',
            onClick: () => navigate('/create-estimate'),
        },
        {
            key: '/calculator',
            icon: <CalculatorOutlined />,
            label: 'Калькулятор труб',
            onClick: () => navigate('/calculator'),
        },
        {
            key: '/formulas-group',
            icon: <FunctionOutlined />,
            label: 'Мої формули',
            children: [
                {
                    key: '/formulas',
                    label: 'Список формул',
                    onClick: () => navigate('/formulas'),
                },
                ...formulas.map((formula) => ({
                    key: `/formula/${formula.id}`,
                    label: formula.name,
                    onClick: () => navigate(`/formula/${formula.id}`),
                })),
            ],
        },
    ];

    if (userRole === 'admin') {
        menuItems.push({
            key: '/admin',
            icon: <UserOutlined />,
            label: 'Адмін-панель',
            onClick: () => navigate('/admin'),
        });
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider
                breakpoint="lg"
                collapsedWidth="0"
                style={{
                    background: '#001529',
                    borderRadius: 0,
                    boxShadow: '2px 0 8px rgba(0, 0, 0, 0.1)',
                }}
            >
                <div
                    style={{
                        height: 32,
                        margin: 16,
                        color: 'white',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                    }}
                >
                    Кошториси
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    items={menuItems}
                    selectedKeys={[location.pathname]}
                    onClick={({ key }) => navigate(key)}
                    style={{
                        borderRadius: 0,
                    }}
                    overflowedIndicator={<></>}
                />
            </Sider>

            <Layout>
                <Header
                    style={{
                        background: '#fff',
                        padding: '0 24px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    }}
                >
                    <Button
                        type="primary"
                        icon={<LogoutOutlined />}
                        onClick={handleLogout}
                        style={{ borderRadius: 6 }}
                    >
                        Вийти
                    </Button>
                </Header>

                <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
                    <div
                        style={{
                            padding: 24,
                            background: '#fff',
                            borderRadius: 12,
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        }}
                    >
                        <Outlet />
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', background: '#fff', boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.1)' }}>
                    © {new Date().getFullYear()} Вебдодаток для складання кошторисів
                </Footer>
            </Layout>
        </Layout>
    );
};

export default MainLayout;