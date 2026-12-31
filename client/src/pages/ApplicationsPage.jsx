import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ApplicationModal } from '../components/ApplicationModal';
import { ApplicationDetailDrawer } from '../components/ApplicationDetailDrawer';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_STYLES,
} from '../utils/constants';
import { formatDate, getSafeUrl, isDateOverdue } from '../utils/formatters';

const initialQuery = {
  search: '',
  status: 'All',
  employmentType: 'All',
  sortBy: 'applicationDate',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
};

const pageButton = 'min-h-10 min-w-10 rounded-lg border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50';
const inactiveButton = `${pageButton} border-slate-200 bg-white text-slate-700 enabled:hover:bg-slate-50`;

function Pagination({ meta, onChange }) {
  const { page, totalPages } = meta;
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => first + i);

  return (
    <nav aria-label="Applications pagination" className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={inactiveButton} disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`Page ${number}`}
          aria-current={number === page ? 'page' : undefined}
          className={number === page ? `${pageButton} border-indigo-600 bg-indigo-600 text-white` : inactiveButton}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button type="button" className={inactiveButton} disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}

export function ApplicationsPage() {
  const toast = useToast();

  const [query, setQuery] = useState(initialQuery);
  const [response, setResponse] = useState(null);
  const { search, status: statusFilter, employmentType: typeFilter, sortOrder } = query;
  const loading = response?.query !== query;
  const { applications = [], meta, error } = loading ? {} : response;
  const total = meta?.total;
  const results = useRef(null);
  const changePage = (page) => {
    if (page === query.page) return;
    results.current.focus();
    setQuery((current) => ({ ...current, page }));
  };
  const refresh = () => setQuery((current) => ({ ...current }));
  const changeFilters = (changes) =>
    setQuery((current) => ({ ...current, ...changes, page: 1 }));

  const [searchInput, setSearchInput] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const value = searchInput.trim();
      setQuery((current) => current.search === value
        ? current
        : { ...current, search: value, page: 1 });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    applicationService.list(query).then(({ applications, meta }) => {
      if (!active) return;
      if (query.page > meta.totalPages) {
        setQuery((current) => current === query
          ? { ...query, page: meta.totalPages }
          : current);
        return;
      }
      setResponse({ query, applications, meta });
    }).catch((err) => {
      if (active) setResponse({ query, error: extractErrorMessage(err, 'Failed to fetch applications.') });
    });
    return () => { active = false; };
  }, [query]);

  const hasActiveFilters = Boolean(search || statusFilter !== 'All' || typeFilter !== 'All');

  const clearFilters = () => {
    setSearchInput('');
    setQuery({ ...initialQuery });
  };

  const handleOpenAdd = () => {
    setEditingApp(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setSelectedApp(null);
    setEditingApp(app);
    setModalOpen(true);
  };

  const handleSubmitModal = async (payload) => {
    if (editingApp?._id) {
      await applicationService.update(editingApp._id, payload);
      toast.success('Application updated successfully.');
    } else {
      await applicationService.create(payload);
      toast.success('Application added successfully.');
    }
    refresh();
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const updated = await applicationService.updateStatus(id, nextStatus);
      refresh();
      setSelectedApp((app) => app?._id === id ? updated : app);
      toast.success(`Status updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    setDeleteLoading(true);
    try {
      await applicationService.remove(deletingApp._id);
      refresh();
      if (selectedApp?._id === deletingApp._id) {
        setSelectedApp(null);
      }
      setDeletingApp(null);
      toast.success('Application deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Applications"
        description={
          loading
            ? 'Loading your job applications...'
            : error ? '' : `${total} ${total === 1 ? 'application' : 'applications'} tracked`
        }
        actions={
          <button type="button" onClick={handleOpenAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="card mb-6 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by company or job title..."
              aria-label="Search applications"
              className="input-field pl-9 pr-8"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  changeFilters({ search: '' });
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(event) => changeFilters({ status: event.target.value })}
              aria-label="Filter by status"
              className="input-field"
            >
              <option value="All">All statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(event) => changeFilters({ employmentType: event.target.value })}
              aria-label="Filter by employment type"
              className="input-field"
            >
              <option value="All">All types</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortOrder}
              onChange={(event) => changeFilters({ sortOrder: event.target.value })}
              aria-label="Sort by application date"
              className="input-field"
            >
              <option value="desc">Newest applied first</option>
              <option value="asc">Oldest applied first</option>
            </select>
          </div>
        </div>

        {hasActiveFilters ? (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>Showing filtered results</span>
            <button
              type="button"
              onClick={clearFilters}
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Reset filters
            </button>
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div ref={results} tabIndex={-1} role="group" aria-label="Application results" className="scroll-mt-20 focus-visible:outline-indigo-600">
      {loading ? (
        <LoadingSpinner label="Fetching applications..." />
      ) : error ? (
        <div className="card p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">Unable to load records</h2>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
          <button type="button" onClick={refresh} className="btn-primary mt-4">
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={hasActiveFilters ? 'No matching applications' : 'No applications yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search query or clearing the active filters.'
              : 'Add your first job or internship application to start tracking your progress.'
          }
          action={
            hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className="btn-secondary">
                Clear Filters
              </button>
            ) : (
              <button type="button" onClick={handleOpenAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Application
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Company &amp; Role</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Applied</th>
                    <th className="px-5 py-3.5">Follow-up</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {applications.map((app) => {
                    const isClosed = app.status === 'Rejected' || app.status === 'Withdrawn';
                    const overdue = !isClosed && isDateOverdue(app.followUpDate);
                    const safeUrl = getSafeUrl(app.applicationUrl);

                    return (
                      <tr key={app._id} className="transition-colors hover:bg-slate-50/70">
                        <td className="max-w-[240px] px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedApp(app)}
                              title={app.companyName}
                              className="truncate text-left font-semibold text-slate-900 hover:text-indigo-600"
                            >
                              {app.companyName}
                            </button>
                            {safeUrl ? (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open job posting for ${app.companyName}`}
                                className="shrink-0 text-slate-400 hover:text-indigo-600"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            ) : null}
                          </div>
                          <p title={app.jobTitle} className="mt-0.5 truncate text-xs text-slate-500">
                            {app.jobTitle}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {app.location}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                              EMPLOYMENT_TYPE_STYLES[app.employmentType] ||
                              'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {app.employmentType}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {formatDate(app.applicationDate)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          {app.followUpDate ? (
                            <span
                              className={`text-xs font-medium ${
                                overdue ? 'text-rose-600' : 'text-slate-600'
                              }`}
                            >
                              {formatDate(app.followUpDate)}
                              {overdue ? (
                                <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                                  Overdue
                                </span>
                              ) : null}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <select
                            aria-label={`Change status for ${app.companyName}`}
                            value={app.status}
                            onChange={(event) => handleStatusChange(app._id, event.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          >
                            {APPLICATION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedApp(app)}
                              aria-label={`View ${app.companyName} details`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(app)}
                              aria-label={`Edit ${app.companyName}`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingApp(app)}
                              aria-label={`Delete ${app.companyName}`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {applications.map((app) => {
              const isClosed = app.status === 'Rejected' || app.status === 'Withdrawn';
              const overdue = !isClosed && isDateOverdue(app.followUpDate);
              return (
                <article key={app._id} className="card overflow-hidden p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        title={app.companyName}
                        className="block w-full truncate text-left text-base font-semibold text-slate-900"
                      >
                        {app.companyName}
                      </button>
                      <p title={app.jobTitle} className="truncate text-sm text-slate-600">
                        {app.jobTitle}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={app.status} />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {app.location}
                    </span>
                    <span>{app.employmentType}</span>
                    <span>Applied {formatDate(app.applicationDate)}</span>
                  </div>

                  {overdue ? (
                    <p className="mt-2 text-xs font-medium text-rose-600">
                      Follow-up overdue ({formatDate(app.followUpDate)})
                    </p>
                  ) : null}

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedApp(app)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(app)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingApp(app)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
        <p role="status" aria-atomic="true" className="text-sm tabular-nums text-slate-600">
          {applications.length > 0 && (
            <>Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, total)} of {total}</>
          )}
        </p>
        {applications.length > 0 && meta.totalPages > 1 && (
          <Pagination meta={meta} onChange={changePage} />
        )}
      </div>

      <ApplicationModal
        open={modalOpen}
        application={editingApp}
        onClose={() => {
          setModalOpen(false);
          setEditingApp(null);
        }}
        onSubmit={handleSubmitModal}
      />

      <ApplicationDetailDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onEdit={handleOpenEdit}
        onDelete={(app) => setDeletingApp(app)}
        onStatusChange={handleStatusChange}
      />

      <ConfirmDialog
        open={Boolean(deletingApp)}
        title="Delete application?"
        description={`Are you sure you want to delete your ${deletingApp?.jobTitle || ''} application at ${deletingApp?.companyName || ''}? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingApp(null)}
      />
    </div>
  );
}
