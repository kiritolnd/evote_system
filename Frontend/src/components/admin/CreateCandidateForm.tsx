import React, { useEffect, useState } from 'react';
import styles from './Createcandidateform.module.css';

interface Props {
  onClose: () => void;
  onCreated?: () => void;
}

interface ElectionItem { id: number; name: string }

const CreateCandidateForm: React.FC<Props> = ({ onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [list, setList] = useState('');
  const [electionId, setElectionId] = useState<number | ''>('');
  const [elections, setElections] = useState<ElectionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:3000/elections');
        if (!res.ok) return;
          const data = await res.json();
          setElections(data.map((e: ElectionItem) => ({ id: e.id, name: e.name })));
      } catch (err) {
          console.error(err);
      }
    };
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !electionId) {
      setError('Nombre y elección son requeridos');
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch('http://localhost:3000/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
        body: JSON.stringify({ name, list, electionId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || `Error status ${res.status}`);
      } else {
        setName('');
        setList('');
        setElectionId('');
        onCreated?.();
        onClose();
      }
    } catch (err) {
      console.error(err);
      setError((err as any)?.message || 'Error al crear candidato');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className={styles['form']}>
      <p className={styles['form__title']}>Agregar Candidato</p>
      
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
            type="text"
            value={list} 
            onChange={(e) => setList(e.target.value)}
          />
          <label>Lista / Partido</label>
        </div>

        <div className={styles['form__field']}>
          <select 
            value={String(electionId)} 
            onChange={(e) => setElectionId(Number(e.target.value) || '')}
            required
          >
            <option value="">Seleccionar...</option>
            {elections.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <label>Elección</label>
        </div>

        {error && <div className={styles['form__error']}>{error}</div>}

        <div className={styles['form__actions']}>
          <button type="submit" disabled={loading} className={styles['form__button']}>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            {loading ? 'Creando...' : 'Agregar'}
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

export default CreateCandidateForm;