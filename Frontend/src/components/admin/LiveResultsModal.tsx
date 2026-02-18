import React, { useEffect, useState } from 'react';
import styles from './Createcandidateform.module.css';
import ElectionResultsChart from './ElectionResultsChart';

interface Props {
  onClose: () => void;
}

const LiveResultsModal: React.FC<Props> = ({ onClose }) => {
  interface ElectionItem { id: number; name: string }
  const [elections, setElections] = useState<ElectionItem[]>([]);
  const [selected, setSelected] = useState<number | ''>('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:3000/elections');
        if (!res.ok) return;
        const data = await res.json();
        setElections(data.map((e: ElectionItem) => ({ id: e.id, name: e.name })));
      } catch (err) {
        console.error('Error loading elections:', err);
      }
    };
    load();
  }, []);

  return (
    <div className={styles['form']}>
      <p className={styles['form__title']}>Resultados en Vivo</p>
      <div className={styles['form__fields']}>
        <div className={styles['form__field']}>
          <select value={String(selected)} onChange={(e) => setSelected(Number(e.target.value) || '')}>
            <option value="">Seleccionar elección...</option>
            {elections.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <label>Elección</label>
        </div>

        {selected !== '' && <ElectionResultsChart electionId={Number(selected)} />}

        <div className={styles['form__actions']}>
          <button 
            type="button"
            className={`${styles['form__button']} ${styles['form__button--cancel']}`}
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiveResultsModal;