-- Task 1: sample data (fictional people only).
-- Dates are relative to NOW() so the queries always return rows.

INSERT INTO customers (full_name, email) VALUES
    ('Tendai Moyo',     'tendai@example.com'),   -- 1
    ('Rudo Chikwanha',  'rudo@example.com'),     -- 2
    ('Farai Ncube',     'farai@example.com'),    -- 3
    ('Nyasha Dube',     'nyasha@example.com');   -- 4: never sends a transfer

INSERT INTO recipients (customer_id, full_name) VALUES
    (1, 'Chipo Moyo'),        -- 1
    (1, 'Tatenda Sibanda'),   -- 2
    (2, 'Kuda Chikwanha'),    -- 3
    (3, 'Blessing Ncube'),    -- 4
    (3, 'Tapiwa Mlambo');     -- 5

-- fee = max(3% of amount, 2.00); total = amount + fee
INSERT INTO transfers (customer_id, recipient_id, amount, fee, total, status, created_at) VALUES
    (1, 1,   50.00,  2.00,   52.00, 'PAID',      NOW() - INTERVAL '5 days'),
    (1, 2,  100.00,  3.00,  103.00, 'PENDING',   NOW() - INTERVAL '2 hours'),
    (1, 1,  250.00,  7.50,  257.50, 'PAID',      NOW() - INTERVAL '1 day'),
    (1, 2,   20.00,  2.00,   22.00, 'PENDING',   NOW() - INTERVAL '10 minutes'),
    (2, 3, 1000.00, 30.00, 1030.00, 'PAID',      NOW() - INTERVAL '3 days'),
    (2, 3,  500.00, 15.00,  515.00, 'FAILED',    NOW() - INTERVAL '6 hours'),
    (2, 3,  200.00,  6.00,  206.00, 'PENDING',   NOW() - INTERVAL '3 hours'),
    (3, 4,   66.67,  2.00,   68.67, 'CANCELLED', NOW() - INTERVAL '2 days'),
    (3, 5,  300.00,  9.00,  309.00, 'PAID',      NOW() - INTERVAL '40 days'),
    (3, 4,  150.00,  4.50,  154.50, 'PAID',      NOW() - INTERVAL '4 hours'),
    (3, 5,   10.00,  2.00,   12.00, 'PENDING',   NOW() - INTERVAL '30 minutes');
