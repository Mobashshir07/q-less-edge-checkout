-- Q-LESS 2.0 Phase 2: store-specific product catalogue and stock ledger.
-- Apply after 001_create_stores.sql.

CREATE TABLE IF NOT EXISTS store_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    sku VARCHAR(64) NOT NULL,
    name VARCHAR(160) NOT NULL,
    description TEXT,
    category VARCHAR(80),
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(16) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT store_products_sku_not_blank CHECK (length(trim(sku)) > 0),
    CONSTRAINT store_products_name_not_blank CHECK (length(trim(name)) > 0),
    CONSTRAINT store_products_store_sku_unique UNIQUE (store_id, sku),
    CONSTRAINT store_products_id_store_unique UNIQUE (id, store_id)
);

CREATE INDEX IF NOT EXISTS store_products_store_status_idx
    ON store_products(store_id, status);

CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    quantity_change INTEGER NOT NULL CHECK (quantity_change <> 0),
    quantity_after INTEGER NOT NULL CHECK (quantity_after >= 0),
    reason VARCHAR(250) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT inventory_movements_product_store_fk
        FOREIGN KEY (product_id, store_id)
        REFERENCES store_products(id, store_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS inventory_movements_product_created_idx
    ON inventory_movements(product_id, created_at DESC);
