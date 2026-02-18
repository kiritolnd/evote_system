import React, { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import styles from './ElectionResultsChart.module.css';

interface Props {
  electionId: number;
}

interface ResultItem { name: string; votes: number; percentage?: number }
interface ApiResult { candidateName: string; votes: number; percentage?: number }

const COLORS = [
  '#0088FE',
  '#00C49F',
  '#FFBB28',
  '#FF8042',
  '#845EC2',
  '#D65DB1',
  '#FF6F91',
  '#2C73D2',
  '#3498db',
  '#e74c3c',
];

const ElectionResultsChart: React.FC<Props> = ({ electionId }) => {
  const [data, setData] = useState<ResultItem[]>([]);
  const [title, setTitle] = useState('');
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`http://localhost:3000/elections/${electionId}/results?role=admin`, {
          headers: { 'x-auth-token': token || '' },
        });
        if (!res.ok) return;
        const j = await res.json();
        if (!mounted) return;
        setTitle(j.electionName || 'Resultados');
        const mapped: ResultItem[] = (j.results || []).map((r: ApiResult) => ({
          name: r.candidateName,
          votes: Number(r.votes) || 0,
          percentage: typeof r.percentage === 'number' ? r.percentage : undefined,
        }));
        setData(mapped);
      } catch (err) {
        console.error('Error fetching results:', err);
      }
    };

    load();
    const id = setInterval(load, 5000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [electionId]);

  if (!data || data.length === 0) {
    return <div className={styles['results__empty']}>No hay votos aún</div>;
  }

  return (
    <div className={styles['results']}>
      <h3 className={styles['results__title']}>{title}</h3>
      <div className={styles['results__chart']}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="votes"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => {
                const percentage = Math.round(entry.percentage || 0);
                return `${entry.name}: ${entry.votes} (${percentage}%)`;
              }}
              labelLine={true}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number | string, _name: string, props: { payload?: { percentage?: number; name?: string } }) => {
                const percentage = Math.round(props.payload?.percentage || 0);
                return [`${value} votos (${percentage}%)`, props.payload?.name];
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ElectionResultsChart;