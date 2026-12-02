-- Way back: DROP INDEX reports_by_room;
--
-- The filter `/admin` offers by table code, and the one an erasure request
-- starts from: a report holds no person key, so a table code and a time window
-- are how one is found (docs/observability.md, _Erasing a report_).
CREATE INDEX reports_by_room ON reports (room_code, received_at);
