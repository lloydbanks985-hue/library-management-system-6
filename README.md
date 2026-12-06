# <Project Name> Library Management Systems

> One-line pitch. Aligned with **SDG <number>: <goal name>** (e.g. SDG 4: Quality Education).

## Live Demo
- Frontend: https://<your-client-url> https://mystic-hub-dev.github.io/foodie/
- Backend API: https://<your-api-url>
- Demo video / slides: <link> https://canva.link/e07x42yvd7utd75

## Features
- [ ] Authentication (register, login, role-based access: reader / librarian)
- [ ] Book catalogue with search and filters
- [ ] Reading list
- [ ] Borrow requests (reader requests, librarian approves/rejects/marks returned)
- [ ] Automatic late-return fines
- [ ] Study-space bookings with server-side conflict detection
- [ ] Admin dashboard (borrow requests, bookings)
- [ ] **Advanced feature:** <name + one-sentence description>

## SDG Alignment
Explain in 3–4 sentences how the product supports the chosen SDG(s) and who benefits.

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, <UI library> |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL + Prisma |
| Auth | JWT |
| Testing | Jest, Supertest |
| Hosting | <Vercel/Render/Railway...> |

## Screenshots
| Page | Screenshot |
|---|---|
| Home / catalogue | ![](docs/screenshots/catalogue.png) |
| Reading list | ![](docs/screenshots/reading-list.png) |
| Admin: borrow requests | ![](docs/screenshots/admin-borrow.png) |
| Space booking | ![](docs/screenshots/booking.png) |
| Advanced feature | ![](docs/screenshots/advanced.png) |

## Setup
### Prerequisites
Node 20+, PostgreSQL 15+, npm

### API
```bash
cd api
cp .env.example .env      # set DATABASE_URL, JWT_SECRET
npm install
npx prisma migrate dev
npx prisma db seed        # if applicable
npm run start:dev
```

### Client
```bash
cd client
cp .env.example .env      # set VITE_API_URL
npm install
npm run dev
```

### Tests
```bash
cd api
npm test            # unit
npm run test:e2e    # e2e
```

## API Overview
| Method | Route | Access | Description |
|---|---|---|---|
| POST | /borrow-requests | user | Request a book from reading list |
| GET | /borrow-requests | librarian | List requests |
| PATCH | /borrow-requests/:id | librarian | Update status, compute fine |
| POST | /bookings | user | Book a space (409 on overlap) |
| GET | /bookings | librarian | View all bookings |

## Team
See [CONTRIBUTIONS.md](CONTRIBUTIONS.md).
