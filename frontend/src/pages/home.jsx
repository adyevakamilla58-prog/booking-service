import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
    const [promotions, setPromotions] = useState([]);
    const [loadingPromos, setLoadingPromos] = useState(true);

    useEffect(() => {
        const fetchPromotions = async () => {
            try {
                const response = await api.get('/promotions');
                setPromotions(response.data);
            } catch (err) {
                console.error('Ошибка загрузки акций:', err);
            } finally {
                setLoadingPromos(false);
            }
        };
        fetchPromotions();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long'
        });
    };

    return (
        <main>
            <h1 className="page-title">О нас</h1>
            
            <section className="section" style={{ textAlign: 'center', marginBottom: '60px' }}>
                <img 
                    src="https://sweet-bear.42web.io/img/sphere-2/54_n.jpg"
                    alt="Глэмпинг Атмосфера" 
                    style={{
                        maxWidth: '400px',
                        width: '100%',
                        height: 'auto',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        marginBottom: '20px'
                    }} 
                />
                <p style={{ fontSize: '20px', fontStyle: 'italic', color: 'var(--light-text)', maxWidth: '800px', margin: '0 auto' }}>
                    «Природа без отказа от комфорта. Гламур в сердце дикой природы.»
                </p>
            </section>

            <section style={{ marginBottom: '40px' }}>
                <h2 style={{ marginBottom: '30px', color: 'var(--primary-dark)', textAlign: 'center' }}>Актуальные акции</h2>
                
                {loadingPromos ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>Загрузка акций...</div>
                ) : promotions.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--light-text)' }}>На данный момент активных акций нет. Следите за обновлениями!</p>
                ) : (
                    <div className="grid">
                        {promotions.map((promo) => (
                            <div key={promo.id} className="card" style={{ display: 'flex', flexDirection: 'column', border: '2px solid var(--primary)' }}>
                                <div className="card-body" style={{ flex: 1 }}>
                                    <h3 className="card-title" style={{ marginBottom: '10px' }}>{promo.title}</h3>
                                    
                                    <p style={{ 
                                        color: 'var(--primary)', 
                                        fontWeight: 'bold', 
                                        fontSize: '1.1rem',
                                        marginBottom: '15px' 
                                    }}>
                                        {promo.bonus_text || (promo.value ? `Выгода: ${promo.value}${promo.type === 'weekday_discount' ? '%' : ' ₽'}` : 'Специальное предложение')}
                                    </p>
                                    
                                    <p style={{ fontSize: '15px', color: 'var(--light-text)', lineHeight: '1.6', marginBottom: '20px' }}>
                                        {promo.description}
                                    </p>
                                    
                                    <p style={{ fontSize: '13px', color: '#888', fontStyle: 'italic' }}>
                                        Действует: с {formatDate(promo.starts_at)} по {formatDate(promo.ends_at)}
                                    </p>
                                </div>
                                
                                <div style={{ padding: '15px', borderTop: '1px solid #eee', background: 'var(--white)' }}>
                                    <Link to="/rental" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                                        Выбрать даты
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}