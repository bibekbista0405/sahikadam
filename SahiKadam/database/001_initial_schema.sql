-- SahiKadam Phase 1 relational foundation (PostgreSQL)
-- Apply only after configuring a real PostgreSQL database and reviewing the schema.

CREATE TABLE IF NOT EXISTS service_categories (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    name_en VARCHAR(120) NOT NULL,
    name_ne VARCHAR(120) NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(100) PRIMARY KEY,
    category_id BIGINT REFERENCES service_categories(id),
    title_en VARCHAR(180) NOT NULL,
    title_ne VARCHAR(180) NOT NULL,
    description_en TEXT NOT NULL,
    description_ne TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pilot', 'planned', 'published', 'archived')),
    official_url TEXT NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'needs_verification'
        CHECK (verification_status IN ('verified', 'needs_verification', 'rejected')),
    last_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS government_portals (
    id BIGSERIAL PRIMARY KEY,
    service_id VARCHAR(100) REFERENCES services(id) ON DELETE SET NULL,
    hostname VARCHAR(255) NOT NULL UNIQUE,
    official_url TEXT NOT NULL,
    ownership_source TEXT,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'needs_verification'
        CHECK (verification_status IN ('verified', 'needs_verification', 'rejected')),
    verified_by VARCHAR(120),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_status ON services(status);
CREATE INDEX IF NOT EXISTS idx_portals_verification ON government_portals(verification_status);
