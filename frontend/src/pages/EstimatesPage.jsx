import React, { useEffect, useState } from 'react';
import {
    Typography,
    Input,
    Form,
    Button,
    message,
    List,
    Card,
    Space,
    Popconfirm,
    InputNumber,
    Table,
    Modal,
    Select
} from 'antd';
import { EditOutlined, FilePdfOutlined, FileExcelOutlined, DeleteOutlined, FileTextOutlined } from '@ant-design/icons';
import API from '../services/api';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const EstimatesPage = () => {
    const [estimates, setEstimates] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [estimateItems, setEstimateItems] = useState([]);
    const [overheadPercentage, setOverheadPercentage] = useState(0);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('newest');

    useEffect(() => {
        fetchEstimates();
    }, []);

    const fetchEstimates = async () => {
        try {
            const response = await API.get('/api/estimates');
            setEstimates(response.data);
        } catch (err) {
            message.error('Не вдалося завантажити кошториси');
        }
    };

    const fetchEstimateItems = async (estimateId) => {
        try {
            const response = await API.get(`/api/estimates/${estimateId}/items`);
            setEstimateItems(response.data);
        } catch (err) {
            message.error('Не вдалося завантажити позиції кошторису');
        }
    };

    const handleSubmit = async () => {
        if (!title || !description || estimateItems.length === 0) {
            message.warning('Заповніть усі поля та додайте хоча б одну позицію');
            return;
        }

        const calculatedTotal = estimateItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
        const calculatedOverhead = (calculatedTotal * overheadPercentage) / 100;
        const grandTotal = calculatedTotal + calculatedOverhead;

        setLoading(true);
        try {
            if (editId) {
                await API.put(`/api/estimates/${editId}`, {
                    title,
                    description,
                    total: grandTotal,
                    overhead_percentage: overheadPercentage,
                    overhead_amount: calculatedOverhead
                });

                for (let item of estimateItems) {
                    await API.put(`/api/estimates/items/${item.id}`, {
                        quantity: item.quantity,
                        custom_price: item.custom_price !== null ? item.custom_price : undefined
                    });
                }

                message.success('Кошторис оновлено');
            }

            resetForm();
            fetchEstimates();
            setIsModalVisible(false);
        } catch (err) {
            console.error(err);
            message.error('Помилка при збереженні кошторису');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setEditId(null);
        setEstimateItems([]);
        setOverheadPercentage(0);
        setIsModalVisible(false);
    };

    const handleEdit = async (estimate) => {
        const { id, title, description, overhead_percentage } = estimate;
        setTitle(title);
        setDescription(description);
        setEditId(id);
        setOverheadPercentage(overhead_percentage || 0);
        await fetchEstimateItems(id);
        setIsModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await API.delete(`/api/estimates/${id}`);
            message.success('Кошторис видалено');
            fetchEstimates();
        } catch (err) {
            message.error('Не вдалося видалити кошторис');
        }
    };

    const handleExportPdf = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/export-pdf/${id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Cache-Control': 'no-cache'
                },
                cache: 'no-store'
            });

            if (!response.ok) {
                throw new Error('Помилка при завантаженні PDF');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `estimate-${id}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            message.error('Не вдалося експортувати PDF');
        }
    };

    const handleExportExcel = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/export-excel/${id}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Cache-Control': 'no-cache'
                }
            });

            if (!response.ok) throw new Error('Помилка при завантаженні Excel');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `estimate-${id}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            message.error('Не вдалося експортувати Excel');
        }
    };

    const handleItemChange = (index, field, value) => {
        const updated = [...estimateItems];
        updated[index][field] = value;
        const quantity = updated[index].quantity || 0;
        const price = updated[index].custom_price !== null && updated[index].custom_price !== undefined ? updated[index].custom_price : updated[index].price || 0;
        updated[index].total = quantity * price;
        setEstimateItems(updated);
    };

    const filteredEstimates = estimates
        .filter((e) => e.title.toLowerCase().includes(searchTerm.toLowerCase()))
        .sort((a, b) => {
            const dateA = new Date(a.created_at);
            const dateB = new Date(b.created_at);
            return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
        });

    const columns = [
        {
            title: 'Назва',
            dataIndex: 'name',
            render: (text, record, index) => (
                <Input
                    value={text}
                    onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                />
            )
        },
        {
            title: 'Кількість',
            dataIndex: 'quantity',
            render: (val, _, idx) => (
                <InputNumber
                    min={0}
                    value={val}
                    onChange={(value) => handleItemChange(idx, 'quantity', value)}
                />
            )
        },
        {
            title: 'Ціна',
            render: (item, _, idx) => (
                <InputNumber
                    min={0}
                    value={item.custom_price !== null && item.custom_price !== undefined ? item.custom_price : item.price}
                    onChange={(value) => handleItemChange(idx, 'custom_price', value)}
                />
            )
        },
        {
            title: 'Сума',
            dataIndex: 'total',
            render: (val) => `${Number(val || 0).toFixed(2)} грн`
        }
    ];

    const calculatedTotal = estimateItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
    const calculatedOverhead = (calculatedTotal * overheadPercentage) / 100;
    const grandTotal = calculatedTotal + calculatedOverhead;

    return (
        <Card
            style={{ padding: 24, borderRadius: 12, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', maxWidth: 1500, margin: '24px auto', backgroundColor: '#fff' }}
        >
            <Title level={2} style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                <FileTextOutlined style={{ marginRight: 8, color: '#1890ff' }} /> Мої кошториси
            </Title>

            <Space style={{ marginBottom: 24 }} direction="horizontal">
                <Input
                    placeholder="Пошук за назвою"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: 250 }}
                    allowClear
                />
                <Select
                    value={sortOrder}
                    onChange={setSortOrder}
                    style={{ width: 180 }}
                >
                    <Option value="newest">Сортувати: Спочатку нові</Option>
                    <Option value="oldest">Сортувати: Спочатку старі</Option>
                </Select>
            </Space>

            <List
                dataSource={filteredEstimates}
                renderItem={(item) => {
                    const total = parseFloat(item.total) || 0;
                    return (
                        <List.Item>
                            <Card
                                title={
                                    <Title
                                        level={4}
                                        style={{
                                            margin: 0,
                                            whiteSpace: 'normal',
                                            wordBreak: 'break-word',
                                            maxWidth: '100%',
                                        }}
                                    >
                                        {item.title} — {total.toFixed(2)} грн
                                    </Title>
                                }
                                style={{
                                    width: '100%',
                                    borderRadius: 8,
                                    marginBottom: 16,
                                }}
                                actions={[
                                    <Button
                                        type="link"
                                        icon={<EditOutlined />}
                                        onClick={() => handleEdit(item)}
                                    >
                                        Редагувати
                                    </Button>,
                                    <Button
                                        type="link"
                                        icon={<FilePdfOutlined />}
                                        onClick={() => handleExportPdf(item.id)}
                                    >
                                        Експорт PDF
                                    </Button>,
                                    <Button
                                        type="link"
                                        icon={<FileExcelOutlined />}
                                        onClick={() => handleExportExcel(item.id)}
                                    >
                                        Експорт Excel
                                    </Button>,
                                    <Popconfirm
                                        title="Видалити кошторис?"
                                        onConfirm={() => handleDelete(item.id)}
                                        okText="Так"
                                        cancelText="Ні"
                                        overlayStyle={{ borderRadius: 8 }}
                                    >
                                        <Button
                                            type="link"
                                            danger
                                            icon={<DeleteOutlined />}
                                        >
                                            Видалити
                                        </Button>
                                    </Popconfirm>,
                                ]}
                            >
                                <Text type="secondary">{item.description}</Text>
                            </Card>
                        </List.Item>
                    );
                }}
            />

            <Modal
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
                        <EditOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                        Редагувати кошторис
                    </Title>
                }
                visible={isModalVisible}
                onOk={handleSubmit}
                onCancel={resetForm}
                footer={[
                    <Button key="cancel" onClick={resetForm}>
                        Скасувати
                    </Button>,
                    <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
                        Зберегти зміни
                    </Button>,
                ]}
                width={800}
                style={{ top: 20 }}
            >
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

                    <Form.Item label={<Text strong style={{ fontSize: 16 }}>Накладні витрати (%)</Text>}>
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

                    <Title level={5} style={{ marginTop: 16, marginBottom: 8 }}>
                        Сума без накладних: {Number.isFinite(calculatedTotal) ? calculatedTotal.toFixed(2) : '0.00'} грн
                    </Title>
                    <Title level={5} style={{ marginBottom: 8 }}>
                        Накладні витрати: {Number.isFinite(calculatedOverhead) ? calculatedOverhead.toFixed(2) : '0.00'} грн
                    </Title>
                    <Title level={4} style={{ marginBottom: 16 }}>
                        Фінальна сума: {Number.isFinite(grandTotal) ? grandTotal.toFixed(2) : '0.00'} грн
                    </Title>

                    <Title level={5} style={{ marginBottom: 8 }}>
                        Позиції кошторису
                    </Title>
                    <Table
                        columns={columns}
                        dataSource={estimateItems}
                        pagination={false}
                        rowKey="id"
                        bordered
                        style={{ marginBottom: 16 }}
                    />
                </Form>
            </Modal>
        </Card>
    );
};

export default EstimatesPage;