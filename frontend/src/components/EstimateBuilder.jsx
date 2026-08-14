import React, { useEffect, useState } from 'react';
import { Select, InputNumber, Button, Typography, Space, Divider } from 'antd';
import API from '../services/api';

const { Option } = Select;
const { Title } = Typography;

const EstimateBuilder = ({ onAddItem }) => {
    const [catalogs, setCatalogs] = useState([]);
    const [selectedCatalogId, setSelectedCatalogId] = useState('');
    const [items, setItems] = useState([]);
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [customPrice, setCustomPrice] = useState(null);

    useEffect(() => {
        const fetchCatalogs = async () => {
            try {
                const res = await API.get('/api/catalogs');
                setCatalogs(res.data);
            } catch (err) {
                console.error('Помилка при завантаженні каталогів', err);
            }
        };
        fetchCatalogs();
    }, []);

    useEffect(() => {
        if (selectedCatalogId) {
            API.get(`/api/catalogs/${selectedCatalogId}/items`)
                .then((res) => setItems(res.data))
                .catch((err) => console.error('Помилка при завантаженні позицій', err));
        } else {
            setItems([]);
        }
        setSelectedItemId(null);
        setCustomPrice(null);
    }, [selectedCatalogId]);

    const handleAdd = () => {
        const selectedItem = items.find((i) => i.id === parseInt(selectedItemId));
        if (selectedItem && quantity > 0) {
            const price = customPrice !== null ? customPrice : selectedItem.price;
            onAddItem({
                ...selectedItem,
                quantity,
                custom_price: customPrice !== null ? Number(customPrice) : null,
                total: price * quantity,
            });
            setSelectedItemId(null);
            setQuantity(1);
            setCustomPrice(null);
        }
    };

    const selectedItem = items.find((i) => i.id === parseInt(selectedItemId));

    return (
        <div style={{ maxWidth: 600 }}>
            <Title level={4}>Додати позицію</Title>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div>
                    <label>Каталог:</label>
                    <Select
                        value={selectedCatalogId || undefined}
                        onChange={(value) => setSelectedCatalogId(value)}
                        placeholder="Оберіть каталог"
                        style={{ width: '100%' }}
                    >
                        {catalogs.map((cat) => (
                            <Option key={cat.id} value={cat.id}>
                                {cat.name}
                            </Option>
                        ))}
                    </Select>
                </div>

                {items.length > 0 && (
                    <>
                        <div>
                            <label>Пункт:</label>
                            <Select
                                value={selectedItemId || undefined}
                                onChange={(value) => {
                                    setSelectedItemId(Number(value));
                                    setCustomPrice(null);
                                }}
                                placeholder="Оберіть пункт"
                                style={{ width: '100%' }}
                            >
                                {items.map((item) => (
                                    <Option key={item.id} value={item.id}>
                                        {item.name} — {item.price} грн/{item.unit}
                                    </Option>
                                ))}
                            </Select>
                        </div>

                        {selectedItem && (
                            <div>
                                <label>Ціна (можна змінити):</label>
                                <InputNumber
                                    min={0}
                                    value={customPrice !== null ? customPrice : selectedItem.price}
                                    onChange={(value) => setCustomPrice(value)}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        )}

                        <div>
                            <label>Кількість:</label>
                            <InputNumber
                                min={1}
                                value={quantity}
                                onChange={(value) => setQuantity(value)}
                                style={{ width: '100%' }}
                            />
                        </div>

                        <Button type="primary" onClick={handleAdd} disabled={!selectedItemId}>
                            Додати
                        </Button>
                    </>
                )}
            </Space>

            <Divider />
        </div>
    );
};

export default EstimateBuilder;