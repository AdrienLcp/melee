-- Way back: ALTER TABLE tables DROP COLUMN settings;
--           ALTER TABLE tables DROP COLUMN ready_made_settings;
--
-- The settings a table closed on, and those of the ready-made line-up it
-- loaded as it loaded them, so `/admin` lists every setting and marks the
-- ones its host changed. JSON, with every word the host typed — a line-up's
-- name, a playlist, a search, a category of their own — written out as `…`.
-- `NULL` on a row kept before the columns, and for a table on no ready-made.
ALTER TABLE tables ADD COLUMN settings TEXT;
ALTER TABLE tables ADD COLUMN ready_made_settings TEXT;
