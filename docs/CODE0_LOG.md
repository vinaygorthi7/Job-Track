# Code0 (CodeZero) VS Code Extension — Activity Log

Genuine development review activities performed using the **CodeZero (`frigga.code0`)** VS Code extension (OpenRouter `Auto (free)` model) on the JobTrack codebase, with independent verification executed against the live Express 5 + Mongoose 9 + MongoDB Atlas backend.

---

## Activity 1: Mongoose 9 Schema Validation Review

- **Date:** 2026-12-27
- **Files Reviewed:** `server/models/Job.js` (plus `server/controllers/jobController.js`, `server/middleware/errorMiddleware.js`, `server/routes/jobRoutes.js`, `server/server.js`)
- **Provider / Model:** CodeZero → OpenRouter (`Auto (free)`)
- **Prompt Sent to Code0:**
  > Review this Mongoose 9 schema for a job application tracker. Are there any validation gaps, edge cases with jobUrl or appliedDate, or deprecation issues I should watch out for?
- **Code0 Suggestions:**
  1. Confirmed solid parts: `company`/`role` required + trimmed + `maxlength`, `status` enum + default `'Applied'`, `jobUrl` custom `http://`/`https://` validator rejecting `ftp://bad`, `errorMiddleware` mapping `ValidationError` and `CastError` to HTTP `400`, `pickJobFields` preventing field injection, and `updateJob` using `runValidators: true`.
  2. Claimed empty-string required fields (`company: ""` or `role: ""`) bypass `required: true` and currently return HTTP `201`.
  3. Noted `appliedDate` has no future-date guard and claimed invalid date strings hit the generic `'Invalid resource ID format'` `CastError` message.
  4. Confirmed no Mongoose 9 deprecation warnings in `Job.js` (`useNewUrlParser`/`useUnifiedTopology` not used, CommonJS works).
  5. Noted it could not run live `POST` tests because it had no `MONGO_URI` in its environment.
- **Independent Verification (executed locally + live against MongoDB Atlas):**
  1. `await new Job({ company: '', role: 'Engineer' }).validate()` → **Rejected** (`ValidatorError: Company name is required`).
  2. `await new Job({ company: '   ', role: 'Engineer' }).validate()` → **Rejected** (`ValidatorError: Company name is required`).
  3. Live `POST /api/jobs` with `{ "company": "", "role": "Engineer" }` → **HTTP `400`** (`Company name is required`) — **disproved Code0's claim that it returns `201`**.
  4. Live `POST /api/jobs` with `{ "company": "Acme", "role": "Engineer", "jobUrl": "ftp://bad" }` → **HTTP `400`** (`Job URL must start with http:// or https://`).
  5. Live `POST /api/jobs` with `{ "company": "Acme", "role": "Engineer", "status": "Ghosting" }` → **HTTP `400`** (`Status must be one of: Applied, Assessment, Interview, Offered, Rejected`).
  6. Live `POST /api/jobs` with `{ "company": "Acme", "role": "Engineer", "appliedDate": "not-a-date" }` → **HTTP `400`** (`Cast to date failed for value "not-a-date" (type string) at path "appliedDate" for model "Job"`) — Mongoose wraps it inside `ValidationError`, so the message was already specific rather than `'Invalid resource ID format'`.
- **Final Outcome:**
  - **Partially Accepted / Incorrect Claims Rejected.** Verified that no redundant non-empty validator was needed (Mongoose 9 already rejects `""` and `"   "`), kept the existing `Job.js` schema clean, and kept `appliedDate` flexible without imposing a strict future-date restriction.

---

## Activity 2: Express 5 Security, Regex Safety & Error Handling Review

- **Date:** 2026-12-27
- **Files Reviewed:** `server/controllers/jobController.js`, `server/middleware/errorMiddleware.js`, `server/models/Job.js`, `server/routes/jobRoutes.js`
- **Provider / Model:** CodeZero → OpenRouter (`Auto (free)`)
- **Prompt Sent to Code0:**
  > Review getJobs, updateJob, and errorHandler in this Express 5 API. Check regex safety in search, ObjectId validation, and whether any internal details could leak in production.
- **Code0 Suggestions:**
  1. Confirmed `escapeRegex` escapes regex metacharacters and `errorHandler` strips `stack` when `NODE_ENV === 'production'`.
  2. Flagged that `escapeRegex` makes quantifiers like `+` literal and suggested replacing `RegExp` with `{ company: search.trim().toLowerCase() }`.
  3. Claimed `createJob` allows clients to supply a bogus `_id` and proposed:
     ```js
     res.status(400).throw(new Error('Invalid job application ID'));
     ```
  4. Repeated the claim that `POST /api/jobs` with `company: ""` returns HTTP `201`.
  5. Noted `/api/health` exposes `mongoose.connection.readyState` (no credentials).
- **Independent Verification (code inspection + live HTTP tests against MongoDB Atlas):**
  1. `GET /api/jobs?search=[test` → **HTTP `200`**, `count: 0` (no regex crash).
  2. `GET /api/jobs?search=a+` → **HTTP `200`**, `count: 0` (no crash; treating `+` literally is actually desired so searching `C++` works as plain text!).
  3. Checked Code0's suggested `{ company: search.trim().toLowerCase() }`: **Incorrect** — in MongoDB that performs exact case-sensitive string equality (so searching `"acme"` would NOT match `"Acme Corp"`), completely breaking substring search.
  4. Checked `pickJobFields` in `server/controllers/jobController.js`: `allowed` only contains `['company', 'role', 'status', 'location', 'appliedDate', 'salary', 'jobUrl', 'notes']`, so both `id` and `_id` are already stripped before `Job.create(jobData)`.
  5. Checked Code0's proposed `res.status(400).throw(...)`: **Invalid Express API** (`res.status(400)` returns the response object, which has no `.throw()` method — it would throw a runtime `TypeError` instead of a 400 error).
  6. `GET /api/jobs/invalid-id` → **HTTP `400`** (`Invalid job application ID`).
  7. `POST /api/jobs` with `{ "company": "", "role": "Engineer" }` → **HTTP `400`** (`Company name is required`).
- **Final Outcome:**
  - **Rejected Faulty Refactor Suggestions; Kept Verified Safe Implementation.** Retained `escapeRegex` (with plain-text substring matching for queries like `C++`), retained `pickJobFields` field whitelisting, retained Express 5's `res.status(400); throw new Error(...)` pattern, and retained stripping `stack` traces in production.

---

## Activity 3: Frontend Race-Condition, Debounce & AbortController Review

- **Date:** 2026-12-27
- **Files Reviewed:** `client/src/App.jsx`, `client/src/api/jobApi.js`, `client/src/components/JobToolbar.jsx`, `client/src/components/JobTable.jsx`, `client/src/components/JobModal.jsx`
- **Provider / Model:** CodeZero → OpenRouter (`Auto (free)`)
- **Prompt Sent to Code0:**
  > Review how loadJobs and the debounced useEffect with AbortController work when typing in the search bar and switching status filters. Suggest any improvements for UX or error handling.
- **Code0 Suggestions:**
  1. Confirmed `AbortController` integration with Axios, cancellation error filtering (`CanceledError` / `ERR_CANCELED`), and retry button UX work well.
  2. Flagged a subtle spinner-flicker claim, stating `finally` inside an older `loadJobs` call reads the newer request's `signal B` instead of `signal A`.
  3. Recommended adding a `requestId` (`useRef`) guard so out-of-order / stale responses can never overwrite newer `jobs`/`stats` state.
  4. Suggested debouncing only search changes and firing status changes immediately (though its inline snippet `const debounceMs = searchQuery ? 250 : 0;` matched the existing condition).
  5. Verified `eslint .` and `vite build` pass.
- **Independent Verification:**
  1. **Checked Code0's `signal B` closure claim:** **Incorrect.** Because `signal` is a function parameter bound per `loadJobs` invocation, request #1's `finally` still references `signal A` (where `signal A.aborted === true`), not `signal B`.
  2. **Checked Code0's `requestId` race-condition suggestion:** **Genuinely valuable.** Manual **Refresh** clicks and post-create/edit/delete refetches call `loadJobs({ search, status })` *without* an `AbortSignal`, so they can overlap with a debounced effect fetch and settle out of order.
  3. **Checked Code0's Gap B snippet:** `const debounceMs = searchQuery ? 250 : 0;` is identical to the existing code (not an actual behavioral change).
  4. **Applied minimal fix in `client/src/App.jsx`:** Added `latestRequestRef = useRef(0)` inside `loadJobs` itself (so both debounced effect fetches *and* manual/post-mutation refetches increment the sequence ID) and guarded `setJobs`, `setStats`, `setFetchError`, and `setLoading(false)` with `requestId === latestRequestRef.current`.
  5. Re-ran `npm --prefix client run lint` (**passed, 0 errors**) and `npm --prefix client run build` (**passed, `dist/` built in 3.99s**).
- **Final Outcome:**
  - **Partially Accepted (implemented the genuine `latestRequestRef` race-condition fix; rejected inaccurate closure/debounce claims).** The dashboard now ignores stale out-of-order responses across *all* fetch paths (debounced search, status filter, manual refresh, and post-mutation reloads).

---

## Activity 4 (Optional): Pending

*(Optionally run Prompt 4 in Code0 — Edge-Case API Test Plan — and paste the real output here.)*
