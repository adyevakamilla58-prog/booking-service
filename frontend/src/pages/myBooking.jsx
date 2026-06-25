import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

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
            if (!token) {
                alert('Сессия истекла. Пожалуйста, войдите в аккаунт.');
                return;
            }
            
            await api.post(`/bookings/${id}/confirm`, {}, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            alert('Бронирование успешно подтверждено!');
            fetchBookings(); 
            
        } catch (err) {
            const serverError = err.response?.data?.error || 'Ошибка подтверждения';
            alert(serverError);
            console.error(err);
        }
    };

    if (loading) return (
        <main>
            <h1 className="page-title">Мои бронирования</h1>
            <div style={{textAlign:'center', padding:'50px'}}>Загрузка...</div>
        </main>
    );

    return (
        <main>
            <h1 className="page-title">Мои бронирования</h1>
            {error && <p style={{color:'red', textAlign:'center'}}>{error}</p>}

            <div className="grid" style={{gridTemplateColumns: '1fr'}}>
                {bookings.map(booking => (
                    <div key={booking.id} style={{
                        background:'white', 
                        padding:'20px', 
                        borderRadius:'8px', 
                        marginBottom:'15px', 
                        boxShadow: 'var(--shadow)',
                        borderLeft: booking.status === 'confirmed' ? '4px solid #4caf50' : '4px solid #ff9800'
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                            <h3 style={{margin: 0}}>{booking.sphere?.name}</h3>
                            
                            {/* Красивый индикатор статуса */}
                            <span style={{
                                padding: '5px 12px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                                background: booking.status === 'confirmed' ? '#e8f5e9' : '#fff3e0',
                                color: booking.status === 'confirmed' ? '#2e7d32' : '#ef6c00'
                            }}>
                                {booking.status === 'confirmed' ? 'Оплачено' : 'Ожидает оплаты'}
                            </span>
                        </div>

                        <p style={{color: '#666', marginBottom: '5px'}}>
                            <strong>Заезд:</strong> {booking.check_in} - <strong>Выезд:</strong> {booking.check_out}
                        </p>
                        {/* <p style={{color: '#666', marginBottom: '15px'}}>
                            <strong>Гостей:</strong> {booking.persons} чел.
                        </p> */}
                        
                        {/* Блок действий */}
                        <div style={{marginTop:'15px', display:'flex', gap:'10px', flexWrap: 'wrap'}}>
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
                ))}
                {bookings.length === 0 && (
                    <p style={{textAlign:'center', padding:'40px', color: '#888'}}>
                        У вас пока нет бронирований. <Link to="/rental" style={{color: 'var(--primary)'}}>Выберите сферу</Link>
                    </p>
                )}
            </div>
        </main>
    );
}