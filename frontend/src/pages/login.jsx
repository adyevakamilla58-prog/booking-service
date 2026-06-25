import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); 

        try {
            const response = await api.post('/login', { login, password });
            localStorage.setItem('auth_token', response.data.token);

            window.dispatchEvent(new Event('authChanged'));

            navigate('/');
        } catch (err) {
            if (err.response?.status === 422) {
                const messages = err.response.data.errors;
                setError(messages.login ? messages.login[0] : 'Ошибка валидации');
            } else {
                setError('Произошла ошибка сервера. Попробуйте позже.');
            }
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

                    {/* Показываем ошибку только если она есть */}
                    {error && (
                        <p className="error-msg" style={{ display: 'block', textAlign: 'center', marginBottom: '15px', color: '#d32f2f' }}>
                            {error}
                        </p>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                        Войти
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
                    Нет аккаунта? <Link to="/register" style={{ color: 'var(--primary)' }}>Зарегистрироваться</Link>
                </p>
            </div>
        </main>
    );
}