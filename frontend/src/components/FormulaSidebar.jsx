import React, { useEffect, useState } from 'react';
import { Button, Input, List, message, Popconfirm, InputNumber, Space, Typography, Card } from 'antd';
import { PlusOutlined, DeleteOutlined, CalculatorOutlined, FunctionOutlined } from '@ant-design/icons';
import { getFormulas, createFormula, deleteFormula, evaluateFormula } from '../services/api';

const { Text, Title } = Typography;

const FormulaSidebar = () => {
    const [formulas, setFormulas] = useState([]);
    const [name, setName] = useState('');
    const [expression, setExpression] = useState('');
    const [inputs, setInputs] = useState({});
    const [results, setResults] = useState({});

    useEffect(() => {
        fetchFormulas();
    }, []);

    const fetchFormulas = async () => {
        try {
            const response = await getFormulas();
            setFormulas(response.data);
            window.dispatchEvent(new Event('formulaAdded'));
        } catch {
            message.error('Помилка завантаження формул');
        }
    };

    const handleAdd = async () => {
        if (!name || !expression) return;
        try {
            await createFormula({ name, expression });
            setName('');
            setExpression('');
            fetchFormulas();
            message.success('Формула додана');
        } catch {
            message.error('Помилка додавання');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteFormula(id);
            fetchFormulas();
            message.success('Формула видалена');
        } catch {
            message.error('Помилка видалення');
        }
    };

    const extractVariables = (expr) => {
        const matches = expr.match(/[a-zA-Z_]\w*/g);
        return [...new Set(matches)];
    };

    const handleInputChange = (formulaId, variable, value) => {
        setInputs((prev) => ({
            ...prev,
            [formulaId]: { ...prev[formulaId], [variable]: value }
        }));
    };

    const handleCalculate = async (formulaId, expression) => {
        const rawVars = inputs[formulaId] || {};
        const numericVars = {};

        for (const key in rawVars) {
            numericVars[key] = Number(rawVars[key]);
        }

        try {
            const response = await evaluateFormula({ formula: expression, variables: numericVars });
            setResults((prev) => ({ ...prev, [formulaId]: response.data.result }));
        } catch {
            message.error('Помилка обчислення формули');
        }
    };



    return (
        <Card
            style={{
                padding: 24,
                borderRadius: 12,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                maxWidth: 1200,
                margin: '0 auto',
                backgroundColor: '#fff',
            }}
        >
            <Title level={3} style={{ marginBottom: 24, display: 'flex', alignItems: 'center' }}>
                <FunctionOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                Мої формули
            </Title>

            <Input
                placeholder="Назва формули"
                value={name}
                onChange={(e) => setName(e.target.value)}
                size="large"
                style={{ marginBottom: 16, borderRadius: 8 }}
                allowClear
            />
            <Input
                placeholder="Формула (напр. A * B + 2)"
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                size="large"
                style={{ marginBottom: 16, borderRadius: 8 }}
                allowClear
            />
            <Button
                onClick={handleAdd}
                type="primary"
                block
                size="large"
                icon={<PlusOutlined />}
                style={{
                    borderRadius: 8,
                    backgroundColor: '#1890ff',
                    borderColor: '#1890ff',
                    transition: 'all 0.3s',
                }}
            >
                Додати формулу
            </Button>

            <List
                style={{
                    marginTop: 24,
                    backgroundColor: '#fafafa',
                    borderRadius: 8,
                    padding: 12,
                }}
                bordered
                dataSource={formulas}
                renderItem={(item) => {
                    const vars = extractVariables(item.expression);
                    return (
                        <List.Item
                            style={{
                                display: 'block',
                                padding: 16,
                                borderRadius: 8,
                                marginBottom: 8,
                                backgroundColor: '#fff',
                                transition: 'background-color 0.3s',
                            }}
                            actions={[
                                <Popconfirm
                                    title="Видалити формулу?"
                                    onConfirm={() => handleDelete(item.id)}
                                    key="delete"
                                    overlayStyle={{ borderRadius: 8 }}
                                >
                                    <Button
                                        type="link"
                                        danger
                                        icon={<DeleteOutlined />}
                                        style={{ color: '#ff4d4f' }}
                                    />
                                </Popconfirm>,
                            ]}
                        >
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text strong style={{ fontSize: 16 }}>{item.name}</Text>
                                    <Text code style={{ color: '#595959' }}>{item.expression}</Text>
                                </div>

                                {vars.map((v) => (
                                    <div key={v} style={{ display: 'flex', alignItems: 'center', marginTop: 12 }}>
                                        <Text style={{ width: 48, color: '#595959' }}>{v} =</Text>
                                        <InputNumber
                                            placeholder={v}
                                            value={inputs[item.id]?.[v]}
                                            onChange={(val) => handleInputChange(item.id, v, val)}
                                            style={{ flex: 1, borderRadius: 6 }}
                                        />
                                    </div>
                                ))}

                                <Button
                                    type="primary"
                                    size="small"
                                    onClick={() => handleCalculate(item.id, item.expression)}
                                    icon={<CalculatorOutlined />}
                                    style={{
                                        marginTop: 16,
                                        borderRadius: 6,
                                        backgroundColor: '#1890ff',
                                        borderColor: '#1890ff',
                                    }}
                                >
                                    Обчислити
                                </Button>

                                {results[item.id] !== undefined && (
                                    <div
                                        style={{
                                            marginTop: 16,
                                            padding: 12,
                                            backgroundColor: '#e6f7ff',
                                            borderRadius: 6,
                                        }}
                                    >
                                        <Text strong>
                                            Результат: <span style={{ color: '#1890ff' }}>{results[item.id]}</span>
                                        </Text>
                                    </div>
                                )}
                            </Space>
                        </List.Item>
                    );
                }}
            />
        </Card>
    );
};

export default FormulaSidebar;