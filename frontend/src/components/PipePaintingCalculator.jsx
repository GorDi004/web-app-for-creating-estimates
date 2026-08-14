import React, { useState } from 'react';
import { Typography, InputNumber, Button, Result, Space, Card } from 'antd';
import { CalculatorOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const PipePaintingCalculator = () => {
    const [length, setLength] = useState(1); // в метрах
    const [diameter, setDiameter] = useState(0.1); // в метрах
    const [quantity, setQuantity] = useState(1);
    const [result, setResult] = useState(null);

    const calculate = () => {
        const pi = Math.PI;
        const surfaceAreaPerPipe = pi * diameter * length; // м²
        const totalArea = surfaceAreaPerPipe * quantity;
        setResult({ totalArea });
    };

    return (
        <div style={{ padding: 24, maxWidth: 600, margin: '0 auto' }}>
            <Title level={2} style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                <CalculatorOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                Калькулятор фарбування труб
            </Title>
            <Card
                style={{
                    padding: 24,
                    borderRadius: 12,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    backgroundColor: '#fff',
                }}
            >
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Text style={{ width: 140, color: '#595959' }}>Довжина труби (м):</Text>
                        <InputNumber
                            min={0.01}
                            step={0.1}
                            value={length}
                            onChange={setLength}
                            size="large"
                            style={{ flex: 1, borderRadius: 6 }}
                            allowClear
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Text style={{ width: 140, color: '#595959' }}>Діаметр труби (м):</Text>
                        <InputNumber
                            min={0.01}
                            step={0.01}
                            value={diameter}
                            onChange={setDiameter}
                            size="large"
                            style={{ flex: 1, borderRadius: 6 }}
                            allowClear
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Text style={{ width: 140, color: '#595959' }}>Кількість труб:</Text>
                        <InputNumber
                            min={1}
                            step={1}
                            value={quantity}
                            onChange={setQuantity}
                            size="large"
                            style={{ flex: 1, borderRadius: 6 }}
                            allowClear
                        />
                    </div>
                    <Button
                        type="primary"
                        size="large"
                        onClick={calculate}
                        icon={<CalculatorOutlined />}
                        style={{
                            borderRadius: 8,
                            backgroundColor: '#1890ff',
                            borderColor: '#1890ff',
                            transition: 'all 0.3s',
                        }}
                        block
                    >
                        Розрахувати
                    </Button>
                </Space>
            </Card>

            {result && (
                <Result
                    status="success"
                    title="Результати розрахунку"
                    style={{ marginTop: 24, borderRadius: 12, backgroundColor: '#e6f7ff', padding: 24 }}
                    extra={
                        <Title level={4} style={{ color: '#1890ff' }}>
                            Загальна площа: {result.totalArea.toFixed(2)} м²
                        </Title>
                    }
                />
            )}
        </div>
    );
};

export default PipePaintingCalculator;