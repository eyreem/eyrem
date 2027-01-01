-- One line for each answer asked, to hold the limit of the day. It never holds a word of the chat.
CREATE TABLE ai_requests (
  request_id TEXT PRIMARY KEY,
  day        TEXT NOT NULL
) STRICT;
CREATE INDEX ai_requests_day ON ai_requests (day);
