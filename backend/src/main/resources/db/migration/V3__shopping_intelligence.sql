-- Shopping intelligence: marketplace offers stay separate from the master product.

CREATE TABLE marketplaces (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code        VARCHAR(40) NOT NULL UNIQUE,
    name        VARCHAR(100) NOT NULL,
    domain      VARCHAR(150),
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_offers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    marketplace_id  UUID NOT NULL REFERENCES marketplaces(id),
    external_id     VARCHAR(255) NOT NULL,
    title           VARCHAR(255),
    url             VARCHAR(800),
    price           NUMERIC(12, 2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'INR',
    availability    VARCHAR(30) NOT NULL DEFAULT 'IN_STOCK',
    seller          VARCHAR(150),
    last_synced_at  TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (marketplace_id, external_id)
);

CREATE INDEX idx_product_offers_product ON product_offers(product_id);
CREATE INDEX idx_product_offers_url ON product_offers(url);

ALTER TABLE price_history
    ADD COLUMN product_offer_id UUID REFERENCES product_offers(id) ON DELETE CASCADE;

CREATE INDEX idx_price_history_offer_date ON price_history(product_offer_id, recorded_at DESC);

CREATE TABLE wishlists (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, product_id)
);

CREATE INDEX idx_wishlists_user ON wishlists(user_id, created_at DESC);

CREATE TABLE price_alerts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    target_price  NUMERIC(12, 2) NOT NULL,
    currency      VARCHAR(3) NOT NULL DEFAULT 'INR',
    active        BOOLEAN NOT NULL DEFAULT TRUE,
    triggered_at  TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, product_id)
);

CREATE INDEX idx_price_alerts_user ON price_alerts(user_id, created_at DESC);

CREATE TABLE coupons (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    marketplace_id  UUID REFERENCES marketplaces(id),
    product_id      UUID REFERENCES products(id) ON DELETE CASCADE,
    code            VARCHAR(80) NOT NULL,
    description     TEXT,
    discount_type   VARCHAR(20) NOT NULL,
    discount_value  NUMERIC(12, 2) NOT NULL,
    expires_at      TIMESTAMPTZ,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(40) NOT NULL,
    title       VARCHAR(200) NOT NULL,
    body        TEXT NOT NULL,
    payload     JSONB NOT NULL DEFAULT '{}',
    read_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);

CREATE TABLE product_matches (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    matched_product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    confidence          NUMERIC(5, 4) NOT NULL,
    match_reason        VARCHAR(200),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (product_id, matched_product_id),
    CHECK (product_id <> matched_product_id)
);

INSERT INTO marketplaces (code, name, domain) VALUES
    ('AMAZON', 'Amazon', 'amazon.'),
    ('FLIPKART', 'Flipkart', 'flipkart.'),
    ('MYNTRA', 'Myntra', 'myntra.'),
    ('CROMA', 'Croma', 'croma.'),
    ('RELIANCE_DIGITAL', 'Reliance Digital', 'reliancedigital.');

INSERT INTO product_offers (product_id, marketplace_id, external_id, title, url, price, currency, seller, last_synced_at)
SELECT ps.product_id, m.id, ps.external_id, p.name, ps.url, COALESCE(ps.price, p.base_price, 0),
       COALESCE(p.currency, 'INR'), m.name, ps.last_synced_at
FROM product_sources ps
JOIN products p ON p.id = ps.product_id
JOIN marketplaces m ON m.code = ps.platform
WHERE COALESCE(ps.price, p.base_price) IS NOT NULL;

INSERT INTO product_offers (product_id, marketplace_id, external_id, title, url, price, currency, seller, last_synced_at)
SELECT p.id, m.id, 'amz-' || p.slug, p.name,
       'https://www.amazon.in/dp/' || upper(substr(md5(p.slug), 1, 10)),
       p.base_price, COALESCE(p.currency, 'INR'), 'Amazon', NOW()
FROM products p
JOIN marketplaces m ON m.code = 'AMAZON'
WHERE p.base_price IS NOT NULL
  AND p.active = TRUE
  AND NOT EXISTS (
      SELECT 1 FROM product_offers o
      WHERE o.product_id = p.id AND o.marketplace_id = m.id
  );

INSERT INTO price_history (product_id, product_offer_id, price, recorded_at)
SELECT product_id, id, ROUND(price * 1.12, 2), NOW() - INTERVAL '45 days' FROM product_offers
UNION ALL
SELECT product_id, id, ROUND(price * 1.05, 2), NOW() - INTERVAL '21 days' FROM product_offers
UNION ALL
SELECT product_id, id, ROUND(price * 0.97, 2), NOW() - INTERVAL '7 days' FROM product_offers
UNION ALL
SELECT product_id, id, price, NOW() FROM product_offers;
