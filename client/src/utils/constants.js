export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

export const EMPLOYMENT_TYPES = [
  'Internship',
  'Full-time',
  'Part-time',
  'Contract',
];

export const STATUS_STYLES = {
  Saved: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-500',
    chart: '#64748b',
  },
  Applied: {
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    dot: 'bg-indigo-500',
    chart: '#4f46e5',
  },
  Assessment: {
    badge: 'bg-amber-50 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
    chart: '#d97706',
  },
  Interview: {
    badge: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
    chart: '#0284c7',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    chart: '#059669',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    chart: '#e11d48',
  },
  Withdrawn: {
    badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    dot: 'bg-zinc-400',
    chart: '#a1a1aa',
  },
};

export const EMPLOYMENT_TYPE_STYLES = {
  Internship: 'bg-violet-50 text-violet-700 border-violet-200/70',
  'Full-time': 'bg-blue-50 text-blue-700 border-blue-200/70',
  'Part-time': 'bg-teal-50 text-teal-700 border-teal-200/70',
  Contract: 'bg-orange-50 text-orange-700 border-orange-200/70',
};
