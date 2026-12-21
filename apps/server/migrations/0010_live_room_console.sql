-- Way back: ALTER TABLE rooms_live DROP COLUMN console_id;
--           ALTER TABLE rooms_live DROP COLUMN browser_name;
--           ALTER TABLE rooms_live DROP COLUMN system;
--
-- The device an open room was opened from, the same three facts `tables`
-- keeps once it closes, so `/admin` names it while it still plays.
ALTER TABLE rooms_live ADD COLUMN console_id TEXT;
ALTER TABLE rooms_live ADD COLUMN browser_name TEXT;
ALTER TABLE rooms_live ADD COLUMN system TEXT;
