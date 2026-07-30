import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const BACKEND_URL = 'http://adyevaha.beget.tech';

export default function Rental() {
    const [spheres, setSpheres] = useState([]);
    const [filteredSpheres, setFilteredSpheres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [searchPerformed, setSearchPerformed] = useState(false);

    useEffect(() => {
        fetchSpheres();
    }, []);

    const fetchSpheres = async () => {
        try {
            const response = await api.get('/spheres');
            setSpheres(response.data);
            setFilteredSpheres(response.data);
        } catch (err) {
            setError('Ошибка загрузки сфер');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (checkIn) {
            const date = new Date(checkIn);
            date.setDate(date.getDate() + 1);
            setCheckOut(date.toISOString().split('T')[0]);
        }
    }, [checkIn]);

    const handleSearch = async (e) => {
        e.preventDefault();
        setError(null);
        setSearchPerformed(true);

        if (!checkIn || !checkOut) {
            setError('Выберите даты заезда и выезда');
            return;
        }

        try {
            const response = await api.get('/spheres/check-availability', {
                params: {
                    check_in: checkIn,
                    check_out: checkOut
                }
            });

            setFilteredSpheres(response.data);

            if (response.data.length === 0) {
                setError('На выбранные даты нет свободных сфер');
            }
        } catch (err) {
            console.error(err);
            setError('Ошибка проверки доступности');
        }
    };

    const calculateNights = () => {
        if (!checkIn || !checkOut) return 0;
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    };

    const getNightsTitle = (number) => {
        const lastDigit = number % 10;
        const lastTwoDigits = number % 100;
        if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return `${number} ночей`;
        if (lastDigit === 1) return `${number} ночь`;
        if (lastDigit >= 2 && lastDigit <= 4) return `${number} ночи`;
        return `${number} ночей`;
    };

    if (loading) {
        return <main><h1 className="page-title">Аренда сферы</h1><div style={{ textAlign: 'center', padding: '50px' }}>Загрузка...</div></main>;
    }

    return (
        <main>
            <h1 className="page-title">Аренда сферы</h1>

            <section className="section" style={{ background: 'var(--white)', padding: '25px', borderRadius: 'var(--radius)', marginBottom: '30px' }}>
                <h3 style={{ marginBottom: '15px' }}>Выберите даты заезда и выезда</h3>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                        <label>Дата заезда</label>
                        <input 
                            type="date" 
                            value={checkIn} 
                            onChange={(e) => setCheckIn(e.target.value)} 
                            min={new Date().toISOString().split('T')[0]} 
                            required 
                        />
                    </div>
                    <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
                        <label>Дата выезда</label>
                        <input 
                            type="date" 
                            value={checkOut} 
                            onChange={(e) => setCheckOut(e.target.value)} 
                            min={checkIn} 
                            required 
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginBottom: '15px' }}>
                        Проверить наличие
                    </button>
                </form>
                {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
            </section>

            <div className="grid">
                {filteredSpheres.map((sphere) => {
                    const nights = calculateNights();
                    const totalPrice = nights > 0 ? sphere.price * nights : sphere.price;
                    
                    const imageFile = sphere['img-one'].startsWith('/') 
                        ? sphere['img-one'].slice(1) 
                        : sphere['img-one'];

                    const fullImageUrl = imageFile.startsWith('img/')
                        ? `${BACKEND_URL}/${imageFile}`
                        : `${BACKEND_URL}/img/${imageFile}`;

                    return (
                        <Link
                            to={searchPerformed ? `/sphere/${sphere.slug}?check_in=${checkIn}&check_out=${checkOut}` : `/sphere/${sphere.slug}`}
                            className="card"
                            key={sphere.id}
                        >
                            <img src={fullImageUrl} alt={sphere.name} />
                            
                            <div className="card-body">
                                <h3 className="card-title">{sphere.name}</h3>
                                <p className="card-price">
                                    {sphere.price.toLocaleString('ru-RU')} ₽ / сутки
                                    {nights > 0 && <><br />{totalPrice.toLocaleString('ru-RU')} ₽ за {getNightsTitle(nights)}</>}
                                </p>
                                <button className="btn btn-primary" style={{ width: '100%' }}>
                                    {searchPerformed ? 'Бронировать' : 'Подробнее'}
                                </button>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </main>
    );
}