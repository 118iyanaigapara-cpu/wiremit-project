# Wiremit Transfers Service

![CI](https://github.com/118iyanaigapara-cpu/wiremit-project/actions/workflows/ci.yml/badge.svg)

A small transfers API for the Wiremit GT practical. Customers send USD to their saved recipients.
The fee is 3% of the amount (minimum $2), the customer pays amount + fee, and amounts have to be between $10 and $1,000.

Built with Node.js (Express), PostgreSQL, Jest/Supertest for tests, Docker Compose and GitHub Actions.

## Running it

You need Docker running.

```bash
cp .env.example .env          # on Windows: copy .env.example .env
docker compose up --build -d
curl http://localhost:3000/health
```

That starts Postgres and the API. The first time the database starts it runs `db/schema.sql` and `db/seed.sql`.

Some requests to try:

```bash
curl -X POST http://localhost:3000/transfers -H "Content-Type: application/json" -d '{"customerId":1,"recipientId":2,"amount":100}'
curl http://localhost:3000/transfers/1
curl -X PATCH http://localhost:3000/transfers/2/cancel
curl "http://localhost:3000/customers/1/transfers?status=PENDING"
```

Running the three queries from Task 1:

```bash
docker compose exec -T db psql -U wiremit -d wiremit < db/queries.sql
```

To start again with fresh data: `docker compose down -v` and then `docker compose up --build -d`.

## Tests

```bash
npm install
docker compose up -d db
npm test
```

The fee tests don't need the database, the endpoint tests do. GitHub Actions runs everything on each push (`.github/workflows/ci.yml`).

## Endpoints

| Method | Path | Returns |
|---|---|---|
| GET | /health | `{"status":"ok"}`, or 503 if the db is down |
| POST | /transfers | 201 with the new transfer, 400 if the input is wrong |
| GET | /transfers/{id} | the transfer, or 404 |
| PATCH | /transfers/{id}/cancel | 200, 404, or 409 if it isn't PENDING |
| GET | /customers/{id}/transfers | newest first, optional `?status=` |

## Where I focused

Mostly the backend and database side. I wanted the rules to hold even if something slips past the API, so the
database has its own checks (amount range, allowed statuses, total = amount + fee) and a foreign key on
(recipient_id, customer_id) so you can't save a transfer to someone else's recipient.

Money is worked out in cents and stored as NUMERIC so there are no rounding surprises. Cancelling is a single
`UPDATE ... WHERE status = 'PENDING'` so two cancel requests at the same time can't both succeed.

## Assumptions

- $10 and $1,000 are both allowed (inclusive).
- Fees are rounded to the nearest cent, and amounts can have at most 2 decimal places.
- `amount` has to be sent as a number, not a string.
- If the customer in a POST doesn't exist I return 400 since it's bad input. For `GET /customers/{id}/transfers` it's a 404.
- For query (b) I only counted PENDING and PAID transfers, since failed and cancelled ones didn't move any money.
- The seed data is made up and uses dates relative to now so the queries always show something.

## What I'd do next

- Use a separate test database that gets reset for each run (right now the tests add rows to the dev db).
- Add an idempotency key to POST /transfers so retries don't create duplicates.
- Authentication so customers can only see their own transfers.
- Pagination on the customer transfers list.
- A proper migrations tool instead of the init scripts.
