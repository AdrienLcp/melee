-- Way back: ALTER TABLE tables DROP COLUMN console_id;
--           ALTER TABLE tables DROP COLUMN browser_name;
--           ALTER TABLE tables DROP COLUMN system;
--           ALTER TABLE rounds DROP COLUMN stake_counts;
--
-- The device a table was opened from, which `/admin` groups tables into
-- sessions by: an id the device drew for itself, kept on it thirteen months at
-- most, never the address, beside the browser and the system its user agent
-- names. `NULL` for a device that refused audience measurement. And how many
-- seats took each help in a staked round, counted like the picks, never who.
ALTER TABLE tables ADD COLUMN console_id TEXT;
ALTER TABLE tables ADD COLUMN browser_name TEXT;
ALTER TABLE tables ADD COLUMN system TEXT;
ALTER TABLE rounds ADD COLUMN stake_counts TEXT;
