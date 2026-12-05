-- Way back: ALTER TABLE rounds DROP COLUMN label;
--
-- What a round dealt, in its bank's French words — a Black square theme, a
-- pair of rivers, a track's title and artist — so `/admin` names every game's
-- content and not the quiz's alone. Bank and catalogue text only: a line the
-- host wrote leaves it `null`, and no player's word is ever in it.
ALTER TABLE rounds ADD COLUMN label TEXT;
