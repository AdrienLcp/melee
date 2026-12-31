-- Way back: ALTER TABLE tables DROP COLUMN city;
--
-- The city a table was opened from, as Cloudflare guesses it from the address,
-- so `/admin` shows where the game is played. `NULL` for a device that refused
-- audience measurement, and emptied by the daily purge thirty days after the
-- table closed (`CITY_RETENTION_MS`): the row stays, the place does not.
ALTER TABLE tables ADD COLUMN city TEXT;
