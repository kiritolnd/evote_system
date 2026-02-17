import React from 'react';
import styles from './ElectionCard.module.css';
import type { Election } from '../../mocks/elections';
import { Link } from 'react-router-dom';

interface Props {
  election: Election;
}

const statusClass = (status: Election['status']) => {
  switch (status) {
    case 'active':
      return styles['card__status--active'];
    case 'upcoming':
      return styles['card__status--upcoming'];
    case 'closed':
    default:
      return styles['card__status--closed'];
  }
};

const ElectionCard: React.FC<Props> = ({ election }) => {
  return (
    <article className={styles['card']} aria-labelledby={`election-${election.id}`}>
      <div className={styles['card__header']}>
        <h3 id={`election-${election.id}`} className={styles['card__title']}>
          {election.name}
        </h3>
        <span className={`${styles['card__status']} ${statusClass(election.status)}`}>
          {election.status}
        </span>
      </div>

      <div className={styles['card__body']}>
        <div className={styles['card__dates']}>
          <time className={styles['card__date']} dateTime={election.startDate.toISOString()}>
            Inicio: {election.startDate.toLocaleDateString()}
          </time>
          <time className={styles['card__date']} dateTime={election.endDate.toISOString()}>
            Fin: {election.endDate.toLocaleDateString()}
          </time>
        </div>
      </div>

      <div className={styles['card__footer']}>
        <Link to={`/elections/${election.id}`}>
          <button className={styles['card__action']}>Ver detalles</button>
        </Link>
      </div>
    </article>
  );
};

export default ElectionCard;
