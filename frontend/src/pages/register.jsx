import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
    const [formData, setFormData] = useState({
        name: '', surname: '', patronymic: '', login: '', email: '', password: '', password_confirmation: ''
    });
    const [errors, setErrors] = useState({}); 
    const [serverError, setServerError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: '' });
        }
    };

   const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');

    try {
        const response = await api.post('/register', formData);
        localStorage.setItem('auth_token', response.data.token);
        
        window.dispatchEvent(new Event('authChanged'));
        
        navigate('/');
    } catch (err) {
        if (err.response?.status === 422) {
            setErrors(err.response.data.errors);
        } else {
            setServerError('Ошибка сервера при регистрации');
        }
    }
};

    return (
        <main>
            <h1 className="page-title">Регистрация нового клиента</h1>
            <div className="form-box">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Имя *</label>
                        <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
                        {errors.name && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.name[0]}</small>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="surname">Фамилия *</label>
                        <input type="text" id="surname" name="surname" value={formData.surname} onChange={handleChange} required />
                        {errors.surname && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.surname[0]}</small>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="patronymic">Отчество</label>
                        <input type="text" id="patronymic" name="patronymic" value={formData.patronymic} onChange={handleChange} />
                    </div>

                    <div className="form-group">
                        <label htmlFor="login">Логин *</label>
                        <input type="text" id="login" name="login" value={formData.login} onChange={handleChange} required />
                        {errors.login && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.login[0]}</small>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
                        {errors.email && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.email[0]}</small>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Пароль *</label>
                        <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} minLength="8" required />
                        {errors.password && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.password[0]}</small>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password_confirmation">Повторите пароль *</label>
                        <input type="password" id="password_confirmation" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} required />
                        {errors.password_confirmation && <small className="error-msg" style={{display: 'block', color: '#d32f2f'}}>{errors.password_confirmation[0]}</small>}
                    </div>

                    <div className="form-group checkbox-group">
                        <input type="checkbox" id="rules" name="rules" required />
                        <label htmlFor="rules">Я согласен с правилами регистрации</label>
                    </div>

                    {serverError && <p className="error-msg" style={{ display: 'block', textAlign: 'center', marginBottom: '15px', color: '#d32f2f' }}>{serverError}</p>}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Зарегистрироваться</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '14px' }}>
                    Уже есть аккаунт? <Link to="/login" style={{ color: 'var(--primary)' }}>Войти</Link>
                </p>
            </div>
        </main>
    );
}