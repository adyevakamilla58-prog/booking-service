import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Payment() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [bookingData, setBookingData] = useState({
        booking_id: '',
        sphere_name: '',
        check_in: '',
        check_out: '',
        persons: 1,
        price_per_night: 0,
        nights: 0,
        total_price: 0
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const bookingId = searchParams.get('booking_id');
        const sphereName = searchParams.get('sphere_name');
        const checkIn = searchParams.get('check_in');
        const checkOut = searchParams.get('check_out');
        const persons = parseInt(searchParams.get('persons')) || 1;
        const pricePerNight = parseFloat(searchParams.get('price_per_night')) || 0;

        if (!bookingId || !sphereName) {
            setError('Данные бронирования не найдены');
            return;
        }

        const nights = Math.ceil(
            (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)
        );

        setBookingData({
            booking_id: bookingId,
            sphere_name: sphereName,
            check_in: checkIn,
            check_out: checkOut,
            persons: persons,
            price_per_night: pricePerNight,
            nights: nights,
            total_price: nights * pricePerNight
        });
    }, [searchParams]);

    const handlePayment = async () => {
        setIsLoading(true);
        setError('');

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            const token = localStorage.getItem('auth_token');

            if (!token) {
                throw new Error('Сессия истекла. Пожалуйста, войдите в аккаунт снова.');
            }

            await api.post(`/bookings/${bookingData.booking_id}/confirm`, {}, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            setIsSuccess(true);

            setTimeout(() => {
                navigate('/my-bookings');
            }, 2000);
        } catch (err) {
            const serverError = err.response?.data?.error || err.message || 'Неизвестная ошибка';
            setError(`Ошибка оплаты: ${serverError}`);
            setIsLoading(false);
            console.error('Детали ошибки:', err);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (error && !bookingData.booking_id) {
        return (
            <main>
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <h2 style={{ color: 'red', marginBottom: '20px' }}>{error}</h2>
                    <Link to="/rental" className="btn btn-primary">
                        Вернуться к выбору сферы
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main>
            <h1 className="page-title">Оплата бронирования</h1>

            <div style={{
                maxWidth: '600px',
                margin: '0 auto'
            }}>

                <div style={{
                    background: 'var(--white)',
                    borderRadius: 'var(--radius)',
                    padding: '30px',
                    boxShadow: 'var(--shadow)'
                }}>
                    <h3 style={{ marginBottom: '25px', color: 'var(--primary-dark)', textAlign: 'center' }}>
                        Детали вашего бронирования
                    </h3>

                    <div style={{ borderBottom: '1px solid #eee', paddingBottom: '20px', marginBottom: '20px' }}>
                        <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Выбранная сфера</div>
                        <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary-dark)' }}>
                            {bookingData.sphere_name}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        <div>
                            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Дата заезда</div>
                            <div style={{ fontWeight: '500', fontSize: '16px' }}>{formatDate(bookingData.check_in)}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Дата выезда</div>
                            <div style={{ fontWeight: '500', fontSize: '16px' }}>{formatDate(bookingData.check_out)}</div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                        <div>
                            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Количество гостей</div>
                            <div style={{ fontWeight: '500', fontSize: '16px' }}>{bookingData.persons} чел.</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Длительность</div>
                            <div style={{ fontWeight: '500', fontSize: '16px' }}>{bookingData.nights} ночей</div>
                        </div>
                    </div>


                    <div style={{
                        background: '#f8f9fa',
                        borderRadius: '8px',
                        padding: '20px',
                        marginBottom: '25px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#666' }}>
                            <span>{bookingData.price_per_night.toLocaleString('ru-RU')} ₽ × {bookingData.nights} ночей</span>
                            <span>{bookingData.total_price.toLocaleString('ru-RU')} ₽</span>
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '22px',
                            fontWeight: 'bold',
                            color: 'var(--primary-dark)',
                            borderTop: '2px solid #dee2e6',
                            paddingTop: '15px',
                            marginTop: '10px'
                        }}>
                            <span>Итого к оплате:</span>
                            <span>{bookingData.total_price.toLocaleString('ru-RU')} ₽</span>
                        </div>
                    </div>

                    {error && (
                        <p style={{ color: 'red', textAlign: 'center', marginBottom: '15px', fontSize: '14px' }}>
                            {error}
                        </p>
                    )}

                    {isSuccess ? (
                        <div style={{ textAlign: 'center', padding: '20px 0' }}>
                            <div style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '50%',
                                background: '#4caf50',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 15px',
                                fontSize: '30px',
                                color: 'white'
                            }}>
                                ✓
                            </div>
                            <h3 style={{ color: '#4caf50', marginBottom: '10px' }}>Оплата прошла успешно!</h3>
                            <p style={{ color: '#666' }}>Перенаправляем в "Мои бронирования"...</p>
                        </div>
                    ) : (
                        <button
                            onClick={handlePayment}
                            className="btn btn-primary"
                            style={{
                                width: '100%',
                                padding: '16px',
                                fontSize: '18px',
                                fontWeight: 'bold',
                                opacity: isLoading ? 0.7 : 1,
                                cursor: isLoading ? 'not-allowed' : 'pointer'
                            }}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                    <span style={{
                                        display: 'inline-block',
                                        width: '20px',
                                        height: '20px',
                                        border: '3px solid white',
                                        borderTopColor: 'transparent',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite'
                                    }}></span>
                                    Обработка платежа...
                                </span>
                            ) : (
                                `Оплатить ${bookingData.total_price.toLocaleString('ru-RU')} ₽`
                            )}
                        </button>
                    )}

                    <div style={{
                        marginTop: '20px',
                        textAlign: 'center',
                        fontSize: '12px',
                        color: '#888'
                    }}>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </main>
    );
}