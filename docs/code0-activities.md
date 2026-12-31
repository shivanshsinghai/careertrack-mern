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
