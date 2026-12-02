-- Data fix: Cailleach Dé Weingart-Ryan's name (first name "Cailleach Dé").
-- Matches her by email, or by any earlier spelling starting with "Caill".
UPDATE participants
SET name = 'Cailleach Dé Weingart-Ryan'
WHERE email = 'cailleachde@gmail.com' OR name LIKE 'Caill%';
