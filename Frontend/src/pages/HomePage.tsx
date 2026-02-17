import React, { useEffect, useMemo, useState } from 'react';
import styles from './HomePage.module.css';
import ElectionCard from '../components/ElectionCard/ElectionCard';

type FilterState = 'all' | 'upcoming' | 'active' | 'closed';

interface Election {
  id: number;
  name: string;
  status: 'upcoming' | 'active' | 'closed';
  startDate: Date;
  endDate: Date;
}

type FilterState = 'all' | 'upcoming' | 'active' | 'closed';

const HomePage: React.FC = () => {
  const [filter, setFilter] = useState<FilterState>('all');
  const [query, setQuery] = useState('');
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch('http://localhost:3000/elections')
      .then((res) => {
        if (!res.ok) throw new Error('Error al obtener elecciones');
        return res.json();
      })
      .then((data) => {
        const mapped = data.map((e: any) => ({
          id: e.id,
          name: e.name,
          status: e.status,
          startDate: new Date(e.date),
          endDate: new Date(e.date),
        }));
        setElections(mapped);
      })
      .catch((err) => setError(err.message || 'Error'))
      .finally(() => setLoading(false));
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
    </div>
  );
};

export default HomePage;
