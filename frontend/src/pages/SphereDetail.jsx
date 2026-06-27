import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

export default function SphereDetail() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [sphere, setSphere] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [bookingData, setBookingData] = useState({
        check_in: '',
        check_out: '',
        persons: 1
    });

    const [bookingError, setBookingError] = useState('');

    // === ИСПРАВЛЕННАЯ ФУНКЦИЯ ДЛЯ КАРТИНОК ===
    const BASE_URL = 'https://sweet-bear.42web.io';

    const formatImagePath = (path) => {
        if (!path) return '';
        let cleanPath = path.toString().replace(/['" ]/g, '').trim();
        if (cleanPath.startsWith('http')) return cleanPath;
        cleanPath = cleanPath.replace(/^img\//, '');
        return `${BASE_URL}/img/${cleanPath}`;
    };

    useEffect(() => {
        fetchSphere();
    }, [slug]);

    const fetchSphere = async () => {
        try {
            const response = await api.get(`/spheres/${slug}`);
            setSphere(response.data);

            const urlCheckIn = searchParams.get('check_in');
            const urlCheckOut = searchParams.get('check_out');

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);

            const dayAfter = new Date(tomorrow);
            dayAfter.setDate(dayAfter.getDate() + 1);

            setBookingData({
                check_in: urlCheckIn || tomorrow.toISOString().split('T')[0],
                check_out: urlCheckOut || dayAfter.toISOString().split('T')[0],
                persons: Math.min(2, response.data.persons || 1)
            });
        } catch (err) {
            setError('Сфера не найдена');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setBookingError('');

        if (!localStorage.getItem('auth_token')) {
            alert('Для бронирования необходимо войти в аккаунт');
            navigate('/login');
            return;
        }

        try {
            const response = await api.post('/bookings', {
                sphere_id: sphere.id,
                check_in: bookingData.check_in,
                check_out: bookingData.check_out,
                persons: bookingData.persons
            });

            const rawData = response.data;
            const bookingId = rawData?.booking?.id || rawData?.id || rawData?.data?.id;

            if (!bookingId) {
                setBookingError('Ошибка при получении ID бронирования');
                return;
            }

            const params = new URLSearchParams({
                booking_id: bookingId,
                sphere_name: sphere.name,
                check_in: bookingData.check_in,
                check_out: bookingData.check_out,
                persons: bookingData.persons,
                price_per_night: sphere.price
            });

            navigate(`/payment?${params.toString()}`);

        } catch (err) {
            setBookingError(err.response?.data?.error || 'Ошибка при создании бронирования');
        }
    };

    const handleDateChange = (field, value) => {
        setBookingData(prev => ({ ...prev, [field]: value }));
    };

    if (loading) return <main><div style={{ textAlign: 'center', padding: '50px' }}>Загрузка...</div></main>;

    if (error || !sphere) {
        return (
            <main>
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <h2 style={{ color: 'red', marginBottom: '20px' }}>{error}</h2>
                    <Link to="/rental" className="btn btn-primary">Вернуться к списку сфер</Link>
                </div>
            </main>
        );
    }

    return (
        <main>
            <h1 className="page-title">{sphere.name}</h1>

            <div className="sphere-gallery">
                <img
                    src={formatImagePath(sphere['img-one'])}
                    alt={sphere.name}
                    className="main-image"
                />

                <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: '10px' }}>
                    <img
                        src={formatImagePath(sphere['img-two'])}
                        alt="Фото 2"
                        className="small"
                    />
                    <img
                        src={formatImagePath(sphere['img-three'])}
                        alt="Фото 3"
                        className="small"
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '30px' }}>
                <img
                    src={formatImagePath(sphere['img-four'])}
                    alt="Фото 4"
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius)' }}
                />
                <img
                    src={formatImagePath(sphere['img-five'])}
                    alt="Фото 5"
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius)' }}
                />
            </div>

            <div className="sphere-info">
                <div className="info-item">
                    <div className="info-label">Вместимость</div>
                    <div className="info-value">{sphere.persons} чел.</div>
                </div>
                <div className="info-item">
                    <div className="info-label">Площадь</div>
                    <div className="info-value">{sphere.size} м²</div>
                </div>
                <div className="info-item">
                    <div className="info-label">Цена за сутки</div>
                    <div className="info-value">
                        {sphere.price ? sphere.price.toLocaleString('ru-RU') : 0} ₽
                    </div>
                </div>
            </div>

            <div className="section" style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)' }}>
                <h3 style={{ marginBottom: '15px' }}>Описание</h3>
                <p style={{ lineHeight: '1.8', color: 'var(--light-text)', marginBottom: '30px' }}>
                    {sphere.description}
                </p>

                <h3 style={{ marginBottom: '20px' }}>Забронировать сферу</h3>
                <form onSubmit={handleBooking} style={{ maxWidth: '500px' }}>
                    <div className="form-group">
                        <label>Дата заезда</label>
                        <input
                            type="date"
                            value={bookingData.check_in}
                            onChange={(e) => handleDateChange('check_in', e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Дата выезда</label>
                        <input
                            type="date"
                            value={bookingData.check_out}
                            onChange={(e) => handleDateChange('check_out', e.target.value)}
                            min={bookingData.check_in}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Количество гостей</label>
                        <input
                            type="number"
                            min="1"
                            max={sphere.persons}
                            value={bookingData.persons}
                            onChange={(e) => handleDateChange('persons', parseInt(e.target.value))}
                            required
                        />
                    </div>

                    {bookingError && <p style={{ color: 'red', marginBottom: '15px' }}>{bookingError}</p>}

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '10px', padding: '12px' }}
                    >
                        Подтвердить бронирование
                    </button>
                </form>
            </div>

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                <Link to="/rental" className="btn btn-outline">← Вернуться к списку сфер</Link>
            </div>
        </main>
    );
}