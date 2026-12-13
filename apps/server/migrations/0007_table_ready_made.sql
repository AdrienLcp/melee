-- Way back: ALTER TABLE tables DROP COLUMN ready_made;
--           ALTER TABLE tables DROP COLUMN ready_made_changed;
--
-- The ready-made line-up a table loaded, by its id, and whether its host
-- changed anything of it since: `/admin` names the one a table played and
-- says when it was not played as shipped. `NULL` for a table on no
-- ready-made line-up, and for one closed before the columns.
ALTER TABLE tables ADD COLUMN ready_made TEXT;
ALTER TABLE tables ADD COLUMN ready_made_changed INTEGER;
