-- The most each answer can cost, in Cloudflare's units. The limit of the day is on their sum.
ALTER TABLE ai_requests ADD COLUMN units INTEGER NOT NULL DEFAULT 0;
