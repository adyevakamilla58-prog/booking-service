import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const BASE_URL = 'http://adyevaha.beget.tech';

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
                    src={`${BASE_URL}/img/sphere-2/54_n.jpg`}
                    alt="Глэмпинг Атмосфера" 
                    style={{
                        maxWidth: '400px',
                        width: '100%',
                        height: 'auto',
                        borderRadius: 'var(--radius)',
                        boxShadow: 'var(--shadow)',
                        marginBottom: '25px'
                    }}
                />
                <p style={{ fontSize: '18px', lineHeight: '1.8', color: 'var(--text)', maxWidth: '800px', margin: '0 auto' }}>
                    Добро пожаловать в глэмпинг «Атмосфера» — идеальное место для отдыха от городской суеты. 
                    Насладитесь комфортом современных купольных сфер среди нетронутой природы.
                </p>
            </section>

            <section className="section">
                <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>Акции и спецпредложения</h2>
                
                {loadingPromos ? (
                    <div style={{ textAlign: 'center', padding: '30px', color: '#888' }}>Загрузка акций...</div>
                ) : promotions.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#888' }}>На данный момент активных акций нет.</p>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '25px'
                    }}>
                        {promotions.map((promo) => (
                            <div key={promo.id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <div className="card-body" style={{ flex: '1 0 auto' }}>
                                    <h3 className="card-title" style={{ color: 'var(--primary)', marginBottom: '10px' }}>
                                        {promo.title}
                                    </h3>
                                    
                                    <p style={{ 
                                        fontWeight: '600', 
                                        color: 'var(--secondary)', 
                                        background: '#f0fdf4', 
                                        padding: '5px 10px', 
                                        borderRadius: '5px',
                                        display: 'inline-block',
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