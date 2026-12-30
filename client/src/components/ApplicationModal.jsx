import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../utils/constants';
import { formatDateInput, getTodayInput } from '../utils/formatters';
import { extractErrorMessage, extractFieldErrors } from '../services/api';

function buildInitialState(application) {
  return {
    companyName: application?.companyName || '',
    jobTitle: application?.jobTitle || '',
    location: application?.location || '',
    employmentType: application?.employmentType || 'Internship',
    applicationUrl: application?.applicationUrl || '',
    applicationDate: application?.applicationDate
      ? formatDateInput(application.applicationDate)
      : getTodayInput(),
    status: application?.status || 'Applied',
    interviewDate: application?.interviewDate ? formatDateInput(application.interviewDate) : '',
    followUpDate: application?.followUpDate ? formatDateInput(application.followUpDate) : '',
    notes: application?.notes || '',
  };
}

export function ApplicationModal({ open, application = null, onClose, onSubmit }) {
  const isEditing = Boolean(application?._id);
  const [form, setForm] = useState(() => buildInitialState(application));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildInitialState(application));
      setErrors({});
      setFormError('');
    }
  }, [open, application]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const validateClient = () => {
    const nextErrors = {};
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.';
    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Job title is required.';
    if (!form.location.trim()) nextErrors.location = 'Location is required.';
    if (!form.applicationDate) nextErrors.applicationDate = 'Application date is required.';
    if (form.applicationUrl.trim()) {
      try {
        const parsed = new URL(form.applicationUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          nextErrors.applicationUrl = 'URL must start with http:// or https://.';
        }
      } catch {
        nextErrors.applicationUrl = 'Please enter a valid URL (including https://).';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    setFormError('');

    const payload = {
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      location: form.location.trim(),
      employmentType: form.employmentType,
      applicationUrl: form.applicationUrl.trim(),
      applicationDate: form.applicationDate,
      status: form.status,
      interviewDate: form.interviewDate || null,
      followUpDate: form.followUpDate || null,
      notes: form.notes.trim(),
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      const serverFields = extractFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setErrors(serverFields);
      }
      setFormError(extractErrorMessage(error, 'Could not save application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-modal">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="application-modal-title" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Application' : 'Add Job Application'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? 'Update application details, status, or key dates.'
                : 'Track a new role with dates, status, and preparation notes.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="overflow-y-auto px-6 py-5">
          {formError ? (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="app-company" className="label-text">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="app-company"
                type="text"
                value={form.companyName}
                onChange={handleChange('companyName')}
                placeholder="e.g. Frigga Cloud"
                className="input-field"
              />
              {errors.companyName ? (
                <p className="mt-1 text-xs text-rose-600">{errors.companyName}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="app-title" className="label-text">
                Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="app-title"
                type="text"
                value={form.jobTitle}
                onChange={handleChange('jobTitle')}
                placeholder="e.g. Software Developer Intern"
                className="input-field"
              />
              {errors.jobTitle ? (
                <p className="mt-1 text-xs text-rose-600">{errors.jobTitle}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="app-location" className="label-text">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="app-location"
                type="text"
                value={form.location}
                onChange={handleChange('location')}
                placeholder="e.g. Bengaluru / Remote"
                className="input-field"
              />
              {errors.location ? (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="app-type" className="label-text">
                Employment Type <span className="text-rose-500">*</span>
              </label>
              <select
                id="app-type"
                value={form.employmentType}
                onChange={handleChange('employmentType')}
                className="input-field"
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-status" className="label-text">
                Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="app-status"
                value={form.status}
                onChange={handleChange('status')}
                className="input-field"
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-date" className="label-text">
                Application Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="app-date"
                type="date"
                value={form.applicationDate}
                onChange={handleChange('applicationDate')}
                className="input-field"
              />
              {errors.applicationDate ? (
                <p className="mt-1 text-xs text-rose-600">{errors.applicationDate}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="app-url" className="label-text">
                Application URL
              </label>
              <input
                id="app-url"
                type="url"
                value={form.applicationUrl}
                onChange={handleChange('applicationUrl')}
                placeholder="https://company.com/careers/role"
                className="input-field"
              />
              {errors.applicationUrl ? (
                <p className="mt-1 text-xs text-rose-600">{errors.applicationUrl}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="app-interview-date" className="label-text">
                Interview Date <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="app-interview-date"
                type="date"
                value={form.interviewDate}
                onChange={handleChange('interviewDate')}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="app-followup-date" className="label-text">
                Follow-up Date <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="app-followup-date"
                type="date"
                value={form.followUpDate}
                onChange={handleChange('followUpDate')}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="app-notes" className="label-text">
                Notes <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="app-notes"
                rows={4}
                value={form.notes}
                onChange={handleChange('notes')}
                placeholder="Recruiter contact, referral details, key topics to prepare, compensation notes..."
                className="input-field resize-none"
                maxLength={2000}
              />
              <p className="mt-1 text-right text-xs text-slate-400">{form.notes.length}/2000</p>
            </div>
          </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 rounded-b-xl">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isEditing ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
