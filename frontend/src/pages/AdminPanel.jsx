import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function AdminPanel() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('spheres');
    const [spheres, setSpheres] = useState([]);
    const [loading, setLoading] = useState(true);

    // Модальное окно создания / редактирования (null = закрыто, { isNew: true } = создание)
    const [editingSphere, setEditingSphere] = useState(null);
    const [formData, setFormData] = useState({});
    const [photoSlots, setPhotoSlots] = useState([]);
    const [saving, setSaving] = useState(false);
    const [modalError, setModalError] = useState('');

    const [message, setMessage] = useState('');

    const formatImg = (path) => {
        if (!path) return '';
        let clean = path.toString().replace(/['" ]/g, '').trim();
        if (clean.startsWith('http') || clean.startsWith('blob:')) return clean;
        clean = clean.replace(/^img\//, '');
        return `/img/${clean}`;
    };

    useEffect(() => {
        checkAdminAndLoad();
    }, []);

    const checkAdminAndLoad = async () => {
        try {
            const userRes = await api.get('/user');
            if (userRes.data?.role !== 'admin') {
                navigate('/', { replace: true });
                return;
            }
            await fetchSpheres();
        } catch {
            navigate('/login', { replace: true });
        } finally {
            setLoading(false);
        }
    };

    const fetchSpheres = async () => {
        const res = await api.get('/admin/spheres');
        setSpheres(res.data);
    };

    const openCreate = () => {
        setEditingSphere({ isNew: true });
        setFormData({
            name: '',
            description: '',
            price: '',
            persons: 2,
            size: 25,
            is_active: true,
            is_promo: false,
        });
        setPhotoSlots([
            { id: `new-1-${Date.now()}`, existingPath: null, file: null, previewUrl: '' },
            { id: `new-2-${Date.now() + 1}`, existingPath: null, file: null, previewUrl: '' },
        ]);
        setMessage('');
        setModalError('');
    };

    const openEdit = (sphere) => {
        setEditingSphere(sphere);
        setFormData({
            name: sphere.name || '',
            description: sphere.description || '',
            price: sphere.price || 0,
            persons: sphere.persons || 1,
            size: sphere.size || 20,
            is_active: Boolean(sphere.is_active),
            is_promo: Boolean(sphere.is_promo),
        });

        const initialPaths = Array.isArray(sphere.gallery) && sphere.gallery.length > 0
            ? sphere.gallery
            : [sphere['img-one'], sphere['img-two'], sphere['img-three'], sphere['img-four'], sphere['img-five']].filter(Boolean);

        setPhotoSlots(
            initialPaths.map((path, idx) => ({
                id: `existing-${idx}-${Date.now()}`,
                existingPath: path,
                file: null,
                previewUrl: formatImg(path),
            }))
        );

        setMessage('');
        setModalError('');
    };

    const handleFileSelect = (index, file) => {
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        setPhotoSlots((prev) =>
            prev.map((slot, i) =>
                i === index
                    ? { ...slot, file, previewUrl: objectUrl }
                    : slot
            )
        );
        setModalError('');
    };

    const handleAddSlot = () => {
        setPhotoSlots((prev) => [
            ...prev,
            {
                id: `new-${Date.now()}-${Math.random()}`,
                existingPath: null,
                file: null,
                previewUrl: '',
            },
        ]);
    };

    const handleRemoveSlot = (index) => {
        setPhotoSlots((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setModalError('');

        const filledSlots = photoSlots.filter((s) => s.file || s.existingPath);
        if (filledSlots.length < 2) {
            setModalError('У сферы должно быть больше 1 фотографии (минимум 2).');
            return;
        }

        setSaving(true);
        setMessage('');

        try {
            const payload = new FormData();
            payload.append('name', formData.name);
            payload.append('description', formData.description);
            payload.append('price', formData.price);
            payload.append('persons', formData.persons);
            payload.append('size', formData.size);
            payload.append('is_active', formData.is_active ? '1' : '0');
            payload.append('is_promo', formData.is_promo ? '1' : '0');

            filledSlots.forEach((slot, idx) => {
                if (slot.file) {
                    payload.append(`new_photos[${idx}]`, slot.file);
                } else if (slot.existingPath) {
                    payload.append(`existing_photos[${idx}]`, slot.existingPath);
                }
            });

            if (editingSphere.isNew) {
                await api.post('/admin/spheres', payload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setMessage('Новая сфера добавлена');
            } else {
                await api.post(`/admin/spheres/${editingSphere.id}`, payload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setMessage('Изменения сохранены');
            }

            await fetchSpheres();
            setEditingSphere(null);
        } catch (err) {
            const validationErrors = err.response?.data?.errors;
            const firstErr = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
            setModalError(firstErr || err.response?.data?.message || 'Ошибка при сохранении');
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (sphere) => {
        try {
            const res = await api.patch(`/admin/spheres/${sphere.id}/toggle`);
            setMessage(res.data?.message || 'Статус обновлён');
            await fetchSpheres();
        } catch (err) {
            alert(err.response?.data?.message || 'Ошибка смены статуса');
        }
    };

    if (loading) {
        return <main><div style={{ textAlign: 'center', padding: '50px' }}>Проверка доступа...</div></main>;
    }

    const filledCount = photoSlots.filter((s) => s.file || s.existingPath).length;

    return (
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
            <h1 className="page-title" style={{ marginBottom: '25px' }}>Панель администратора</h1>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '25px', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        onClick={() => setActiveTab('spheres')}
                        className={activeTab === 'spheres' ? 'btn btn-primary' : 'btn btn-outline'}
                    >
                        Сферы ({spheres.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('promotions')}
                        className={activeTab === 'promotions' ? 'btn btn-primary' : 'btn btn-outline'}
                    >
                        Акции
                    </button>
                </div>

                {activeTab === 'spheres' && (
                    <button onClick={openCreate} className="btn btn-primary">
                        + Добавить сферу
                    </button>
                )}
            </div>

            {message && (
                <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px' }}>
                    {message}
                </div>
            )}

            {activeTab === 'spheres' && (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {spheres.map((sphere) => {
                        const count = Array.isArray(sphere.gallery) && sphere.gallery.length > 0
                            ? sphere.gallery.length
                            : [sphere['img-one'], sphere['img-two'], sphere['img-three'], sphere['img-four'], sphere['img-five']].filter(Boolean).length;

                        return (
                            <div
                                key={sphere.id}
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '20px',
                                    padding: '16px',
                                    flexWrap: 'wrap',
                                    opacity: sphere.is_active ? 1 : 0.72,
                                }}
                            >
                                <img
                                    src={formatImg(sphere['img-one'])}
                                    alt={sphere.name}
                                    style={{ width: '140px', height: '95px', objectFit: 'cover', borderRadius: '8px' }}
                                />
                                <div style={{ flex: 1, minWidth: '220px' }}>
                                    <h3 style={{ margin: '0 0 6px 0' }}>{sphere.name}</h3>
                                    <div style={{ fontSize: '14px', color: '#555' }}>
                                        Цена: <strong>{Number(sphere.price).toLocaleString('ru-RU')} ₽</strong> ·
                                        Мест: {sphere.persons} · Площадь: {sphere.size} м² · Фото: {count} шт.
                                    </div>
                                    <div style={{ fontSize: '13px', marginTop: '6px', color: sphere.is_active ? '#2e7d32' : '#d32f2f', fontWeight: '500' }}>
                                        {sphere.is_active ? '● Активна на сайте' : '● Неактивна (скрыта с сайта)'}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    <button
                                        onClick={() => handleToggleActive(sphere)}
                                        className="btn btn-outline"
                                        style={{ padding: '8px 14px', fontSize: '14px' }}
                                    >
                                        {sphere.is_active ? 'Скрыть' : 'Активировать'}
                                    </button>
                                    <button
                                        onClick={() => openEdit(sphere)}
                                        className="btn btn-primary"
                                        style={{ padding: '8px 14px', fontSize: '14px' }}
                                    >
                                        Редактировать
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'promotions' && (
                <div className="card" style={{ padding: '30px', textAlign: 'center', color: '#666' }}>
                    Раздел управления акциями подключим следующим шагом.
                </div>
            )}

            {/* Модальное окно создания / редактирования */}
            {editingSphere && (
                <div
                    onClick={() => !saving && setEditingSphere(null)}
                    style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, padding: '16px'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: '#fff', borderRadius: '12px', maxWidth: '680px',
                            width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '24px'
                        }}
                    >
                        <h2 style={{ marginTop: 0 }}>
                            {editingSphere.isNew ? 'Добавление новой сферы' : `Редактирование: ${editingSphere.name}`}
                        </h2>

                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label>Название сферы *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder=" "
                                    required
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                                <div className="form-group">
                                    <label>Цена (₽ / сутки) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Вместимость *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formData.persons}
                                        onChange={(e) => setFormData({ ...formData, persons: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Площадь (м²) *</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formData.size}
                                        onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Описание</label>
                                <textarea
                                    rows="4"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Описание..."
                                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '20px', marginBottom: '18px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                    />
                                    Показывать на сайте (активна)
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.is_promo}
                                        onChange={(e) => setFormData({ ...formData, is_promo: e.target.checked })}
                                    />
                                    Участвует в акциях
                                </label>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h4 style={{ margin: 0 }}>
                                    Фотографии сферы ({filledCount} шт., минимум 2)
                                </h4>
                                <button
                                    type="button"
                                    onClick={handleAddSlot}
                                    className="btn btn-outline"
                                    style={{ padding: '6px 12px', fontSize: '13px' }}
                                >
                                    + Добавить фото
                                </button>
                            </div>

                            <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
                                {photoSlots.map((slot, index) => (
                                    <div
                                        key={slot.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            border: slot.file ? '1px solid #2e7d32' : '1px solid #eee',
                                            background: slot.file ? '#f4fbf5' : '#fff',
                                            padding: '10px',
                                            borderRadius: '8px'
                                        }}
                                    >
                                        {slot.previewUrl ? (
                                            <img
                                                src={slot.previewUrl}
                                                alt={`Фото ${index + 1}`}
                                                style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
                                            />
                                        ) : (
                                            <div style={{
                                                width: '80px', height: '60px', borderRadius: '6px', background: '#f3f4f6',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#888', flexShrink: 0
                                            }}>
                                                Нет фото
                                            </div>
                                        )}

                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                                                {index === 0 ? 'Главное фото (1)' : `Фото ${index + 1}`}
                                                {slot.file && (
                                                    <span style={{ marginLeft: '8px', color: '#2e7d32', fontSize: '12px' }}>
                                                        Выбрано новое
                                                    </span>
                                                )}
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => handleFileSelect(index, e.target.files[0])}
                                            />
                                        </div>

                                        {photoSlots.length > 2 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveSlot(index)}
                                                style={{
                                                    background: '#fdecea', color: '#d32f2f', border: 'none',
                                                    borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '13px'
                                                }}
                                            >
                                                Удалить
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {modalError && (
                                <p style={{ color: '#d32f2f', marginBottom: '14px', fontSize: '14px' }}>
                                    {modalError}
                                </p>
                            )}

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setEditingSphere(null)} className="btn btn-outline" disabled={saving}>
                                    Отмена
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? 'Сохранение...' : (editingSphere.isNew ? 'Создать сферу' : 'Сохранить изменения')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}