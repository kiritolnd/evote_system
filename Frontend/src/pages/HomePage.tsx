import React, { useEffect, useMemo, useState } from 'react';
import styles from './HomePage.module.css';
import ElectionCard from '../components/ElectionCard/ElectionCard';
import Modal from '../components/common/Modal/Modal';
import CreateElectionForm from '../components/admin/CreateElectionForm';
import CreateCandidateForm from '../components/admin/CreateCandidateForm';
import LiveResultsModal from '../components/admin/LiveResultsModal';

type FilterState = 'all' | 'upcoming' | 'active' | 'closed';

interface Election {
  id: number;
  name: string;
  status: 'upcoming' | 'active' | 'closed';
  startDate: Date;
  endDate: Date;
}

const HomePage: React.FC = () => {
  const [filter, setFilter] = useState<FilterState>('all');
  const [query, setQuery] = useState('');
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createCandidateOpen, setCreateCandidateOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);

  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isAdmin = user?.role === 'ADMIN';

  const loadElections = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3000/elections');
      if (!res.ok) throw new Error('Error al obtener elecciones');
      const data = await res.json();
      const mapped = data.map((e: any) => ({
        id: e.id,
        name: e.name,
        status: e.status,
        startDate: new Date(e.date),
        endDate: new Date(e.date),
      }));
      setElections(mapped);
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadElections();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return elections.filter((e: Election) => {
      const matchesState = filter === 'all' ? true : e.status === filter;
      const matchesQuery = q === '' ? true : e.name.toLowerCase().includes(q);
      return matchesState && matchesQuery;
    });
  }, [filter, query, elections]);

  return (
    <div className={styles['home']}>
      <header className={styles['home__header']}>
        <h1>Elecciones</h1>
        <p>Listado de elecciones de ejemplo.</p>
      </header>

      <div className={styles['filters']}>
        <div className={styles['filters__buttons']} role="tablist">
          <button
            className={`${styles['filters__button']} ${filter === 'all' ? styles['filters__button--active'] : ''}`}
            onClick={() => setFilter('all')}
          >
            Todas
          </button>
          <button
            className={`${styles['filters__button']} ${filter === 'upcoming' ? styles['filters__button--active'] : ''}`}
            onClick={() => setFilter('upcoming')}
          >
            Próximas
          </button>
          <button
            className={`${styles['filters__button']} ${filter === 'active' ? styles['filters__button--active'] : ''}`}
            onClick={() => setFilter('active')}
          >
            Activas
          </button>
          <button
            className={`${styles['filters__button']} ${filter === 'closed' ? styles['filters__button--active'] : ''}`}
            onClick={() => setFilter('closed')}
          >
            Cerradas
          </button>
        </div>

        <div className={styles['filters__search']}>
          <input
            className={styles['filters__input']}
            placeholder="Buscar por nombre..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar elecciones"
          />
        </div>
      </div>

      {isAdmin && (
        <div style={{ margin: '0.75rem 0' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={styles['create__button']} onClick={() => setCreateOpen(true)}>
              Crear
            </button>
            <button className={styles['create__button']} onClick={() => setCreateCandidateOpen(true)}>
              Agregar Candidato
            </button>
            <button className={styles['create__button']} onClick={() => setLiveOpen(true)}>
              En Vivo
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div>Cargando elecciones...</div>
      ) : error ? (
        <div>Error: {error}</div>
      ) : (
        <section className={styles['grid']}>
          {filtered.map((e) => (
            <ElectionCard key={e.id} election={e} />
          ))}
        </section>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)}>
        <CreateElectionForm onClose={() => setCreateOpen(false)} onCreated={loadElections} />
      </Modal>
      <Modal isOpen={createCandidateOpen} onClose={() => setCreateCandidateOpen(false)}>
        <CreateCandidateForm onClose={() => setCreateCandidateOpen(false)} onCreated={loadElections} />
      </Modal>
      <Modal isOpen={liveOpen} onClose={() => setLiveOpen(false)}>
        <LiveResultsModal onClose={() => setLiveOpen(false)} />
      </Modal>
    </div>
  );
};

export default HomePage;