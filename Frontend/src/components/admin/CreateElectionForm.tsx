import React, { useState } from 'react';
import styles from './CreateElectionForm.module.css';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

const CreateElectionForm: React.FC<Props> = ({ onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<'upcoming' | 'active' | 'closed'>('upcoming');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Debes iniciar sesión como admin');
      return;
    }
    if (!name || !date) {
      setError('Nombre y fecha son requeridos');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3000/elections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
        body: JSON.stringify({ name, date, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Error status ${res.status}`);
      }
      onCreated();
      onClose();
    } catch (err) {
      console.error(err);
      setError((err as any)?.message || 'Error al crear elección');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles['form']}>
      <p className={styles['form__title']}>Crear Elección</p>
      
      <div className={styles['form__fields']}>
        <div className={styles['form__field']}>
          <input 
            type="text"
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required
          />
          <label>Nombre</label>
        </div>

        <div className={styles['form__field']}>
          <input 
            type="datetime-local" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
            required
          />
          <label>Fecha</label>
        </div>

        <div className={styles['form__field']}>
          <select value={status} onChange={(e) => setStatus(e.target.value as 'upcoming' | 'active' | 'closed')}>
            <option value="upcoming">Próxima</option>
            <option value="active">Activa</option>
            <option value="closed">Cerrada</option>
          </select>
          <label>Estado</label>
        </div>

        {error && <div className={styles['form__error']}>{error}</div>}

        <div className={styles['form__actions']}>
          <button type="submit" disabled={loading} className={styles['form__button']}>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            {loading ? 'Creando...' : 'Crear'}
          </button>
          <button 
            type="button" 
            onClick={onClose} 
            className={`${styles['form__button']} ${styles['form__button--cancel']}`}
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
};

export default CreateElectionForm;