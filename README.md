# Media & Posts Management App

[**עברית**](README.he.md) | English

A full-stack app for managing **todos, posts, comments and photo albums**, with user registration and login.

## Tech stack

| Layer | Technologies |
|---|---|
| Client | React 19, Vite, React Router |
| Server | Node.js, Express 5, REST API |
| Database | MySQL (InnoDB, foreign keys with cascading deletes) |
| Auth | JWT, passwords hashed with bcrypt |

## Highlights

- **Authentication:** register / login, JWT sent on every request, expired tokens return the user to the login page.
- **Authorization:** users can edit or delete only their own todos, posts, comments and albums (`403` otherwise); album photos are private to the album's owner.
- **Server-side validation** of every input, consistent error codes (400 / 401 / 403 / 404 / 409), centralized error handling, CORS limited to the client origin.
- **Relational schema** with cascading deletes (deleting a post removes its comments, deleting an album removes its photos) and a transactional signup (user + password hash are created together or not at all).
- Photo pagination (`_start` / `_limit`), search and filter on todos and posts.

## Project structure

```
media-posts-app/
├── client/              # React app
├── server/
│   ├── config/          # env + MySQL connection pool
│   ├── controllers/     # request handling, validation, ownership checks
│   ├── middleware/      # JWT auth, error handling
│   ├── models/          # SQL queries
│   ├── routes/
│   ├── scripts/         # initDb.js (schema), seed.js (demo data)
│   └── utils/
└── database/
    ├── schema.sql
    └── seed-data.json   # demo data (4 users with posts, todos and albums)
```

## Getting started

Requirements: **Node.js 20+** and **MySQL 8** (or MariaDB 10.5+) running locally.

```bash
# 1. Install dependencies (root, server and client)
npm run install:all

# 2. Configure the server
cd server
cp .env.example .env
#   fill in MYSQL_USER / MYSQL_PASSWORD and JWT_SECRET (a random string, 16+ chars):
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
cd ..

# 3. Configure the client
cp client/.env.example client/.env

# 4. Create the tables and load the demo data
npm run db:setup        # WARNING: drops and recreates the app's tables

# 5. Run (API on :3000, client on :5173)
npm run dev
```

Open http://localhost:5173 and log in with a demo account:
`Bret` / `hildegard.org` or `Antonette` / `anastasia.net` - or register a new user.

## API

All routes except the first three require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| GET | `/users/exists?username=` | Is the username taken → `{exists}` |
| POST | `/users` | Register (with address and company) → `{token, user}` |
| POST | `/users/login` | Login → `{token, user}` |
| GET | `/users/:id` | Full profile (own profile only) |
| GET / POST | `/todos` | List own todos / create |
| PATCH / DELETE | `/todos/:id` | Partial update (`title`, `completed`) / delete |
| GET / POST | `/posts` | List all posts / create |
| PATCH / DELETE | `/posts/:id` | Update / delete (also deletes its comments) |
| GET / POST | `/comments?postId=` , `/comments` | List a post's comments / create |
| PATCH / DELETE | `/comments/:id` | Update / delete |
| GET / POST | `/albums` | List own albums / create |
| GET / PATCH / DELETE | `/albums/:id` | Album (owner only) |
| GET | `/photos?albumId=&_start=&_limit=` | Photos of an album, paginated |
| POST / PATCH / DELETE | `/photos`, `/photos/:id` | Manage photos |
| GET | `/health` | Health check |

## Possible next steps

- Rate limiting on `/users/login` and `helmet` before deploying publicly.
- Store the token in an httpOnly cookie instead of `localStorage`.
- Automated tests (API integration tests, component tests).
