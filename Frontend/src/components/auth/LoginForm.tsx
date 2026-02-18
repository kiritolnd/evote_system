import React, { useState } from 'react';
import styles from './LoginForm.module.css';
import { useUI } from '../../contexts/UIContext';

const LoginForm: React.FC = () => {
  const { closeLogin, openRegister } = useUI();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: { email?: string; password?: string } = {};
    if (!email.trim()) e.email = 'Email requerido';
    if (!password.trim()) e.password = 'Contraseña requerida';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      const res = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setErrors({ email: 'Credenciales inválidas', password: ' ' });
        } else {
          setServerError(data.message || 'Error del servidor');
        }
        return;
      }

      const data = await res.json();
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user || {}));
        window.dispatchEvent(new Event('authChanged'));
      }
      closeLogin();
    } catch (err) {
      console.error(err);
      setServerError('No se pudo conectar al servidor');
    }
  };

  return (
    <form className={styles['login']} onSubmit={onSubmit} noValidate>
      <h2 className={styles['login__title']}>Ingresar</h2>

      <label className={styles['login__label']}>
        Email
        <input
          className={styles['login__input']}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && <span className={styles['login__error']}>{errors.email}</span>}
      </label>

      <label className={styles['login__label']}>
        Contraseña
        <input
          className={styles['login__input']}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errors.password && <span className={styles['login__error']}>{errors.password}</span>}
      </label>

      {serverError && <span className={styles['login__error']}>{serverError}</span>}
      <button className={styles['login__submit']} type="submit">
        Ingresar
      </button>

      <p className={styles['login__footer']}>
        ¿No tienes cuenta?{' '}
        <button
          type="button"
          className={styles['login__link']}
          onClick={() => {
            closeLogin();
            openRegister();
          }}
        >
          Regístrate aquí
        </button>
      </p>
    </form>
  );
};

export default LoginForm;
