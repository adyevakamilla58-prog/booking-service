import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await api.post('/login', { 
                login: login.trim(), 
                password 
            });

            if (response.data.token) {
                localStorage.setItem('auth_token', response.data.token);
                window.dispatchEvent(new Event('authChanged'));
                
                // Переходим на главную
                navigate('/frontend/', { replace: true });
            }
        } catch (err) {
            console.error(err.response?.data);
            if (err.response?.status === 422 || err.response?.status === 401) {
                setError('Неверный логин или пароль');
            } else {
                setError('Ошибка сервера. Попробуйте позже.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main>
            <h1 className="page-title">Вход в личный кабинет</h1>
            <div className="form-box">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="login">Логин</label>
                        <input
                            type="text"
                            id="login"
                            value={login}
                            onChange={(e) => setLogin(e.target.value)}
                            placeholder="Введите ваш логин"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Пароль</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Введите пароль"
                            required
                        />
                    </div>

                    {error && (
                        <p style={{ color: '#d32f2f', textAlign: 'center', marginBottom: '15px' }}>
                            {error}
                        </p>
                    )}

                    <button 
                        type="submit" 
                        className="btn btn-primary" 
                        style={{ width: '100%', marginTop: '10px' }}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
                    Нет аккаунта? <Link to="/register" style={{ color: 'var(--primary)' }}>Зарегистрироваться</Link>
                </p>
            </div>
        </main>
    );
}