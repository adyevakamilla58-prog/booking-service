import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const BASE_URL = '';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [cancelModalBooking, setCancelModalBooking] = useState(null);
    const [agreedToPolicy, setAgreedToPolicy] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelError, setCancelError] = useState('');
    const [showPolicyModal, setShowPolicyModal] = useState(false);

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

    const openCancelModal = (booking) => {
        setCancelModalBooking(booking);
        setAgreedToPolicy(false);
        setCancelError('');
    };

    const closeCancelModal = () => {
        if (isCancelling) return;
        setCancelModalBooking(null);
        setAgreedToPolicy(false);
        setCancelError('');
    };

    const handleConfirmCancel = async () => {
        if (!cancelModalBooking) return;
        setIsCancelling(true);
        setCancelError('');

        try {
            const token = localStorage.getItem('auth_token');
            await api.delete(`/bookings/${cancelModalBooking.id}`, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            setCancelModalBooking(null);
            fetchBookings();
        } catch (err) {
            setCancelError(err.response?.data?.error || 'Не удалось отменить бронирование. Попробуйте позже.');
        } finally {
            setIsCancelling(false);
        }
    };

    const handleConfirm = async (id) => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await api.post(`/bookings/${id}/pay`, {}, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {}
            });
            const paymentUrl = response.data?.payment_url || response.data?.confirmation_url || response.data?.url;
            if (paymentUrl) {
                window.location.href = paymentUrl;
            } else {
                fetchBookings();
            }
        } catch (err) {
            alert(err.response?.data?.error || err.response?.data?.message || 'Ошибка при создании платежа');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    if (loading) return <main><h1 className="page-title">Мои бронирования</h1><div style={{textAlign:'center', padding:'50px'}}>Загрузка...</div></main>;
    if (error) return <main><h1 className="page-title">Мои бронирования</h1><div style={{textAlign:'center', padding:'50px', color:'red'}}>{error}</div></main>;

    const isPaidBooking = cancelModalBooking?.status === 'confirmed';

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
                                {/*<p style={{margin: '0 0 5px 0'}}><strong>Гостей:</strong> {booking.persons}</p>*/}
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
                                        <button onClick={() => openCancelModal(booking)} className="btn" style={{background:'#d32f2f', color:'white'}}>
                                            Отменить бронь
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p style={{color: '#4caf50', fontWeight: '500', margin: 0}}>
                                            Бронирование подтверждено и оплачено.
                                        </p>
                                        <button onClick={() => openCancelModal(booking)} className="btn" style={{background:'#ff7f7f', color:'white'}}>
                                            Отменить бронь
                                        </button>
                                    </>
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

            {cancelModalBooking && (
                <div
                    onClick={closeCancelModal}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.55)',
                        backdropFilter: 'blur(3px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '16px'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: '#fff',
                            borderRadius: '14px',
                            maxWidth: '480px',
                            width: '100%',
                            padding: '28px',
                            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
                            position: 'relative'
                        }}
                    >
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px'}}>
                            <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '50%',
                                background: '#fdecea',
                                color: '#d32f2f',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '20px',
                                fontWeight: 'bold',
                                flexShrink: 0
                            }}>
                                !
                            </div>
                            <h3 style={{margin: 0, fontSize: '20px', color: '#1f2937'}}>
                                Отмена бронирования
                            </h3>
                        </div>

                        <div style={{
                            background: '#f8f9fa',
                            borderRadius: '10px',
                            padding: '14px 16px',
                            marginBottom: '16px',
                            fontSize: '14px',
                            color: '#374151',
                            lineHeight: '1.6'
                        }}>
                            <div><strong>Сфера:</strong> {cancelModalBooking.sphere?.name}</div>
                            <div><strong>Даты:</strong> {formatDate(cancelModalBooking.check_in)} — {formatDate(cancelModalBooking.check_out)}</div>
                            {cancelModalBooking.total_price && (
                                <div><strong>Сумма:</strong> {cancelModalBooking.total_price.toLocaleString('ru-RU')} ₽</div>
                            )}
                        </div>

                        {isPaidBooking ? (
                            <div style={{
                                background: '#fff5f5',
                                border: '1px solid #fecaca',
                                borderRadius: '10px',
                                padding: '14px 16px',
                                marginBottom: '18px',
                                fontSize: '14px',
                                color: '#991b1b',
                                lineHeight: '1.5'
                            }}>
                                <strong>Обратите внимание:</strong> при отмене оплаченного бронирования уплаченные денежные средства <strong>не возвращаются</strong> в соответствии с условиями невозвратного тарифа.
                            </div>
                        ) : (
                            <p style={{fontSize: '14px', color: '#4b5563', marginBottom: '18px', lineHeight: '1.5'}}>
                                Вы уверены, что хотите отменить это бронирование? Выбранные даты снова станут доступны для других гостей.
                            </p>
                        )}

                        <div style={{marginBottom: '18px', fontSize: '13px', color: '#4b5563'}}>
                            Ознакомьтесь с официальным документом:{' '}
                            <button
                                type="button"
                                onClick={() => setShowPolicyModal(true)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    color: 'var(--primary, #2e5a36)',
                                    textDecoration: 'underline',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    textAlign: 'left'
                                }}
                            >
                                Положение об условиях отмены бронирования и невозврата средств
                            </button>
                        </div>

                        {isPaidBooking && (
                            <label style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '10px',
                                fontSize: '13px',
                                color: '#374151',
                                marginBottom: '20px',
                                cursor: 'pointer',
                                lineHeight: '1.4'
                            }}>
                                <input
                                    type="checkbox"
                                    checked={agreedToPolicy}
                                    onChange={(e) => setAgreedToPolicy(e.target.checked)}
                                    style={{marginTop: '3px', width: '16px', height: '16px', cursor: 'pointer'}}
                                />
                                <span>
                                    Я ознакомлен(а) с условиями отмены бронирования и подтверждаю согласие с тем, что оплата не подлежит возврату.
                                </span>
                            </label>
                        )}

                        {cancelError && (
                            <p style={{color: '#d32f2f', fontSize: '13px', marginBottom: '14px'}}>
                                {cancelError}
                            </p>
                        )}

                        <div style={{display: 'flex', gap: '12px', justifyContent: 'flex-end'}}>
                            <button
                                type="button"
                                onClick={closeCancelModal}
                                disabled={isCancelling}
                                className="btn btn-outline"
                                style={{padding: '10px 18px'}}
                            >
                                Оставить бронь
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmCancel}
                                disabled={isCancelling || (isPaidBooking && !agreedToPolicy)}
                                className="btn"
                                style={{
                                    background: '#d32f2f',
                                    color: '#fff',
                                    padding: '10px 18px',
                                    opacity: (isCancelling || (isPaidBooking && !agreedToPolicy)) ? 0.5 : 1,
                                    cursor: (isCancelling || (isPaidBooking && !agreedToPolicy)) ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {isCancelling ? 'Отмена...' : 'Подтвердить отмену'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно официального документа */}
            {showPolicyModal && (
                <div
                    onClick={() => setShowPolicyModal(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.65)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1100,
                        padding: '16px'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            background: '#fff',
                            borderRadius: '14px',
                            maxWidth: '680px',
                            width: '100%',
                            maxHeight: '85vh',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.3)',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{
                            padding: '20px 24px',
                            borderBottom: '1px solid #e5e7eb',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <div style={{fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px'}}>
                                    Публичная оферта · Глэмпинг «Атмосфера»
                                </div>
                                <h3 style={{margin: '4px 0 0 0', fontSize: '18px', color: '#111827'}}>
                                    Положение о порядке бронирования и отмены
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPolicyModal(false)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '24px',
                                    color: '#6b7280',
                                    cursor: 'pointer',
                                    lineHeight: 1
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div style={{
                            padding: '24px',
                            overflowY: 'auto',
                            fontSize: '14px',
                            lineHeight: '1.7',
                            color: '#374151'
                        }}>
                            <p style={{textAlign: 'right', color: '#6b7280', fontSize: '13px', marginTop: 0}}>
                                Утверждено администрацией Глэмпинга «Атмосфера»<br />
                                Редакция от 01.01.2026 г.
                            </p>

                            <h4 style={{color: '#111827', marginBottom: '8px'}}>1. Общие положения</h4>
                            <p style={{marginTop: 0}}>
                                1.1. Настоящее Положение определяет условия бронирования, оплаты и отмены проживания в жилых сферах Глэмпинга «Атмосфера» (далее — Исполнитель) физическими лицами (далее — Заказчик).
                            </p>
                            <p>
                                1.2. Осуществляя оплату бронирования на сайте, Заказчик подтверждает полное и безоговорочное согласие с условиями настоящего Положения.
                            </p>

                            <h4 style={{color: '#111827', marginBottom: '8px'}}>2. Порядок отмены бронирования</h4>
                            <p style={{marginTop: 0}}>
                                2.1. Заказчик вправе в одностороннем порядке отказаться от оформленного бронирования в личном кабинете на сайте в разделе «Мои бронирования».
                            </p>
                            <p>
                                2.2. С момента подтверждения отмены бронирования в личном кабинете бронь аннулируется, а забронированные даты автоматически снимаются с резерва и открываются для других гостей.
                            </p>

                            <h4 style={{color: '#111827', marginBottom: '8px'}}>3. Условия невозврата денежных средств</h4>
                            <p style={{marginTop: 0}}>
                                3.1. Все бронирования на сайте Глэмпинга «Атмосфера» оформляются по <strong>невозвратному тарифу</strong>.
                            </p>
                            <p>
                                3.2. В случае отмены оплаченного бронирования по инициативе Заказчика, а также в случае незаезда или досрочного выезда, <strong>денежные средства, уплаченные за бронирование, возврату не подлежат</strong> и удерживаются Исполнителем в полном объёме в счёт компенсации фактических расходов на подготовку сферы и упущенного резерва дат.
                            </p>
                            <p>
                                3.3. Отмена неоплаченного бронирования (со статусом «Ожидает оплаты») производится без каких-либо финансовых удержаний.
                            </p>

                            <h4 style={{color: '#111827', marginBottom: '8px'}}>4. Заключительные положения</h4>
                            <p style={{marginTop: 0, marginBottom: 0}}>
                                4.1. При отмене бронирования уведомление автоматически фиксируется в системе учёта Исполнителя. По вопросам переноса дат в исключительных случаях Заказчик может обратиться к администрации Глэмпинга «Атмосфера» по контактному телефону, указанному на сайте.
                            </p>
                        </div>

                        <div style={{
                            padding: '16px 24px',
                            borderTop: '1px solid #e5e7eb',
                            display: 'flex',
                            justifyContent: 'flex-end'
                        }}>
                            <button
                                type="button"
                                onClick={() => setShowPolicyModal(false)}
                                className="btn btn-primary"
                                style={{padding: '10px 24px'}}
                            >
                                Понятно, закрыть
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
