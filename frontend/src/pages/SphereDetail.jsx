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

    const [phone, setPhone] = useState('');

    const [bookingData, setBookingData] = useState({
        check_in: '',
        check_out: '',
        persons: 1
    });

    const [bookingError, setBookingError] = useState('');

    const BASE_URL = '';

    const formatImagePath = (path) => {
        if (!path) return '';
        let cleanPath = path.toString().replace(/['" ]/g, '').trim();
        if (cleanPath.startsWith('http')) return cleanPath;
        cleanPath = cleanPath.replace(/^img\//, '');
        return `${BASE_URL}/img/${cleanPath}`;
    };

    const formatPhone = (value) => {
        let digits = value.replace(/\D/g, '');
        if (!digits) return '';

        if (digits[0] === '8') {
            digits = '7' + digits.slice(1);
        } else if (digits[0] !== '7') {
            digits = '7' + digits;
        }

        digits = digits.slice(0, 11);

        let result = '+7';
        if (digits.length > 1) {
            result += ' (' + digits.slice(1, 4);
        }
        if (digits.length > 4) {
            result += ') ' + digits.slice(4, 7);
        }
        if (digits.length > 7) {
            result += '-' + digits.slice(7, 9);
        }
        if (digits.length > 9) {
            result += '-' + digits.slice(9, 11);
        }
        return result;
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

        const token = localStorage.getItem('auth_token');
        if (!token) {
            alert('Для бронирования необходимо войти в аккаунт');
            navigate('/login');
            return;
        }

        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length !== 11) {
            setBookingError('Введите номер телефона полностью (11 цифр)');
            return;
        }

        try {
            const response = await api.post('/bookings', {
                sphere_id: sphere.id,
                check_in: bookingData.check_in,
                check_out: bookingData.check_out,
                persons: bookingData.persons,
                phone: phone,
            }, {
                headers: { Authorization: `Bearer ${token}` }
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
            const validationErrors = err.response?.data?.errors;
            const firstValidationError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
            setBookingError(
                firstValidationError ||
                err.response?.data?.error ||
                err.response?.data?.message ||
                'Ошибка при создании бронирования'
            );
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

    const photos = Array.isArray(sphere.gallery) && sphere.gallery.length > 0
        ? sphere.gallery
        : [sphere['img-one'], sphere['img-two'], sphere['img-three'], sphere['img-four'], sphere['img-five']].filter(Boolean);

    return (
        <main>
            <h1 className="page-title">{sphere.name}</h1>

            <div className="sphere-gallery">
                {photos[0] && (
                    <img
                        src={formatImagePath(photos[0])}
                        alt={sphere.name}
                        className="main-image"
                    />
                )}

                {photos.length > 1 && (
                    <div style={{ display: 'grid', gridTemplateRows: photos[2] ? '1fr 1fr' : '1fr', gap: '10px' }}>
                        <img
                            src={formatImagePath(photos[1])}
                            alt="Фото 2"
                            className="small"
                        />
                        {photos[2] && (
                            <img
                                src={formatImagePath(photos[2])}
                                alt="Фото 3"
                                className="small"
                            />
                        )}
                    </div>
                )}
            </div>

            {photos.length > 3 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '10px', marginBottom: '30px' }}>
                    {photos.slice(3).map((img, idx) => (
                        <img
                            key={idx}
                            src={formatImagePath(img)}
                            alt={`Фото ${idx + 4}`}
                            style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius)' }}
                        />
                    ))}
                </div>
            )}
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
                        <label htmlFor="phone">Телефон для связи *</label>
                        <input
                            type="tel"
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(formatPhone(e.target.value))}
                            placeholder="+7 (999) 123-45-67"
                            maxLength={18}
                            required
                        />
                    </div>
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
