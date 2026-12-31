-- Way back: DROP TABLE usage_alerts;
--
-- The Cloudflare usage alerts already mailed on a UTC day, so the hourly check
-- mails each one once (docs/operations/hosting.md).
CREATE TABLE usage_alerts (
  day TEXT NOT NULL,
  alert TEXT NOT NULL,
  PRIMARY KEY (day, alert)
) WITHOUT ROWID;
