import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Layout() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                setUser(null);
                setLoading(false);
                return;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);

            const response = await api.get('/user', {
                signal: controller.signal
            });

            clearTimeout(timeoutId);
            setUser(response.data);
        } catch (err) {
            console.error('Auth error:', err);
            localStorage.removeItem('auth_token');
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        const handleAuthChange = () => checkAuth();
        window.addEventListener('authChanged', handleAuthChange);
        return () => window.removeEventListener('authChanged', handleAuthChange);
    }, []);

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('auth_token');
            setUser(null);
            navigate('/');
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <div style={{ fontSize: '20px' }}>Загрузка...</div>
            </div>
        );
    }

    return (
        <div className="app-wrapper">
            <header>
                <div className="header-inner">
                    <Link to="/" className="logo">
                        <img src="img/logo.png" alt="Логотип" />
                        Глэмпинг «Атмосфера»
                    </Link>

                    <nav>
                        <ul>
                            <li><Link to="/">О нас</Link></li>
                            <li><Link to="/rental">Аренда сферы</Link></li>
                            <li><Link to="/location">Где нас найти?</Link></li>
                            {user && (
                                <li><Link to="/my-bookings">Мои бронирования</Link></li>
                            )}
                            {user?.role === 'admin' && (
                                <li><Link to="/admin" style={{ color: '#d32f2f', fontWeight: '600' }}>Админка</Link></li>
                            )}
                        </ul>
                    </nav>

                    <div className="auth-btns">
                        {user ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <span style={{ color: 'var(--primary)', fontWeight: '500' }}>
                                    {user.name || user.login}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="btn btn-outline"
                                    style={{ padding: '6px 12px', fontSize: '14px' }}
                                >
                                    Выйти
                                </button>
                                <div style={{
                                    width: '35px',
                                    height: '35px',
                                    background: 'var(--primary)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontWeight: 'bold'
                                }}>
                                    {(user.name || user.login || 'U')[0].toUpperCase()}
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-outline">Вход</Link>
                                <Link to="/register" className="btn btn-primary">Регистрация</Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <Outlet />

            <footer>
                <p>© 2024 Глэмпинг «Атмосфера». Все права защищены.</p>
            </footer>
        </div>
    );
}
