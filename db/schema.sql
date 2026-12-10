-- Task 1 - tables for the transfers service

CREATE TABLE customers (
    id          SERIAL PRIMARY KEY,
    full_name   VARCHAR(120) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE recipients (
    id           SERIAL PRIMARY KEY,
    customer_id  INTEGER      NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    full_name    VARCHAR(120) NOT NULL,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    -- needed for the foreign key in transfers below
    UNIQUE (id, customer_id)
);

CREATE TABLE transfers (
    id            SERIAL PRIMARY KEY,
    customer_id   INTEGER       NOT NULL REFERENCES customers(id),
    recipient_id  INTEGER       NOT NULL,
    amount        NUMERIC(12,2) NOT NULL CHECK (amount BETWEEN 10 AND 1000),
    fee           NUMERIC(12,2) NOT NULL CHECK (fee >= 2),
    total         NUMERIC(12,2) NOT NULL,
    status        VARCHAR(10)   NOT NULL DEFAULT 'PENDING'
                  CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CHECK (total = amount + fee),
    -- makes sure the recipient belongs to this customer
    FOREIGN KEY (recipient_id, customer_id) REFERENCES recipients (id, customer_id)
);

CREATE INDEX idx_transfers_customer_created ON transfers (customer_id, created_at DESC);
CREATE INDEX idx_transfers_status_created   ON transfers (status, created_at);
