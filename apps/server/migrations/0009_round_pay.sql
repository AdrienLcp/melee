-- Way back: ALTER TABLE rounds DROP COLUMN pay;
--
-- How a round paid, kept at its reveal so a score somebody doubts can be
-- checked afterwards: the rules it was paid under (board, catch-up, clock),
-- every seat's awards with its stake and how far its pawn walked, and each
-- team pawn's walk. JSON, `roundPaySchema`. A seat is told apart by its pawn
-- (colour and head), never by its name, and a verdict holds no typed word.
-- `NULL` on a row kept before the column.
ALTER TABLE rounds ADD COLUMN pay TEXT;
