-- Way back: DROP TABLE rounds; DROP TABLE tables;
--
-- One row per round revealed or dropped, and one per table as it closes, kept
-- 13 months (`LEDGER_RETENTION_MS`). The two meet on `table_id`, drawn at random
-- as the table opens and never its code. No column holds a nickname, an answer,
-- typed text, a session or an address: `choice_counts` counts picks per
-- candidate, and `flags` how many screens asked for the question to be looked
-- at again.
CREATE TABLE rounds (
  round_id TEXT PRIMARY KEY,
  table_id TEXT NOT NULL,
  ended_at INTEGER NOT NULL,
  game TEXT NOT NULL,
  rubric TEXT,
  mode TEXT NOT NULL,
  language TEXT,
  content_id TEXT,
  level TEXT,
  tier TEXT,
  players INTEGER NOT NULL,
  answers INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  median_ms INTEGER,
  choice_counts TEXT,
  flags INTEGER NOT NULL DEFAULT 0,
  is_dropped INTEGER NOT NULL,
  is_own INTEGER NOT NULL,
  is_driven INTEGER NOT NULL,
  build TEXT NOT NULL
);

CREATE INDEX rounds_by_ended_at ON rounds (ended_at);
CREATE INDEX rounds_by_content ON rounds (game, content_id);

CREATE TABLE tables (
  table_id TEXT PRIMARY KEY,
  opened_at INTEGER NOT NULL,
  closed_at INTEGER NOT NULL,
  peak_seats INTEGER NOT NULL,
  had_wall INTEGER NOT NULL,
  games TEXT NOT NULL,
  rounds INTEGER NOT NULL,
  ending TEXT NOT NULL CHECK (ending IN ('closed', 'abandoned', 'idle')),
  door TEXT,
  is_own INTEGER NOT NULL,
  is_driven INTEGER NOT NULL,
  build TEXT NOT NULL
);

CREATE INDEX tables_by_closed_at ON tables (closed_at);
