-- Way back: ALTER TABLE rooms_live DROP COLUMN game_count;
--           ALTER TABLE rooms_live DROP COLUMN ready_made;
--           ALTER TABLE rooms_live DROP COLUMN round_count;
--
-- What `/admin` names an open room by: the ready-made evening it plays, how
-- many different games its line-up holds and how many rounds it runs to, not
-- only the game its next round is on.
ALTER TABLE rooms_live ADD COLUMN game_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE rooms_live ADD COLUMN ready_made TEXT;
ALTER TABLE rooms_live ADD COLUMN round_count INTEGER;
