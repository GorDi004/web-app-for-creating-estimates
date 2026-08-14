import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Input, Button, Typography, message, Space } from 'antd';
import { CalculatorOutlined, FunctionOutlined } from '@ant-design/icons';
import { getFormulas } from '../services/api';

const { Title, Text } = Typography;

const FormulaCalculatorPage = () => {
    const { id } = useParams();
    const [formula, setFormula] = useState(null);
    const [variables, setVariables] = useState({});
    const [result, setResult] = useState(null);

    useEffect(() => {
        const fetchFormula = async () => {
            try {
                const response = await getFormulas();
                const found = response.data.find(f => f.id === parseInt(id));
                if (found) {
                    setFormula(found);
                } else {
                    message.error('Формулу не знайдено');
                }
            } catch (error) {
                console.error('Помилка завантаження формули:', error);
                message.error('Помилка завантаження формули');
            }
        };
        fetchFormula();
    }, [id]);

    const handleChange = (name, value) => {
        setVariables(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const calculate = () => {
        if (!formula) return;
        try {
            const expression = formula.expression;
            const filledExpression = expression
                .replace(/\b[a-zA-Z_]\w*\b/g, match => {
                    if (variables[match] === undefined) throw new Error(`Змінна ${match} не задана`);
                    return variables[match];
                })
                .replace(/\^/g, '**'); // ось ця заміна дозволяє підтримувати ^ у формулі

            const evalResult = eval(filledExpression);
            setResult(evalResult);
        } catch (error) {
            console.error('Помилка обчислення:', error);
            message.error('Помилка обчислення формули');
        }
    };

    if (!formula) return <Text>Завантаження...</Text>;

    const uniqueVariables = [...new Set(formula.expression.match(/\b[a-zA-Z_]\w*\b/g))];

    return (
        <Card
            style={{
                padding: 24,
                borderRadius: 12,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                maxWidth: 600,
                margin: '24px auto',
                backgroundColor: '#fff',
            }}
            title={
                <Title
                    level={3}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        margin: 0,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        maxWidth: '100%',
                    }}
                >
                    <FunctionOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                    Формула: {formula.name}
                </Title>
            }
        >
            <Space direction="vertical" style={{ width: '100%' }}>
                <Text strong style={{ fontSize: 16 }}>
                    Вираз: <Text code style={{ color: '#595959' }}>{formula.expression}</Text>
                </Text>

                {uniqueVariables.map((v, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
                        <Text style={{ width: 48, color: '#595959' }}>{v} =</Text>
                        <Input
                            type="number"
                            placeholder={v}
                            onChange={e => handleChange(v, e.target.value)}
                            size="large"
                            style={{
                                flex: 1,
                                borderRadius: 6,
                                maxWidth: 300,
                            }}
                            allowClear
                        />
                    </div>
                ))}

                <Button
                    type="primary"
                    size="large"
                    onClick={calculate}
                    icon={<FunctionOutlined />}
                    style={{
                        marginTop: 24,
                        borderRadius: 8,
                        backgroundColor: '#1890ff',
                        borderColor: '#1890ff',
                        transition: 'all 0.3s',
                    }}
                >
                    Обчислити
                </Button>

                {result !== null && (
                    <div
                        style={{
                            marginTop: 24,
                            padding: 12,
                            backgroundColor: '#e6f7ff',
                            borderRadius: 6,
                        }}
                    >
                        <Text strong style={{ fontSize: 16 }}>
                            Результат: <span style={{ color: '#1890ff' }}>{result}</span>
                        </Text>
                    </div>
                )}
            </Space>
        </Card>
    );
};

export default FormulaCalculatorPage;