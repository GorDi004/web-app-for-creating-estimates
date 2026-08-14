import React, { useEffect, useState } from 'react';
import {
    Table,
    Input,
    Button,
    Typography,
    Spin,
    message,
    Popconfirm,
    Card,
    Form,
    Modal,
    Select,
    Space,
} from 'antd';
import API from '../services/api';

const { Title } = Typography;

const roleOptions = [
    { label: 'Користувач', value: 'user' },
    { label: 'Адмін', value: 'admin' },
];

// Мапа для перетворення цифр у надрядкові символи
const superscriptMap = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '.': '.',
};

// Функція для конвертації числової частини в надрядкові символи
const toSuperscript = (numberStr) => {
    return numberStr
        .split('')
        .map(char => superscriptMap[char] || char)
        .join('');
};

// Універсальна функція для форматування одиниць виміру
const formatUnit = (unit) => {
    if (!unit) return unit;
    // Регулярний вираз для розпізнавання основи та числової частини
    const regex = /^([^\d]+)(\d*\.?\d*)$/i;
    const match = unit.match(regex);
    if (!match) return unit;
    const [, base, numberPart] = match;
    if (!numberPart) return base;
    return `${base}${toSuperscript(numberPart)}`;
};

const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [addingForm] = Form.useForm();
    const [editingUser, setEditingUser] = useState(null);
    const [editForm] = Form.useForm();

    // Стан для catalogs
    const [catalogs, setCatalogs] = useState([]);
    const [addingCatalog, setAddingCatalog] = useState(false);
    const [editingCatalog, setEditingCatalog] = useState(null);
    const [catalogForm] = Form.useForm();

    // Стан для items
    const [items, setItems] = useState([]);
    const [addingItem, setAddingItem] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [itemForm] = Form.useForm();

    useEffect(() => {
        fetchUsers();
        fetchCatalogs();
        fetchItems();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await API.get('/api/users-estimates');
            setUsers(response.data);
        } catch (err) {
            message.error('Не вдалося завантажити користувачів');
        } finally {
            setLoading(false);
        }
    };

    const fetchCatalogs = async () => {
        try {
            const response = await API.get('/api/catalogs');
            setCatalogs(response.data);
        } catch (err) {
            message.error('Не вдалося завантажити каталоги');
        }
    };

    const fetchItems = async () => {
        try {
            const response = await API.get('/api/items');
            const formattedItems = response.data.map(item => ({
                ...item,
                unit: formatUnit(item.unit),
            }));
            setItems(formattedItems);
        } catch (err) {
            message.error('Не вдалося завантажити пункти');
        }
    };

    const deleteEstimate = async (estimateId) => {
        try {
            await API.delete(`/api/estimates/${estimateId}`);
            message.success('Кошторис видалено');
            fetchUsers();
        } catch {
            message.error('Не вдалося видалити кошторис');
        }
    };

    const deleteUser = async (userId) => {
        try {
            await API.delete(`/api/users/${userId}`);
            message.success('Користувача видалено');
            fetchUsers();
        } catch {
            message.error('Не вдалося видалити користувача');
        }
    };

    const onAddUserFinish = async (values) => {
        try {
            await API.post('/api/users', values);
            message.success('Користувача додано');
            addingForm.resetFields();
            fetchUsers();
        } catch (err) {
            message.error(err.response?.data?.message || 'Помилка при додаванні користувача');
        }
    };

    const mapRoleToValue = (roleFromApi) => {
        if (roleFromApi === 'admin' || roleFromApi === 'user') return roleFromApi;
        if (roleFromApi === 1) return 'admin';
        if (roleFromApi === 0) return 'user';
        return 'user';
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        editForm.setFieldsValue({
            username: user.username,
            email: user.email,
            role: mapRoleToValue(user.role),
        });
    };

    const handleEditSubmit = async () => {
        try {
            const values = await editForm.validateFields();
            await API.put(`/api/users/${editingUser.user_id}`, values);
            message.success('Користувача оновлено');
            setEditingUser(null);
            fetchUsers();
        } catch (err) {
            message.error('Помилка при редагуванні користувача');
        }
    };

    const handleAddCatalog = () => {
        setAddingCatalog(true);
    };

    const handleCatalogSubmit = async (values) => {
        try {
            await API.post('/api/catalogs', { name: values.name });
            message.success('Каталог додано');
            catalogForm.resetFields();
            setAddingCatalog(false);
            fetchCatalogs();
        } catch (err) {
            message.error('Помилка при додаванні каталогу');
        }
    };

    const handleEditCatalog = (catalog) => {
        setEditingCatalog(catalog);
        catalogForm.setFieldsValue({ name: catalog.name });
    };

    const handleUpdateCatalog = async () => {
        try {
            const values = await catalogForm.validateFields();
            await API.put(`/api/catalogs/${editingCatalog.id}`, values);
            message.success('Каталог оновлено');
            setEditingCatalog(null);
            fetchCatalogs();
        } catch (err) {
            message.error('Помилка при оновленні каталогу');
        }
    };

    const handleDeleteCatalog = async (id) => {
        try {
            await API.delete(`/api/catalogs/${id}`);
            message.success('Каталог видалено');
            fetchCatalogs();
            fetchItems();
        } catch (err) {
            message.error('Помилка при видаленні каталогу');
        }
    };

    const handleAddItem = () => {
        setAddingItem(true);
    };

    const handleItemSubmit = async (values) => {
        try {
            const formattedValues = {
                ...values,
                unit: formatUnit(values.unit),
            };
            await API.post('/api/items', formattedValues);
            message.success('Пункт додано');
            itemForm.resetFields();
            setAddingItem(false);
            fetchItems();
        } catch (err) {
            message.error('Помилка при додаванні пункту');
        }
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        itemForm.setFieldsValue({
            name: item.name,
            unit: item.unit,
            price: item.price,
            catalog_id: item.catalog_id,
        });
    };

    const handleUpdateItem = async () => {
        try {
            const values = await itemForm.validateFields();
            const formattedValues = {
                ...values,
                unit: formatUnit(values.unit),
            };
            await API.put(`/api/items/${editingItem.id}`, formattedValues);
            message.success('Пункт оновлено');
            setEditingItem(null);
            fetchItems();
        } catch (err) {
            message.error('Помилка при оновленні пункту');
        }
    };

    const handleDeleteItem = async (id) => {
        try {
            await API.delete(`/api/items/${id}`);
            message.success('Пункт видалено');
            fetchItems();
        } catch (err) {
            message.error('Помилка при видаленні пункту');
        }
    };

    const filteredUsers = users.filter((user) =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const userColumns = [
        { title: 'ID', dataIndex: 'user_id', key: 'user_id' },
        { title: 'Ім\'я користувача', dataIndex: 'username', key: 'username' },
        { title: 'Роль', dataIndex: 'role', key: 'role' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        {
            title: 'Кошториси',
            key: 'estimates',
            render: (_, record) => (
                <ul style={{ paddingLeft: 20 }}>
                    {record.estimates && record.estimates.length > 0 ? (
                        record.estimates.map((est) => (
                            <li key={est.id}>
                                <strong>{est.title}</strong> — {est.total} грн <br />
                                <em>{est.description}</em>
                                <br />
                                <Popconfirm
                                    title="Видалити цей кошторис?"
                                    onConfirm={() => deleteEstimate(est.id)}
                                    okText="Так"
                                    cancelText="Ні"
                                >
                                    <Button danger size="small">
                                        Видалити
                                    </Button>
                                </Popconfirm>
                            </li>
                        ))
                    ) : (
                        <em>Кошторисів немає</em>
                    )}
                </ul>
            ),
        },
        {
            title: 'Дії',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button size="small" onClick={() => handleEdit(record)}>
                        Редагувати
                    </Button>
                    <Popconfirm
                        title="Видалити користувача та всі його кошториси?"
                        onConfirm={() => deleteUser(record.user_id)}
                        okText="Так"
                        cancelText="Ні"
                    >
                        <Button danger size="small">
                            Видалити
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const catalogColumns = [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Назва', dataIndex: 'name', key: 'name' },
        {
            title: 'Дії',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button size="small" onClick={() => handleEditCatalog(record)}>
                        Редагувати
                    </Button>
                    <Popconfirm
                        title="Видалити каталог?"
                        onConfirm={() => handleDeleteCatalog(record.id)}
                        okText="Так"
                        cancelText="Ні"
                    >
                        <Button danger size="small">
                            Видалити
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const itemColumns = [
        { title: 'ID', dataIndex: 'id', key: 'id' },
        { title: 'Назва', dataIndex: 'name', key: 'name' },
        { title: 'Одиниця', dataIndex: 'unit', key: 'unit' },
        { title: 'Ціна', dataIndex: 'price', key: 'price' },
        { title: 'Каталог ID', dataIndex: 'catalog_id', key: 'catalog_id' },
        {
            title: 'Дії',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button size="small" onClick={() => handleEditItem(record)}>
                        Редагувати
                    </Button>
                    <Popconfirm
                        title="Видалити пункт?"
                        onConfirm={() => handleDeleteItem(record.id)}
                        okText="Так"
                        cancelText="Ні"
                    >
                        <Button danger size="small">
                            Видалити
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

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
                level={2}
                style={{
                    marginBottom: 16,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                    maxWidth: '100%',
                }}
            >
                Адмін-панель: користувачі та їх кошториси
            </Title>

            <Form
                form={addingForm}
                layout="inline"
                onFinish={onAddUserFinish}
                style={{ marginBottom: 24 }}
            >
                <Form.Item
                    name="username"
                    rules={[{ required: true, message: 'Введіть імʼя' }]}
                >
                    <Input placeholder="Імʼя" />
                </Form.Item>
                <Form.Item
                    name="email"
                    rules={[{ required: true, message: 'Введіть email' }]}
                >
                    <Input placeholder="Email" />
                </Form.Item>
                <Form.Item
                    name="password"
                    rules={[{ required: true, message: 'Введіть пароль' }]}
                >
                    <Input.Password placeholder="Пароль" />
                </Form.Item>
                <Form.Item
                    name="role"
                    rules={[{ required: true, message: 'Оберіть роль' }]}
                >
                    <Select
                        placeholder="Оберіть роль"
                        style={{ width: 150 }}
                        options={roleOptions}
                    />
                </Form.Item>
                <Form.Item>
                    <Button type="primary" htmlType="submit">
                        Додати
                    </Button>
                </Form.Item>
            </Form>

            <Input
                placeholder="Пошук користувача..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="large"
                style={{ width: 300, marginBottom: 16, borderRadius: 6 }}
                allowClear
            />

            {loading ? (
                <Spin style={{ display: 'block', margin: '0 auto' }} />
            ) : (
                <Table
                    columns={userColumns}
                    dataSource={filteredUsers}
                    rowKey="user_id"
                    pagination={false}
                    style={{ marginBottom: 24 }}
                />
            )}

            <Title level={3} style={{ marginTop: 24, marginBottom: 16 }}>
                Управління каталогами
            </Title>
            <Button
                type="primary"
                onClick={handleAddCatalog}
                style={{ marginBottom: 16 }}
            >
                Додати каталог
            </Button>
            <Table
                columns={catalogColumns}
                dataSource={catalogs}
                rowKey="id"
                pagination={false}
                style={{ marginBottom: 24 }}
            />
            <Modal
                visible={addingCatalog}
                title="Додати каталог"
                onCancel={() => setAddingCatalog(false)}
                onOk={() => catalogForm.submit()}
                okText="Додати"
                cancelText="Скасувати"
            >
                <Form form={catalogForm} onFinish={handleCatalogSubmit} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Назва"
                        rules={[{ required: true, message: 'Введіть назву' }]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
            <Modal
                visible={!!editingCatalog}
                title="Редагувати каталог"
                onCancel={() => setEditingCatalog(null)}
                onOk={handleUpdateCatalog}
                okText="Зберегти"
                cancelText="Скасувати"
            >
                <Form form={catalogForm} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Назва"
                        rules={[{ required: true, message: 'Введіть назву' }]}
                    >
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>

            <Title level={3} style={{ marginTop: 24, marginBottom: 16 }}>
                Управління пунктами
            </Title>
            <Button
                type="primary"
                onClick={handleAddItem}
                style={{ marginBottom: 16 }}
            >
                Додати пункт
            </Button>
            <Table
                columns={itemColumns}
                dataSource={items}
                rowKey="id"
                pagination={false}
            />
            <Modal
                visible={addingItem}
                title="Додати пункт"
                onCancel={() => setAddingItem(false)}
                onOk={() => itemForm.submit()}
                okText="Додати"
                cancelText="Скасувати"
            >
                <Form form={itemForm} onFinish={handleItemSubmit} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Назва"
                        rules={[{ required: true, message: 'Введіть назву' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="unit"
                        label="Одиниця"
                        rules={[
                            { required: true, message: 'Введіть одиницю' },
                            {
                                pattern: /^[^\d\s]+(\d*\.?\d*)?$/i,
                                message: 'Введіть коректну одиницю (наприклад, м2, л3.5)',
                            },
                        ]}
                    >
                        <Input placeholder="Наприклад, м2, л3.5, см²" />
                    </Form.Item>
                    <Form.Item
                        name="price"
                        label="Ціна"
                        rules={[{ required: true, message: 'Введіть ціну' }]}
                    >
                        <Input type="number" step="0.01" />
                    </Form.Item>
                    <Form.Item
                        name="catalog_id"
                        label="ID каталогу"
                        rules={[{ required: true, message: 'Виберіть каталог' }]}
                    >
                        <Select>
                            {catalogs.map((cat) => (
                                <Select.Option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
            <Modal
                visible={!!editingItem}
                title="Редагувати пункт"
                onCancel={() => setEditingItem(null)}
                onOk={handleUpdateItem}
                okText="Зберегти"
                cancelText="Скасувати"
            >
                <Form form={itemForm} layout="vertical">
                    <Form.Item
                        name="name"
                        label="Назва"
                        rules={[{ required: true, message: 'Введіть назву' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="unit"
                        label="Одиниця"
                        rules={[
                            { required: true, message: 'Введіть одиницю' },
                            {
                                pattern: /^[^\d\s]+(\d*\.?\d*)?$/i,
                                message: 'Введіть коректну одиницю (наприклад, м2, л3.5)',
                            },
                        ]}
                    >
                        <Input placeholder="Наприклад, м2, л3.5, см²" />
                    </Form.Item>
                    <Form.Item
                        name="price"
                        label="Ціна"
                        rules={[{ required: true, message: 'Введіть ціну' }]}
                    >
                        <Input type="number" step="0.01" />
                    </Form.Item>
                    <Form.Item
                        name="catalog_id"
                        label="ID каталогу"
                        rules={[{ required: true, message: 'Виберіть каталог' }]}
                    >
                        <Select>
                            {catalogs.map((cat) => (
                                <Select.Option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                visible={!!editingUser}
                title="Редагування користувача"
                onCancel={() => setEditingUser(null)}
                onOk={handleEditSubmit}
                okText="Зберегти"
                cancelText="Скасувати"
                destroyOnClose
            >
                <Form form={editForm} layout="vertical">
                    <Form.Item
                        name="username"
                        label="Імʼя"
                        rules={[{ required: true, message: 'Введіть імʼя' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[{ required: true, message: 'Введіть email' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="role"
                        label="Роль"
                        rules={[{ required: true, message: 'Оберіть роль' }]}
                    >
                        <Select options={roleOptions} />
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default AdminPanel;