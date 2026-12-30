import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  Clock,
  Plus,
  Send,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ApplicationModal } from '../components/ApplicationModal';
import { STATUS_STYLES } from '../utils/constants';
import { formatDate, getRelativeDayLabel } from '../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreate = async (payload) => {
    await applicationService.create(payload);
    toast.success('Application added successfully.');
    await loadDashboard();
  };

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">Unable to load dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">{error}</p>
        <button type="button" onClick={loadDashboard} className="btn-primary mt-4">
          Try again
        </button>
      </div>
    );
  }

  const summary = stats?.summary || {
    totalApplications: 0,
    submittedApplications: 0,
    upcomingInterviews: 0,
    offers: 0,
    rejections: 0,
    overdueFollowUps: 0,
  };
  const distribution = stats?.statusDistribution || [];
  const recentApplications = stats?.recentApplications || [];
  const upcomingFollowUps = stats?.upcomingFollowUps || [];
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Here is a live summary of your job search pipeline and upcoming actions."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        }
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Applications"
          value={summary.totalApplications}
          icon={Briefcase}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatCard
          label="Submitted"
          value={summary.submittedApplications}
          icon={Send}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          subtitle="Applied or further"
        />
        <StatCard
          label="Upcoming Interviews"
          value={summary.upcomingInterviews}
          icon={CalendarClock}
          iconBg="bg-sky-50"
          iconColor="text-sky-600"
        />
        <StatCard
          label="Offers"
          value={summary.offers}
          icon={Award}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          label="Rejections"
          value={summary.rejections}
          icon={XCircle}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
        />
      </div>

      {/* Chart + Upcoming Follow-ups */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Application Status Distribution
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Breakdown across all stages from your saved records
              </p>
            </div>
            <Link
              to="/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View pipeline
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {summary.totalApplications === 0 ? (
            <div className="mt-6 flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
              <p className="text-sm text-slate-500">
                Add your first application to see status analytics.
              </p>
            </div>
          ) : (
            <div className="mt-6 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="status"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{
                      borderRadius: '0.5rem',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {distribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_STYLES[entry.status]?.chart || '#4f46e5'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="card flex flex-col p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Follow-ups</h2>
              {summary.overdueFollowUps > 0 ? (
                <p className="mt-0.5 text-xs font-medium text-rose-600">
                  {summary.overdueFollowUps} overdue{' '}
                  {summary.overdueFollowUps === 1 ? 'follow-up' : 'follow-ups'}
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-slate-500">Stay ahead of pending check-ins</p>
              )}
            </div>
            <Link
              to="/schedule"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 flex-1">
            {upcomingFollowUps.length === 0 ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center">
                <Clock className="h-6 w-6 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-700">No follow-ups scheduled</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Add a follow-up date when creating or editing an application.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingFollowUps.map((app) => (
                  <li key={app._id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {app.companyName}
                      </p>
                      <p className="truncate text-xs text-slate-500">{app.jobTitle}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-xs font-medium ${
                          app.isOverdue ? 'text-rose-600' : 'text-slate-700'
                        }`}
                      >
                        {formatDate(app.followUpDate)}
                      </p>
                      <span
                        className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[11px] font-medium ${
                          app.isOverdue
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {app.isOverdue ? 'Overdue' : getRelativeDayLabel(app.followUpDate)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Recent Applications */}
      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
            <p className="mt-0.5 text-xs text-slate-500">Your latest added or updated roles</p>
          </div>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            Manage all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentApplications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Start building your pipeline by logging your first job or internship application."
              action={
                <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Your First Application
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Applied</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {recentApplications.map((app) => (
                  <tr key={app._id} className="transition-colors hover:bg-slate-50/70">
                    <td
                      title={app.companyName}
                      className="max-w-[220px] truncate whitespace-nowrap px-6 py-3.5 font-medium text-slate-900"
                    >
                      {app.companyName}
                    </td>
                    <td
                      title={app.jobTitle}
                      className="max-w-[260px] truncate px-6 py-3.5 text-slate-700"
                    >
                      {app.jobTitle}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {app.employmentType}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-500">
                      {formatDate(app.applicationDate)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ApplicationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
