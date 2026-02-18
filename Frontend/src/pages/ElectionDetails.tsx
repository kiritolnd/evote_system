import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import styles from './ElectionDetails.module.css';
import ElectionResultsChart from '../components/admin/ElectionResultsChart';

interface Election {
  id: number;
  name: string;
  status: string;
  startDate: string;
  endDate: string;
}

interface Candidate {
  id: number;
  name: string;
}

const colorForIndex = (i: number) => `hsl(${(i * 73) % 360} 80% 55%)`;

const ElectionDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [election, setElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [overlayText, setOverlayText] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!localStorage.getItem('token'));
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isAdmin = user?.role === 'ADMIN';
  const [newCandidateName, setNewCandidateName] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');

    const fetchData = async () => {
      try {
        const [eRes, cRes] = await Promise.all([
          fetch(`http://localhost:3000/elections/${id}`),
          fetch(`http://localhost:3000/candidates?electionId=${id}`),
        ]);

        if (!eRes.ok) throw new Error('No se encontró la elección');
        const eData = await eRes.json();

        if (!cRes.ok) throw new Error('Error al obtener candidatos');
        const cData = await cRes.json();

        setElection(eData);
        setCandidates(cData);
      } catch (err: any) {
        setError(err.message || 'Error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    const onAuth = () => setIsAuthenticated(!!localStorage.getItem('token'));
    window.addEventListener('authChanged', onAuth);
    return () => window.removeEventListener('authChanged', onAuth);
  }, []);

  if (loading) return <div className={styles['loading']}>Cargando...</div>;
  if (error) return <div className={styles['error']}>Error: {error}</div>;
  if (!election) return <div className={styles['error']}>Elección no encontrada</div>;

  return (
    <div className={styles['details']}>
      <header className={styles['details__header']}>
        <h1 className={styles['details__title']}>{election.name}</h1>
        <span className={styles['details__status']}>{election.status}</span>
      </header>

      <section className={styles['candidates']}>
        {isAdmin && election && (
          <ElectionResultsChart electionId={election.id} />
        )}
        {isAdmin && (
          <div style={{ marginBottom: 12 }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newCandidateName) return;
                const token = localStorage.getItem('token');
                try {
                  const res = await fetch('http://localhost:3000/candidates', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-auth-token': token || '',
                    },
                    body: JSON.stringify({ name: newCandidateName, electionId: election.id }),
                  });
                  if (!res.ok) {
                    const d = await res.json().catch(() => ({}));
                    setMessage(d.message || `Error status ${res.status}`);
                  } else {
                    setNewCandidateName('');
                    // recargar candidatos
                    const cRes = await fetch(`http://localhost:3000/candidates?electionId=${election.id}`);
                    if (cRes.ok) {
                      const cData = await cRes.json();
                      setCandidates(cData);
                    }
                  }
                } catch (err: any) {
                  setMessage('Error al crear candidato');
                }
              }}
            >
              <input placeholder="Nombre candidato" value={newCandidateName} onChange={(e) => setNewCandidateName(e.target.value)} />
              <button type="submit">Agregar candidato</button>
            </form>
          </div>
        )}
        {candidates.map((c, i) => {
          const isSelected = selectedCandidate === c.id;
          const canVote = election.status === 'active' && isAuthenticated;
          return (
            <div
              key={c.id}
              className={`${styles['candidate']} ${isSelected ? styles['candidate--selected'] : ''}`}>
              <div
                className={styles['candidate__color']}
                style={{ background: colorForIndex(i) }}
              />
              <div className={styles['candidate__name']}>{c.name}</div>
              <div className={styles['candidate__actions']}>
                {canVote ? (
                  <button
                    className={styles['candidate__vote']}
                    onClick={() => {
                      setMessage('');
                      setSelectedCandidate(c.id === selectedCandidate ? null : c.id);
                    }}
                    disabled={sending}
                  >
                    {isSelected ? 'Seleccionado' : 'Votar'}
                  </button>
                ) : (
                  <button className={styles['candidate__vote_disabled']} disabled>
                    {election.status !== 'active' ? 'No activo' : 'Ingresar para votar'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {candidates.length === 0 && <div>No hay candidatos cargados</div>}
      </section>

      {selectedCandidate !== null && (
        <section className={styles['send']}>
          <button
            className={styles['send__btn']}
            onClick={async () => {
              setMessage('');
              const token = localStorage.getItem('token');
              const userStr = localStorage.getItem('user');
              if (!token || !userStr) {
                setMessage('Debes iniciar sesión para enviar el voto');
                return;
              }

              const user = JSON.parse(userStr);
              const voterId = Number(user?.id);
              if (!voterId || Number.isNaN(voterId)) {
                setMessage('Id de usuario inválido. Vuelve a iniciar sesión.');
                setSending(false);
                return;
              }
              setSending(true);
              try {
                const res = await fetch('http://localhost:3000/votes', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token,
                  },
                  body: JSON.stringify({
                    voterId,
                    electionId: election.id,
                    candidateId: selectedCandidate,
                  }),
                });

                const data = await res.json().catch(() => ({}));
                const serverMsg = data.message || `Error al enviar voto (status ${res.status})`;
                if (!res.ok) {
                  // si el servidor indica que ya votó (o devuelve 409), mostrar overlay con mensaje claro
                  if (res.status === 409 || /ya ha votado|ya fue emitido|ya votado|ya votó|ya emit/i.test(serverMsg)) {
                    setOverlayText('Ya realizaste un voto en esta elección');
                    setOverlayVisible(true);
                  } else {
                    setMessage(serverMsg);
                  }
                } else {
                  // mostrar modal igual que el caso de 'ya votó' para mantener formato consistente
                  setOverlayText('Voto enviado correctamente');
                  setOverlayVisible(true);
                  setSelectedCandidate(null);
                  setMessage('');
                }
              } catch (err: any) {
                setMessage('No se pudo conectar con el servidor');
              } finally {
                setSending(false);
              }
            }}
            disabled={sending}
          >
            {sending ? 'Enviando...' : 'Enviar voto'}
          </button>
          {message && <div className={styles['send__msg']}>{message}</div>}
        </section>
      )}

      {overlayVisible && (
        <div className={styles['overlay']} onClick={() => setOverlayVisible(false)}>
          <div className={styles['overlay__card']} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles['overlay__title']}>Información</h3>
            <div className={styles['overlay__text']}>{overlayText}</div>
            <button className={styles['overlay__close']} onClick={() => setOverlayVisible(false)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ElectionDetails;