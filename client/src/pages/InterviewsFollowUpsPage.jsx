import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ApplicationModal } from '../components/ApplicationModal';
import { formatDate, getRelativeDayLabel } from '../utils/formatters';

function ScheduleCard({ app, dateField, badgeTone, badgeLabel, onEdit, onClearFollowUp }) {
  const dateValue = app[dateField];
  const isFollowUp = dateField === 'followUpDate';

  return (
    <article className="card flex flex-col justify-between gap-4 p-5 transition-colors hover:border-slate-300 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-slate-900">{app.companyName}</h3>
          <StatusBadge status={app.status} />
          <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeTone}`}>
            {badgeLabel}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600">{app.jobTitle}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {app.location}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            {isFollowUp ? <Clock className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
            {formatDate(dateValue)}
          </span>
        </div>
        {app.notes ? (
          <p className="mt-2 line-clamp-2 text-xs text-slate-500">{app.notes}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isFollowUp ? (
          <button
            type="button"
            onClick={() => onClearFollowUp(app)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark done
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onEdit(app)}
          className="btn-secondary px-3 py-1.5 text-xs"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>
    </article>
  );
}

export function InterviewsFollowUpsPage() {
  const toast = useToast();
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('interviews');
  const [editingApp, setEditingApp] = useState(null);

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.getSchedule();
      setSchedule(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load interviews and follow-ups.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const handleUpdate = async (payload) => {
    if (!editingApp?._id) return;
    await applicationService.update(editingApp._id, payload);
    toast.success('Schedule updated.');
    await loadSchedule();
  };

  const handleClearFollowUp = async (app) => {
    try {
      await applicationService.update(app._id, { followUpDate: null });
      toast.success(`Follow-up cleared for ${app.companyName}.`);
      await loadSchedule();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not clear follow-up date.'));
    }
  };

  const upcomingInterviews = schedule?.upcomingInterviews || [];
  const pastInterviews = schedule?.pastInterviews || [];
  const overdueFollowUps = schedule?.overdueFollowUps || [];
  const upcomingFollowUps = schedule?.upcomingFollowUps || [];
  const totalFollowUps = overdueFollowUps.length + upcomingFollowUps.length;

  return (
    <div>
      <PageHeader
        title="Interviews & Follow-ups"
        description="Stay on top of upcoming interviews, pending check-ins, and overdue follow-ups."
      />

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('interviews')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'interviews'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          <CalendarCheck className="h-4 w-4" />
          Interviews
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {upcomingInterviews.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('followups')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'followups'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
          }`}
        >
          <Clock className="h-4 w-4" />
          Follow-ups
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              overdueFollowUps.length > 0
                ? 'bg-rose-100 text-rose-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {totalFollowUps}
          </span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading schedule..." />
      ) : error ? (
        <div className="card p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Unable to load schedule</h2>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
          <button type="button" onClick={loadSchedule} className="btn-primary mt-4">
            Retry
          </button>
        </div>
      ) : activeTab === 'interviews' ? (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Upcoming Interviews ({upcomingInterviews.length})
            </h2>
            {upcomingInterviews.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming interviews"
                description="When you add an interview date to an active application, it will appear here automatically."
              />
            ) : (
              <div className="space-y-3">
                {upcomingInterviews.map((app) => (
                  <ScheduleCard
                    key={app._id}
                    app={app}
                    dateField="interviewDate"
                    badgeTone="bg-sky-50 text-sky-700"
                    badgeLabel={getRelativeDayLabel(app.interviewDate)}
                    onEdit={setEditingApp}
                  />
                ))}
              </div>
            )}
          </section>

          {pastInterviews.length > 0 ? (
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
                Completed / Past Dates ({pastInterviews.length})
              </h2>
              <div className="space-y-3 opacity-90">
                {pastInterviews.map((app) => (
                  <ScheduleCard
                    key={app._id}
                    app={app}
                    dateField="interviewDate"
                    badgeTone="bg-slate-100 text-slate-600"
                    badgeLabel="Past"
                    onEdit={setEditingApp}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="space-y-8">
          {overdueFollowUps.length > 0 ? (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-rose-600">
                  Overdue Follow-ups ({overdueFollowUps.length})
                </h2>
              </div>
              <div className="space-y-3">
                {overdueFollowUps.map((app) => (
                  <ScheduleCard
                    key={app._id}
                    app={app}
                    dateField="followUpDate"
                    badgeTone="bg-rose-100 text-rose-700"
                    badgeLabel={getRelativeDayLabel(app.followUpDate)}
                    onEdit={setEditingApp}
                    onClearFollowUp={handleClearFollowUp}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Upcoming Follow-ups ({upcomingFollowUps.length})
            </h2>
            {upcomingFollowUps.length === 0 ? (
              <EmptyState
                icon={Clock}
                title={
                  overdueFollowUps.length > 0
                    ? 'No additional upcoming follow-ups'
                    : 'No follow-ups scheduled'
                }
                description="Set a follow-up date on any application to keep your outreach timely and organized."
              />
            ) : (
              <div className="space-y-3">
                {upcomingFollowUps.map((app) => (
                  <ScheduleCard
                    key={app._id}
                    app={app}
                    dateField="followUpDate"
                    badgeTone="bg-indigo-50 text-indigo-700"
                    badgeLabel={getRelativeDayLabel(app.followUpDate)}
                    onEdit={setEditingApp}
                    onClearFollowUp={handleClearFollowUp}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ApplicationModal
        open={Boolean(editingApp)}
        application={editingApp}
        onClose={() => setEditingApp(null)}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
