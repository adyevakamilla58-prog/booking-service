import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const BASE_URL = 'http://adyevaha.beget.tech';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await api.get('/bookings', {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            setBookings(response.data);
        } catch (err) {
            setError('Ошибка загрузки бронирований');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить бронирование?')) return;
        try {
            const token = localStorage.getItem('auth_token');
            await api.delete(`/bookings/${id}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка удаления');
        }
    };

    const handleConfirm = async (id) => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await api.post(`/bookings/${id}/confirm`, {}, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            if (response.data.payment_url) {
                window.location.href = response.data.payment_url;
            } else {
                fetchBookings();
            }
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка подтверждения');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    if (loading) return <main><h1 className="page-title">Мои бронирования</h1><div style={{textAlign:'center', padding:'50px'}}>Загрузка...</div></main>;
    if (error) return <main><h1 className="page-title">Мои бронирования</h1><div style={{textAlign:'center', padding:'50px', color:'red'}}>{error}</div></main>;

    return (
        <main>
            <h1 className="page-title">Мои бронирования</h1>
            <div className="bookings-list" style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                {bookings.map((booking) => {
                    const imgPath = booking.sphere?.['img-one'] || '';
                    const cleanPath = imgPath.replace(/^img\//, '');
                    const fullImageUrl = `${BASE_URL}/img/${cleanPath}`;

                    return (
                        <div key={booking.id} className="card booking-card" style={{display: 'flex', gap: '20px', padding: '20px', flexWrap: 'wrap'}}>
                            <img 
                                src={fullImageUrl} 
                                alt={booking.sphere?.name} 
                                style={{width: '200px', height: '130px', objectFit: 'cover', borderRadius: 'var(--radius)'}}
                            />
                            <div style={{flex: 1, minWidth: '250px'}}>
                                <h3 style={{margin: '0 0 10px 0'}}>{booking.sphere?.name}</h3>
                                <p style={{margin: '0 0 5px 0'}}><strong>Период:</strong> {formatDate(booking.check_in)} — {formatDate(booking.check_out)}</p>
                                <p style={{margin: '0 0 5px 0'}}><strong>Гостей:</strong> {booking.persons}</p>
                                <p style={{margin: '0 0 5px 0'}}><strong>Итоговая стоимость:</strong> {booking.total_price?.toLocaleString('ru-RU')} ₽</p>
                                <p style={{margin: '0'}}>
                                    <strong>Статус:</strong> {' '}
                                    <span style={{
                                        color: booking.status === 'confirmed' ? '#4caf50' : '#ff9800', 
                                        fontWeight: '600'
                                    }}>
                                        {booking.status === 'confirmed' ? 'Оплачено' : 'Ожидает оплаты'}
                                    </span>
                                </p>
                            </div>
                            <div style={{display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'center', minWidth: '200px'}}>
                                {booking.status === 'new' ? (
                                    <>
                                        <Link to={`/sphere/${booking.sphere?.slug}?edit=${booking.id}`} className="btn btn-outline">
                                            Редактировать
                                        </Link>
                                        <button onClick={() => handleConfirm(booking.id)} className="btn btn-primary">
                                            Подтвердить (Оплатить)
                                        </button>
                                        <button onClick={() => handleDelete(booking.id)} className="btn" style={{background:'#d32f2f', color:'white'}}>
                                            Удалить
                                        </button>
                                    </>
                                ) : (
                                    <p style={{color: '#4caf50', fontWeight: '500', margin: 0}}>
                                        Бронирование подтверждено и оплачено.
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
                {bookings.length === 0 && (
                    <p style={{textAlign:'center', padding:'40px', color: '#888'}}>
                        У вас пока нет бронирований. <Link to="/rental" style={{color: 'var(--primary)'}}>Выберите сферу</Link>
                    </p>
                )}
            </div>
        </main>
    );
}