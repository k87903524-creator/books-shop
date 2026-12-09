-- =====================================================================
-- 결제 기능을 위한 스키마 변경 DDL
-- =====================================================================

-- 1. order_status 에 'failed' 추가
ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'failed';

-- 2. orders 테이블에 결제에 필요한 컬럼 추가
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_name  VARCHAR(200) NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS used_points INTEGER      NOT NULL DEFAULT 0;

-- 3. payments 테이블 신규 ENUM 타입 생성
CREATE TYPE IF NOT EXISTS payment_status AS ENUM ('paid', 'failed', 'virtual_account_issued');
CREATE TYPE IF NOT EXISTS pay_method     AS ENUM ('card', 'virtual_account', 'transfer', 'mobile', 'easy_pay');

-- 4. payments 테이블 신규 생성
CREATE TABLE IF NOT EXISTS payments (
    payment_id    VARCHAR(100)   PRIMARY KEY,
    order_id      VARCHAR(100)   NOT NULL REFERENCES orders(order_id),
    user_id       VARCHAR(100)   NOT NULL REFERENCES users(user_id),
    tx_id         VARCHAR(100),
    channel_key   VARCHAR(100)   NOT NULL,
    pg_provider   VARCHAR(50),
    status        payment_status NOT NULL,
    pay_method    pay_method,
    total_amount  INTEGER        NOT NULL CHECK (total_amount >= 0),
    currency      VARCHAR(10)    NOT NULL DEFAULT 'KRW',
    order_name    VARCHAR(200)   NOT NULL,
    fail_reason   TEXT,
    fail_code     VARCHAR(50),
    raw_response  JSONB,
    paid_at       TIMESTAMPTZ,
    created_at    TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user  ON payments(user_id);
