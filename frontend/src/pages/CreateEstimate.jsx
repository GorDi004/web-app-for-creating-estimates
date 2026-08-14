    import React, { useState } from 'react';
    import { Input, Button, Typography, Table, Form, message, InputNumber, Card, Space } from 'antd';
    import { PlusCircleOutlined, PlusOutlined } from '@ant-design/icons';
    import EstimateBuilder from '../components/EstimateBuilder';
    import API from '../services/api';
    import { useNavigate } from 'react-router-dom';

    const { Title, Text } = Typography;
    const { TextArea } = Input;

    const CreateEstimate = () => {
        const [title, setTitle] = useState('');
        const [description, setDescription] = useState('');
        const [items, setItems] = useState([]);
        const [loading, setLoading] = useState(false);
        const [overheadPercentage, setOverheadPercentage] = useState(0);
        const [showOverheadInput, setShowOverheadInput] = useState(false);
        const navigate = useNavigate();

        const handleAddItem = (item) => {
            setItems([...items, item]);
        };

        const handleRemoveItem = (index) => {
            const updated = [...items];
            updated.splice(index, 1);
            setItems(updated);
        };

        const totalSum = items.reduce((sum, item) => sum + item.total, 0);
        const overheadAmount = (totalSum * overheadPercentage) / 100;
        const grandTotal = totalSum + overheadAmount;

        const handleSubmit = async () => {
            if (!title || items.length === 0) {
                message.warning('Введіть назву і хоча б одну позицію');
                return;
            }

            setLoading(true);
            try {
                const res = await API.post('/api/estimates', {
                    title,
                    description,
                    total: grandTotal,
                    overhead_percentage: overheadPercentage,
                    overhead_amount: overheadAmount
                });

                const estimateId = res.data.id;
                console.log('Створено кошторис з ID:', estimateId);

                for (let item of items) {
                    console.log('Відправляємо пункт:', item);
                    await API.post(`/api/estimates/${estimateId}/items`, {
                        item_id: item.id,
                        quantity: item.quantity,
                        custom_price: item.custom_price !== undefined && item.custom_price !== null ? item.custom_price : null
                    });
                }

                setTitle('');
                setDescription('');
                setItems([]);
                setOverheadPercentage(0);
                message.success('Кошторис успішно створено!');
                navigate('/api/estimates');
            } catch (err) {
                console.error('Помилка при створенні кошторису:', err);
                message.error('Помилка при створенні кошторису');
            } finally {
                setLoading(false);
            }
        };

        const columns = [
            {
                title: 'Назва',
                dataIndex: 'name',
            },
            {
                title: 'Ціна',
                render: (item) => item.type === 'overhead'
                    ? '—'
                    : `${item.custom_price !== null && item.custom_price !== undefined ? item.custom_price : item.price} грн`,
            },
            {
                title: 'Кількість',
                render: (item) => item.type === 'overhead' ? '—' : item.quantity,
            },
            {
                title: 'Сума',
                dataIndex: 'total',
                render: (total) => `${total.toFixed(2)} грн`,
            },
            {
                title: '',
                render: (_, __, idx) => (
                    <Button danger size="small" onClick={() => handleRemoveItem(idx)}>
                        Видалити
                    </Button>
                ),
            },
        ];

        const itemsWithOverhead = showOverheadInput && overheadPercentage > 0
            ? [...items, {
                id: 'overhead',
                name: 'Накладні витрати',
                total: overheadAmount,
                type: 'overhead'
            }]
            : items;

        return (
            <Card
                style={{
                    padding: 24,
                    borderRadius: 12,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    maxWidth: 1500,
                    margin: '24px auto',
                    backgroundColor: '#fff',
                }}
            >
                <Title
                    level={3}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: 24,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        maxWidth: '100%',
                    }}
                >
                    <PlusCircleOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                    Створити кошторис
                </Title>
                <Form layout="vertical">
                    <Form.Item label={<Text strong style={{ fontSize: 16 }}>Назва</Text>}>
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            size="large"
                            style={{ borderRadius: 6 }}
                            allowClear
                        />
                    </Form.Item>

                    <Form.Item label={<Text strong style={{ fontSize: 16 }}>Опис</Text>}>
                        <TextArea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            size="large"
                            style={{ borderRadius: 6 }}
                            allowClear
                        />
                    </Form.Item>
                </Form>

                {!showOverheadInput ? (
                    <Button
                        type="dashed"
                        onClick={() => setShowOverheadInput(true)}
                        icon={<PlusOutlined />}
                        style={{ marginTop: 16, borderRadius: 6 }}
                    >
                        Додати накладні витрати
                    </Button>
                ) : (
                    <Form.Item label={<Text strong style={{ fontSize: 16 }}>Накладні витрати (% від загальної суми)</Text>}>
                        <InputNumber
                            min={0}
                            max={100}
                            value={overheadPercentage}
                            onChange={(value) => setOverheadPercentage(value)}
                            size="large"
                            style={{ width: 180, borderRadius: 6 }}
                            addonAfter="%"
                        />
                    </Form.Item>
                )}

                <EstimateBuilder onAddItem={handleAddItem} />

                <Title
                    level={4}
                    style={{ marginTop: 24, marginBottom: 16 }}
                >
                    Обрані позиції
                </Title>
                <Table
                    dataSource={itemsWithOverhead}
                    columns={columns}
                    pagination={false}
                    rowKey={(item) => item.id || Math.random()}
                    style={{ marginBottom: 16 }}
                />

                <Title level={4} style={{ marginBottom: 8 }}>
                    Сума без накладних: {totalSum.toFixed(2)} грн
                </Title>
                {showOverheadInput && overheadPercentage > 0 && (
                    <Title level={5} style={{ marginBottom: 8 }}>
                        Накладні витрати: {overheadAmount.toFixed(2)} грн
                    </Title>
                )}
                <Title level={3} style={{ marginBottom: 24 }}>
                    Фінальна сума: {grandTotal.toFixed(2)} грн
                </Title>

                <Button
                    type="primary"
                    onClick={handleSubmit}
                    loading={loading}
                    size="large"
                    style={{
                        borderRadius: 8,
                        backgroundColor: '#1890ff',
                        borderColor: '#1890ff',
                        transition: 'all 0.3s',
                    }}
                >
                    Зберегти кошторис
                </Button>
            </Card>
        );
    };

    export default CreateEstimate;