import { useEffect } from 'react';
import {
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPE_STYLES } from '../utils/constants';
import {
  formatDate,
  getRelativeDayLabel,
  getSafeUrl,
  isDateOverdue,
} from '../utils/formatters';

export function ApplicationDetailDrawer({
  application,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  useEffect(() => {
    if (!application) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const safeUrl = getSafeUrl(application.applicationUrl);
  const isClosed = application.status === 'Rejected' || application.status === 'Withdrawn';
  const followUpOverdue = !isClosed && isDateOverdue(application.followUpDate);

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Application details"
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={application.status} />
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                  EMPLOYMENT_TYPE_STYLES[application.employmentType] ||
                  'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {application.employmentType}
              </span>
            </div>
            <h2 className="mt-2.5 truncate text-xl font-semibold text-slate-900">
              {application.jobTitle}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-indigo-600">{application.companyName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-500">Location</p>
                <p className="mt-0.5 text-sm text-slate-900">{application.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Briefcase className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-500">Applied On</p>
                <p className="mt-0.5 text-sm text-slate-900">
                  {formatDate(application.applicationDate)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs font-medium text-slate-500">Interview Date</p>
                <p className="mt-0.5 text-sm text-slate-900">
                  {application.interviewDate ? (
                    <>
                      {formatDate(application.interviewDate)}{' '}
                      <span className="text-xs text-slate-500">
                        ({getRelativeDayLabel(application.interviewDate)})
                      </span>
                    </>
                  ) : (
                    'Not scheduled'
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className={`mt-0.5 h-4 w-4 ${followUpOverdue ? 'text-rose-500' : 'text-slate-400'}`} />
              <div>
                <p className="text-xs font-medium text-slate-500">Follow-up Date</p>
                <p
                  className={`mt-0.5 text-sm ${
                    followUpOverdue ? 'font-medium text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {application.followUpDate ? (
                    <>
                      {formatDate(application.followUpDate)}{' '}
                      <span className="text-xs">
                        ({getRelativeDayLabel(application.followUpDate)})
                      </span>
                    </>
                  ) : (
                    'None set'
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="drawer-status-select" className="label-text">
              Quick Status Update
            </label>
            <select
              id="drawer-status-select"
              value={application.status}
              onChange={(event) => onStatusChange(application._id, event.target.value)}
              className="input-field"
            >
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {safeUrl ? (
            <div className="mt-6">
              <p className="label-text">Job Posting Link</p>
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-indigo-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span className="truncate">{safeUrl}</span>
              </a>
            </div>
          ) : null}

          <div className="mt-6">
            <p className="label-text">Notes</p>
            <div className="min-h-[100px] whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-700">
              {application.notes ? application.notes : 'No notes added for this application yet.'}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-200 pt-4 text-xs text-slate-400">
            <span>Created: {formatDate(application.createdAt)}</span>
            <span>Updated: {formatDate(application.updatedAt)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(application)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => onEdit(application)}
            className="btn-primary"
          >
            <Pencil className="h-4 w-4" />
            Edit Application
          </button>
        </div>
      </div>
    </div>
  );
}
