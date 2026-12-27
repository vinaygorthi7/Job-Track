# JobTrack — Job Application Tracker

A full-stack MERN (MongoDB, Express, React, Node.js) application to track, search, filter, and manage job applications from initial submission to final offer.

## Features

- **Full CRUD Management:** Add, view, edit, and delete job applications.
- **Pipeline Status Tracking:** Track applications across `Applied`, `Assessment`, `Interview`, `Offered`, and `Rejected`.
- **Dashboard Statistics:** Real-time summary cards displaying counts for every status (clicking a card filters the table).
- **Search & Filtering:** Debounced search by company or role, combined with status filtering.
- **Validation & Error Handling:** Both client-side and Mongoose schema validation, clean HTTP error responses, loading states, and user-friendly feedback toasts.
- **Responsive UI:** Clean dashboard layout with a collapsible sidebar drawer for mobile screens, status badges, and accessible confirmation modals.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Axios, Lucide React, CSS |
| Backend | Node.js, Express 5, Mongoose 9, CORS, dotenv |
| Database | MongoDB Atlas |
| Tools | VS Code, Code0 Extension, Git & GitHub |

## Project Structure

```text
jobtrack/
├── client/
│   ├── src/
│   │   ├── api/jobApi.js
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── JobModal.jsx
│   │   │   ├── JobTable.jsx
│   │   │   ├── JobToolbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCards.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/db.js
│   ├── controllers/jobController.js
│   ├── middleware/errorMiddleware.js
│   ├── models/Job.js
│   ├── routes/jobRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── docs/
│   └── CODE0_LOG.md
├── .gitignore
└── README.md
```

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/vinaygorthi7/Job-Track.git
cd "job track"
```

### 2. Configure MongoDB Atlas

1. Create a free account/cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access (save the username and password).
3. Under **Network Access**, allow your current IP address (or `0.0.0.0/0` temporarily for development).
4. Click **Connect → Drivers → Node.js** and copy the connection string.
5. Copy `server/.env.example` to `server/.env` and replace `MONGO_URI` with your connection string:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/jobtrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Security Note:** Never commit `server/.env` or hardcode credentials in source code. It is already listed in `.gitignore`.

### 3. Install dependencies & run the backend

```bash
cd server
npm install
npm run dev
```

The API server runs at `http://localhost:5000`.

### 4. Install dependencies & run the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server health & database connection status |
| `GET` | `/api/jobs` | Get all jobs (supports `?search=...` and `?status=...`) |
| `GET` | `/api/jobs/:id` | Get a single job application by ID |
| `POST` | `/api/jobs` | Create a new job application |
| `PUT` | `/api/jobs/:id` | Update an existing job application |
| `DELETE` | `/api/jobs/:id` | Delete a job application |

### Example Request Body (`POST /api/jobs`)

```json
{
  "company": "Acme Corp",
  "role": "Junior MERN Developer",
  "status": "Applied",
  "location": "Remote",
  "appliedDate": "2026-12-27",
  "salary": "$75,000",
  "jobUrl": "https://careers.example.com/jobs/101",
  "notes": "Submitted portfolio link and resume."
}
```

## Testing Results

Executed against the live MongoDB Atlas cluster (`db=jobtrack`) on **2026-12-27** (temporary test records were deleted and verified removed afterwards):

- [x] `GET /api/health` returns HTTP `200` with `database: "connected"`
- [x] `POST /api/jobs` creates a new application (HTTP `201`)
- [x] `GET /api/jobs` returns saved applications and accurate dashboard `stats` (HTTP `200`)
- [x] `GET /api/jobs/:id` returns a single application (HTTP `200`)
- [x] `GET /api/jobs?search=...` filters by company or role (HTTP `200`)
- [x] `GET /api/jobs?status=...&search=...` filters by status and search combined (HTTP `200`)
- [x] `PUT /api/jobs/:id` updates an application and recalculates `stats` (HTTP `200`)
- [x] `DELETE /api/jobs/:id` deletes an application and removes it from Atlas (HTTP `200`)
- [x] Invalid input returns clear HTTP `400` / `404` responses:
  - Missing required fields (`company` / `role`) → `400`
  - Invalid `jobUrl` → `400`
  - Invalid `status` on create, update, or filter → `400`
  - Malformed ObjectId → `400`
  - Nonexistent valid ObjectId → `404`
- [x] Frontend lint (`eslint .`) and production build (`vite build`) pass with 0 errors
- [ ] Browser UI end-to-end verification (add, edit, delete, and confirm data persists after page refresh)

## Screenshots

Add screenshots to a `docs/screenshots/` folder and link them here before final submission:

- Dashboard view (with sample applications)
- Add / Edit Application modal
- Filtered search view
- Mobile responsive layout

## Code0 Usage Documentation

Three real development review activities performed with the **CodeZero (`frigga.code0`)** VS Code extension—including prompts, Code0 suggestions, independent verification results, and final outcomes—are documented in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md).
