# Code0 Development Activities Log

## Activity 1 — MongoDB Connectivity Debugging and Database Resilience

**Completed and independently verified**

### Problem and investigation

CareerTrack could not connect to MongoDB Atlas. I investigated Atlas network access, updated the IP Access List and confirmed that connectivity and database pings recovered. My next objective was to make future outages visible without changing authentication, business logic or existing connection timeouts.

### CodeZero assistance

CodeZero reviewed the backend and implemented connection lifecycle logging, sanitized error reporting and HTTP 503 responses for temporary connectivity failures, including connection pool interruptions. The health endpoint now checks connection state and runs a ping with a one-second budget. It preserves the healthy response and prevents caching.

CodeZero added regression tests and isolated the backend suites from development and production configuration. Tests disable environment-file loading, mock dotenv and use synthetic settings. Setup starts MongoMemoryServer and stops on failure. Cleanup checks the client, database and local endpoint before deleting test data.

### My verification and outcome

I independently ran the backend suite, lint and Git whitespace check. All 39 tests passed across four suites in 16.04 seconds. Lint and the whitespace check passed. I reviewed and approved the changes.

The incident showed me why a running API needs a separate database readiness check. Restoring Atlas access fixed the original outage. The backend changes make future failures easier to identify without exposing connection details.

### Limitations

Outage and recovery tests simulated failures. I did not deliberately interrupt live Atlas access. Two regression cases import internal MongoDB driver classes and may need updates after a driver upgrade.

## Activity 2 — Frontend Application Pagination

**Complete with verification limitations**

### Problem and objective

The Applications page requested up to 100 records and offered no way to reach later results. I wanted users to browse all matching applications 10 at a time and see which records they were viewing.

### CodeZero assistance

CodeZero updated `client/src/pages/ApplicationsPage.jsx` to use the existing paginated API. It reported 127 passing mocked functional assertions and 12 passing JSX source checks. The mocked checks included deleting the only record on page 3 and returning to page 2, where the range changed from 21–21 of 21 to 11–20 of 20.

### Implementation decisions

The desktop table and mobile cards share responsive Previous, Next and numbered controls. The page displays up to five page numbers, disables navigation at the boundaries and uses server metadata to announce the current result range. The controls include visible keyboard focus and identify the current page with `aria-current`.

Debounced searches, clearing filters and changes to filters or sorting reset the page to 1. The component ignores superseded responses, refreshes the latest query after changes and requests the last valid page if deletion removes a page. Loading, error, retry and empty states stay separate from successful results.

### My independent verification and results

Frontend ESLint and the Git diff check passed. The production build finished in 5.60 seconds and transformed 2,089 modules. The JavaScript bundle measured 733.63 kB, or 213.52 kB with gzip.

The live application connected to MongoDB successfully. I verified application creation, loading, search, status filtering, employment type filtering and sorting through successful API requests. I confirmed that list requests included `page=1` and `limit=10`.

### What I learned

Pagination depends on the current query. A filter change can invalidate the selected page, and deleting one record can remove an entire page. Checking request parameters helped me verify what the frontend asked the server for. Testing navigation across several pages requires enough live records to exercise those transitions.

### Limitations

I have not independently verified live multi-page navigation, keyboard accessibility or narrow-screen rendering. The mocked assertions and JSX source checks do not replace an automated frontend test suite.

## Activity 3 — Automated Frontend Testing

**Complete — 11 of 11 component tests passed**

### Problem and objective

Activity 2 introduced server-side pagination. I wanted repeatable regression tests for page changes, competing requests and deletion without needing a running backend or enough live records to fill three pages.

### CodeZero assistance and implementation decisions

CodeZero added the single-run `vitest run` script, an isolated `client/vitest.config.js` and `client/src/pages/ApplicationsPage.test.jsx`. The suite renders the real Applications page inside `ToastProvider` using React Testing Library and jsdom. Production components and services stayed unchanged.

The separate configuration uses the React plugin and points Vite’s environment directory beneath a regular file so it cannot load real environment files. It omits the development proxy. The tests mock Axios creation before imports, allow only queued GET and DELETE requests and fail on unexpected requests. This exercises the real service’s parameter handling, response mapping and error extraction.

Fixtures supply stable IDs, company names, roles, dates, statuses and pagination metadata. Controlled promises determine response order. Fake timers exercise the 300 ms search debounce without sleeps. Each test cleans up the DOM, mocks, timers and browser stubs.

### Dependency setup and resolution

The sandbox denied npm registry access with `EACCES`, and the elevated process could not start. I completed installation manually in the VS Code terminal. To resolve the dependency compatibility conflict and reported vulnerabilities, I selected compatible patched versions and updated the client manifest and lockfile. CodeZero checked the installed versions and retained them.

The verified setup used Node.js 26, Vite 6.4.6, Vitest 5.1.2 and jsdom 31.3.0. Testing Library packages included React 16.3.3, DOM 10.4.2, jest-dom 8.0.0 and user-event 14.6.15. Both final dependency audits reported zero vulnerabilities.

### Behavioral scenarios

1. Show the loading spinner until a single page arrives, then display the record, total and range without pagination controls.
2. Show the empty state with no table, range text, pagination or retry button.
3. Display the API error message and offer Retry while hiding results and navigation.
4. Navigate with Next, Previous and numbered buttons across 21 records. Check rows, totals, ranges 1–10, 11–20 and 21–21, navigation labels, focus, current page and disabled boundaries.
5. Search from page 2, verify no request at 299 ms and request page 1 with trimmed text at 300 ms.
6. Change status to Offer on page 2 and verify the page 1 request and results.
7. Change employment type to Contract on page 2 and verify the page 1 request and results.
8. Select oldest first on page 2 and verify ascending date order in the page 1 request and the returned results.
9. Keep newer filtered results and their range when an older request succeeds late.
10. Keep newer filtered results and their range when an older request fails late.
11. Confirm deletion of record 21, verify its DELETE request and success notification, then recover from an empty page 3 to page 2 showing 11–20 of 20 with Next disabled.

### Initial failure and correction

My first independent run passed 10 of 11 tests in 3.40 seconds. The deletion test reached the correct range, but the page helper queried a single `status` role. Both the range and the success toast used that role. CodeZero changed the test to locate the exact range text and verify its role separately, then explicitly checked the “Application deleted.” notification. Both accessible roles and all 11 scenarios were preserved.

### My independent verification and results

The sandbox blocked esbuild from loading the test and build configurations, so I verified both commands independently in the VS Code terminal.

| Check | Result |
| --- | --- |
| `npm.cmd --prefix client test` | 11/11 tests and 1/1 test files passed in 2.56 seconds |
| `npm.cmd --prefix client run lint` | ESLint passed |
| `npm.cmd --prefix client run build` | Passed in 6.31 seconds with 2,089 modules transformed |
| Production JavaScript bundle | 733.63 kB, 213.52 kB gzipped |
| Git diff check | Passed |
| Full frontend dependency audit | 0 vulnerabilities |
| Production dependency audit | 0 vulnerabilities |

### What I learned and remaining limitations

Controlling time and response order made race conditions reproducible. The deletion failure also showed why tests should distinguish simultaneous status announcements by their content.

These are automated component tests in jsdom. Live browser end-to-end testing is still needed to verify the real API and database together, responsive layout, keyboard interaction and screen reader announcements. The production bundle size matches Activity 2 at the reported precision. Bundle optimization remains separate work.
