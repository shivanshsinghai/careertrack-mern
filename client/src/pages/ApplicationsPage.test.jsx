import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ToastProvider } from '../context/ToastContext';
import { ApplicationsPage } from './ApplicationsPage';

const http = vi.hoisted(() => ({ get: vi.fn(), delete: vi.fn() }));
vi.mock('axios', () => ({ default: { create: () => http } }));

const unexpected = vi.fn(async (url) => {
  throw new Error(`Unexpected request to ${url}`);
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('scrollTo', vi.fn());
  http.get.mockImplementation(unexpected);
  http.delete.mockImplementation(unexpected);
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  const calls = unexpected.mock.calls.slice();
  vi.resetAllMocks();
  expect(calls).toEqual([]);
});

function response(page, total = 21, overrides = {}) {
  const offset = (page - 1) * 10;
  const applications = Array.from({ length: Math.min(10, total - offset) }, (_, index) => {
    const id = offset + index + 1;
    return {
      _id: `app-${id}`,
      companyName: `Company ${id}`,
      jobTitle: `Engineer ${id}`,
      applicationDate: new Date(Date.UTC(2025, 0, 32 - id)).toISOString(),
      location: 'Remote',
      status: 'Applied',
      employmentType: 'Full-time',
      ...overrides,
    };
  });
  const meta = { page, limit: 10, total, totalPages: Math.max(1, Math.ceil(total / 10)) };
  return { data: { data: { applications }, meta } };
}

function queuePage(page, changes = {}) {
  const pending = Promise.withResolvers();
  http.get.mockReturnValueOnce(pending.promise);
  const call = http.get.mock.calls.length + 1;
  return async (result = response(page), failed = false) => {
    expect(http.get).toHaveBeenNthCalledWith(call, '/applications', {
      params: {
        page, limit: 10, status: 'All', employmentType: 'All',
        sortBy: 'applicationDate', sortOrder: 'desc', ...changes,
      },
    });
    await act(async () => {
      if (failed) pending.reject(result);
      else pending.resolve(result);
    });
  };
}

function openPage() {
  const settle = queuePage(1);
  render(<ToastProvider><ApplicationsPage /></ToastProvider>);
  return settle;
}

const navigation = () => within(screen.getByRole('navigation', { name: 'Applications pagination' }));
const button = (name) => navigation().getByRole('button', { name });
const table = () => within(screen.getByRole('table'));

async function navigate(name, page) {
  const settle = queuePage(page);
  fireEvent.click(button(name));
  expect(screen.getByRole('group', { name: 'Application results' })).toHaveFocus();
  await settle();
}

function checkPage(page, first, last, total = 21) {
  const range = `Showing ${first}–${last} of ${total}`;
  expect(screen.getByText(range)).toHaveRole('status');
  expect(screen.getByText(`${total} applications tracked`)).toBeInTheDocument();
  expect(navigation().getByRole('button', { current: 'page' })).toHaveAccessibleName(`Page ${page}`);
  expect(button('Previous').disabled).toBe(first === 1);
  expect(button('Next').disabled).toBe(last === total);
  const rows = table().getAllByRole('row').slice(1);
  expect(rows).toHaveLength(last - first + 1);
  rows.forEach((row, i) => {
    expect(within(row).getByText(`Company ${first + i}`)).toBeInTheDocument();
    expect(within(row).getByText(`Engineer ${first + i}`)).toBeInTheDocument();
  });
}

function checkNoResults() {
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.queryByRole('navigation')).toBeNull();
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
}

it('shows loading until a single page arrives without pagination', async () => {
  const settle = openPage();
  expect(screen.getByText('Fetching applications...')).toBeInTheDocument();
  checkNoResults();
  await settle(response(1, 1));
  expect(screen.queryByText('Fetching applications...')).toBeNull();
  expect(screen.getByText('1 application tracked')).toBeInTheDocument();
  expect(table().getByText('Engineer 1')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1–1 of 1');
  expect(screen.queryByRole('navigation')).toBeNull();
});

it('shows the empty state without retry controls', async () => {
  const settle = openPage();
  await settle(response(1, 0));
  expect(screen.getByRole('heading', { name: 'No applications yet' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  checkNoResults();
});

it('shows the API error and offers a retry', async () => {
  const settle = openPage();
  await settle({ response: { data: { message: 'Records unavailable' } } }, true);
  expect(screen.getByText('Records unavailable')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled();
  checkNoResults();
});

it('navigates by number, Next and Previous with accurate ranges and boundaries', async () => {
  const settle = openPage();
  await settle();
  checkPage(1, 1, 10);
  await navigate('Next', 2);
  checkPage(2, 11, 20);
  await navigate('Previous', 1);
  checkPage(1, 1, 10);
  await navigate('Page 3', 3);
  checkPage(3, 21, 21);
});

it.each([
  ['Search applications', '  Atlas  ', { search: 'Atlas' }],
  ['Filter by status', 'Offer', { status: 'Offer' }],
  ['Filter by employment type', 'Contract', { employmentType: 'Contract' }],
  ['Sort by application date', 'asc', { sortOrder: 'asc' }],
])('%s returns to page one', async (name, value, criteria) => {
  const initial = openPage();
  await initial();
  await navigate('Page 2', 2);
  checkPage(2, 11, 20);
  const settle = queuePage(1, criteria);
  const role = criteria.search ? 'textbox' : 'combobox';
  fireEvent.change(screen.getByRole(role, { name }), { target: { value } });
  if (criteria.search) {
    await act(async () => { await vi.advanceTimersByTimeAsync(299); });
    expect(http.get).toHaveBeenCalledTimes(2);
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  }
  await settle(response(1, 1, { companyName: 'Atlas', status: 'Offer', employmentType: 'Contract' }));
  expect(table().getByText('Atlas')).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1–1 of 1');
  expect(screen.queryByRole('navigation')).toBeNull();
});

it.each(['success', 'failure'])('ignores a late %s after the filter changes', async (outcome) => {
  const older = openPage();
  const newer = queuePage(1, { status: 'Offer' });
  fireEvent.change(screen.getByRole('combobox', { name: 'Filter by status' }), {
    target: { value: 'Offer' },
  });
  await newer(response(1, 1, { companyName: 'New offer', status: 'Offer' }));
  expect(table().getByText('New offer')).toBeInTheDocument();
  if (outcome === 'failure') {
    await older(new Error('Late failure'), true);
  } else {
    await older();
  }
  expect(table().getByText('New offer')).toBeInTheDocument();
  expect(table().queryByText('Company 1')).toBeNull();
  expect(screen.getByRole('status')).toHaveTextContent('Showing 1–1 of 1');
  expect(screen.queryByText('Late failure')).toBeNull();
  expect(screen.queryByRole('navigation')).toBeNull();
});

it('reloads page two when deletion removes the only record on page three', async () => {
  const initial = openPage();
  await initial();
  await navigate('Page 3', 3);
  checkPage(3, 21, 21);
  fireEvent.click(table().getByRole('button', { name: 'Delete Company 21' }));
  const dialog = screen.getByRole('dialog', { name: 'Delete application?' });
  expect(dialog).toHaveTextContent('Engineer 21 application at Company 21');
  expect(http.delete).not.toHaveBeenCalled();
  http.delete.mockResolvedValueOnce({ status: 204 });
  const refresh = queuePage(3);
  await act(async () => {
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
  });
  expect(http.delete.mock.calls).toEqual([['/applications/app-21']]);
  expect(screen.queryByRole('dialog')).toBeNull();
  const recover = queuePage(2);
  await refresh(response(3, 20));
  await recover(response(2, 20));
  checkPage(2, 11, 20, 20);
  expect(screen.getByText('Application deleted.')).toBeInTheDocument();
  expect(screen.queryByText('Company 21')).toBeNull();
});
