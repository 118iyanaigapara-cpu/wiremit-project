# Wiremit Transfers Service

First version of Wiremit's transfers service: customers send USD to saved recipients.
Fee = 3% of amount, minimum USD 2.00. Customer pays amount + fee. Amount must be USD 10–1,000.

**Stack:** Node.js 20 · Express · PostgreSQL 16 · Jest + Supertest · Docker Compose · GitHub Actions

## Project structure

```
.
├── db/
│   ├── schema.sql        # Task 1 – tables, keys, constraints
│   ├── seed.sql          # Task 1 – sample data
│   └── queries.sql       # Task 1 – reporting queries (a), (b), (c)
├── src/
│   ├── app.js            # Express app (imported by tests)
│   ├── server.js         # Starts the HTTP server
│   ├── db.js             # pg pool from env vars
│   ├── fees.js           # Task 2 – fixed fee calculation
│   ├── helpers.js        # id parsing, row → JSON, async error wrapper
│   └── routes/
│       ├── health.js     # GET /health
│       ├── transfers.js  # POST /transfers, GET /transfers/:id, PATCH /transfers/:id/cancel
│       └── customers.js  # GET /customers/:id/transfers
├── tests/
│   ├── fees.test.js      # Task 2 unit tests
│   └── transfers.test.js # Task 3 endpoint tests
├── Dockerfile            # Task 4
├── docker-compose.yml    # Task 4 – API + Postgres, loads schema & seed
├── .env.example          # Task 4 – copy to .env
└── .github/workflows/ci.yml  # Task 4 – runs tests on every push
```

## How to start

Needs Docker Desktop running.

```bash
cp .env.example .env        # Windows: copy .env.example .env  — then set DB_PASSWORD
docker compose up --build -d
curl http://localhost:3000/health     # {"status":"ok"}
```

Try it:

```bash
curl -X POST http://localhost:3000/transfers -H "Content-Type: application/json" \
     -d '{"customerId":1,"recipientId":2,"amount":100}'
curl -X PATCH http://localhost:3000/transfers/1/cancel
curl "http://localhost:3000/customers/1/transfers?status=PENDING"
```

Run the three report queries:

```bash
docker compose exec -T db psql -U wiremit -d wiremit < db/queries.sql
```

Reset the database (re-runs schema + seed): `docker compose down -v` then `docker compose up --build -d`.

## How to run the tests

```bash
npm install
docker compose up -d db     # endpoint tests need the seeded database on localhost:5432
npm test
```

`tests/fees.test.js` needs no database. CI (`.github/workflows/ci.yml`) starts Postgres, loads schema + seed, and runs `npm test` on every push.

## API

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | `{"status":"ok"}`, 503 if DB unreachable |
| POST | `/transfers` | body `{customerId, recipientId, amount}` → 201 / 400 |
| GET | `/transfers/{id}` | 200 / 404 |
| PATCH | `/transfers/{id}/cancel` | 200 / 404 / 409 if not PENDING |
| GET | `/customers/{id}/transfers?status=` | newest first |

## Where I chose to focus and why

Backend + data: a small, well-validated API whose rules are enforced twice — in the API (clear 400 messages)
and in the database (CHECK constraints, and a composite foreign key so a transfer's recipient must belong to
the same customer). Money is calculated in integer cents and stored as `NUMERIC`, never floats.
Cancelling uses one atomic `UPDATE ... WHERE status = 'PENDING'`, so two simultaneous cancels can't both succeed.

## Assumptions

- Fee is rounded to the nearest cent; amounts may have at most 2 decimal places.
- Amount limits (10 and 1,000) are inclusive.
- `amount` must be a JSON number (`"100"` as a string is rejected).
- A customer that doesn't exist on `POST /transfers` is a 400 (invalid input), as the brief groups it with validation;
  on `GET /customers/{id}/transfers` it is a 404.
- Query (b) counts only PENDING and PAID transfers — FAILED and CANCELLED moved no money.
- Seed dates are relative to `NOW()` so the queries always return rows. All seed data is fictional.
- No authentication — out of scope for this brief.

## Time plan (~4 hours)

| Time | Task |
|---|---|
| 0:00–0:45 | Task 1 – schema, seed, queries |
| 0:45–1:05 | Task 2 – fee fix + unit tests |
| 1:05–2:45 | Task 3 – endpoints + tests |
| 2:45–3:30 | Task 4 – Docker, compose, CI |
| 3:30–4:00 | README, cleanup, rehearse demo (Task 5) |

## Not finished / what I would do next

- Run endpoint tests against a separate, reset-per-run test database (today they add rows to the dev DB).
- Idempotency key on `POST /transfers` so a retried request can't create a duplicate transfer.
- Authentication, so a customer can only see and create their own transfers.
- Pagination on `GET /customers/{id}/transfers`.
- Proper migrations (e.g. node-pg-migrate) instead of init scripts.
