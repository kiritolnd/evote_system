export type ElectionStatus = 'upcoming' | 'active' | 'closed';

export interface Election {
  id: number;
  name: string;
  startDate: Date;
  endDate: Date;
  status: ElectionStatus;
}

export const mockElections: Election[] = [
  {
    id: 1,
    name: 'Elección Presidencial 2026',
    startDate: new Date('2026-03-01T08:00:00Z'),
    endDate: new Date('2026-03-02T20:00:00Z'),
    status: 'upcoming',
  },
  {
    id: 2,
    name: 'Elección Municipal - Ciudad A',
    startDate: new Date('2026-01-10T08:00:00Z'),
    endDate: new Date('2026-01-10T18:00:00Z'),
    status: 'closed',
  },
  {
    id: 3,
    name: 'Referéndum Reforma X',
    startDate: new Date('2026-02-14T09:00:00Z'),
    endDate: new Date('2026-02-20T18:00:00Z'),
    status: 'active',
  },
  {
    id: 4,
    name: 'Elección Regional - Estado B',
    startDate: new Date('2026-04-05T07:00:00Z'),
    endDate: new Date('2026-04-06T19:00:00Z'),
    status: 'upcoming',
  },
  {
    id: 5,
    name: 'Elección Escolar 2026',
    startDate: new Date('2025-11-01T08:00:00Z'),
    endDate: new Date('2025-11-01T16:00:00Z'),
    status: 'closed',
  },
  {
    id: 6,
    name: 'Consulta Ciudadana - Transporte',
    startDate: new Date('2026-02-10T08:00:00Z'),
    endDate: new Date('2026-02-28T20:00:00Z'),
    status: 'active',
  },
];
