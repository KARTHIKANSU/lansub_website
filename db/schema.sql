-- Lansub Industrial Digital Twin & Sovereign SLM Database Schema
-- Target Engine: PostgreSQL 16 + TimescaleDB + pgvector

CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Digital Twin Asset Registry
CREATE TABLE assets (
  asset_id            TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  asset_type          TEXT NOT NULL,
  category            TEXT NOT NULL,
  pid_ref             TEXT,
  operating_status    TEXT NOT NULL CHECK (operating_status IN ('Normal', 'Warning', 'Critical')),
  corrosion_status    TEXT NOT NULL DEFAULT 'Normal',
  inspection_status   TEXT NOT NULL DEFAULT 'Current',
  maintenance_status  TEXT NOT NULL DEFAULT 'Normal',
  last_inspection_at  DATE,
  next_inspection_due DATE,
  glb_model_path      TEXT,
  pos_x               DOUBLE PRECISION NOT NULL,
  pos_y               DOUBLE PRECISION NOT NULL,
  pos_z               DOUBLE PRECISION NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Industrial Sensor Metadata & Protocol Bindings
CREATE TABLE sensors (
  sensor_id       TEXT PRIMARY KEY,
  asset_id        TEXT NOT NULL REFERENCES assets(asset_id) ON DELETE CASCADE,
  category        TEXT NOT NULL, -- Vibration, Temperature, Pressure, Flow, Level, Acoustic, Gas, Corrosion, Motor Current, Energy
  scada_tag       TEXT NOT NULL UNIQUE,
  protocol        TEXT NOT NULL CHECK (protocol IN ('OPC UA', 'Modbus TCP', 'MQTT', 'Siemens PLC', 'Historian')),
  endpoint_uri    TEXT NOT NULL,
  unit            TEXT NOT NULL,
  threshold_warn  DOUBLE PRECISION,
  threshold_crit  DOUBLE PRECISION,
  is_simulated    BOOLEAN NOT NULL DEFAULT TRUE
);

-- 3. Time-Series Telemetry Hypertable
CREATE TABLE sensor_telemetry (
  time            TIMESTAMPTZ NOT NULL,
  sensor_id       TEXT NOT NULL REFERENCES sensors(sensor_id) ON DELETE CASCADE,
  asset_id        TEXT NOT NULL,
  value           DOUBLE PRECISION NOT NULL,
  quality_code    INTEGER NOT NULL DEFAULT 192, -- OPC-UA Good
  is_simulated    BOOLEAN NOT NULL DEFAULT TRUE
);

SELECT create_hypertable('sensor_telemetry', 'time', if_not_exists => TRUE);
CREATE INDEX idx_telemetry_asset_time ON sensor_telemetry (asset_id, time DESC);

-- 4. Deterministic Safety Events & Alarm Log
CREATE TABLE safety_events (
  event_id            TEXT PRIMARY KEY,
  asset_id            TEXT NOT NULL REFERENCES assets(asset_id),
  zone                TEXT NOT NULL,
  category            TEXT NOT NULL,
  severity            TEXT NOT NULL CHECK (severity IN ('Critical', 'Warning', 'Advisory')),
  evidence_source     TEXT NOT NULL,
  deterministic_rule  TEXT NOT NULL,
  recommended_resp    TEXT NOT NULL,
  assigned_role       TEXT NOT NULL,
  acknowledged        BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_by     TEXT,
  acknowledged_at     TIMESTAMPTZ,
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. CMMS Work Orders & Human Approval Gate
CREATE TABLE work_orders (
  work_order_id       TEXT PRIMARY KEY,
  asset_id            TEXT NOT NULL REFERENCES assets(asset_id),
  title               TEXT NOT NULL,
  priority            TEXT NOT NULL CHECK (priority IN ('Critical', 'High', 'Scheduled')),
  status              TEXT NOT NULL CHECK (status IN ('Awaiting Approval', 'Approved & Sent to CMMS', 'Completed')),
  sop_ref             TEXT,
  slm_recommendation  TEXT,
  approved_by         TEXT,
  approved_role       TEXT,
  approved_at         TIMESTAMPTZ,
  cmms_external_id    TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Sovereign SLM RAG Vector Corpus with RBAC Metadata
CREATE TABLE rag_documents (
  doc_id          TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  doc_type        TEXT NOT NULL,
  revision        TEXT NOT NULL,
  min_role        TEXT NOT NULL CHECK (min_role IN ('Operator', 'HSE Officer', 'Reliability Engineer', 'Plant Director')),
  asset_ids       TEXT[] NOT NULL DEFAULT '{}',
  content         TEXT NOT NULL,
  embedding       VECTOR(1024), -- Local air-gapped embedding model dimension
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rag_embedding ON rag_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 50);

-- 7. Immutable Zero-Egress & Human-in-the-Loop Audit Trail
CREATE TABLE audit_logs (
  audit_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_role      TEXT NOT NULL,
  action_type     TEXT NOT NULL,
  target_id       TEXT NOT NULL,
  payload         JSONB NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
