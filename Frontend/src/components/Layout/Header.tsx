import React, { useEffect, useState } from 'react';
import styles from './MainLayout.module.css';
import { useUI } from '../../contexts/UIContext';
import avatarSrc from '../../assets/iconavatar.png';

const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [logged, setLogged] = useState<boolean>(Boolean(localStorage.getItem('token')));
  const [menuOpen, setMenuOpen] = useState(false);

  const { openLogin } = useUI();

  useEffect(() => {
    const handler = () => setLogged(Boolean(localStorage.getItem('token')));
    window.addEventListener('authChanged', handler);
    return () => window.removeEventListener('authChanged', handler);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('authChanged'));
    setMenuOpen(false);
  };

  return (
    <header className={styles['layout__header']}>
      <div className={styles['layout__brand']}>eVote System</div>

      <nav
        className={`${styles['layout__nav']} ${open ? styles['layout__nav--open'] : ''}`}
        aria-label="Main navigation"
      >
        <a className={styles['layout__link']} href="/elections" onClick={() => setOpen(false)}>
          Elecciones
        </a>
        {!logged ? (
          <button
            className={styles['layout__login']}
            onClick={() => {
              setOpen(false);
              openLogin();
            }}
          >
            Ingresar
          </button>
        ) : (
          <div className={styles['layout__avatarWrap']}>
            <img
              src={avatarSrc}
              alt="avatar"
              className={styles['layout__avatar']}
              onClick={() => setMenuOpen((s) => !s)}
            />
            {menuOpen && (
              <div className={styles['layout__avatarMenu']}>
                <button className={styles['layout__avatarMenuItem']} onClick={logout}>
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </nav>

      <button
        className={styles['layout__toggle']}
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles['layout__hamburger']} />
      </button>
    </header>
  );
};

export default Header;
