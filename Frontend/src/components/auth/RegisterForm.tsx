import React, { useState } from 'react';
import styles from './RegisterForm.module.css';
import { useUI } from '../../contexts/UIContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RegisterForm: React.FC = () => {
  const { closeRegister, openLogin } = useUI();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Nombre requerido';
    if (!email.trim()) e.email = 'Email requerido';
    else if (!emailRegex.test(email)) e.email = 'Email inválido';
    if (!password) e.password = 'Contraseña requerida';
    if (!confirm) e.confirm = 'Confirmar contraseña';
    if (password && confirm && password !== confirm) e.confirm = 'Las contraseñas no coinciden';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      const res = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 409) {
          setErrors((prev) => ({ ...prev, email: data.message || 'Email ya registrado' }));
        } else {
          setServerError(data.message || 'Error del servidor');
        }
        return;
      }

      // éxito
      const data = await res.json().catch(() => ({}));
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user || {}));
        window.dispatchEvent(new Event('authChanged'));
      }
      closeRegister();
    } catch (err) {
      console.error(err);
      setServerError('No se pudo conectar al servidor');
    }
  };

  return (
    <form className={styles['register']} onSubmit={onSubmit} noValidate>
      <h2 className={styles['register__title']}>Registrarse</h2>

      <label className={styles['register__label']}>
        Nombre Completo
        <input
          className={styles['register__input']}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name && <span className={styles['register__error']}>{errors.name}</span>}
      </label>

      <label className={styles['register__label']}>
        Email
        <input
          className={styles['register__input']}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && <span className={styles['register__error']}>{errors.email}</span>}
      </label>

      <label className={styles['register__label']}>
        Contraseña
        <input
          className={styles['register__input']}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errors.password && <span className={styles['register__error']}>{errors.password}</span>}
      </label>

      <label className={styles['register__label']}>
        Confirmar Contraseña
        <input
          className={styles['register__input']}
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {errors.confirm && <span className={styles['register__error']}>{errors.confirm}</span>}
      </label>

      {serverError && <span className={styles['register__error']}>{serverError}</span>}
      <button className={styles['register__submit']} type="submit">
        Registrarse
      </button>

      <p className={styles['register__footer']}>
        ¿Ya tienes cuenta?{' '}
        <button
          type="button"
          className={styles['register__link']}
          onClick={() => {
            closeRegister();
            openLogin();
          }}
        >
          Ingresa aquí
        </button>
      </p>
    </form>
  );
};

export default RegisterForm;
