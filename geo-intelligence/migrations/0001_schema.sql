CREATE TABLE IF NOT EXISTS questions (id TEXT PRIMARY KEY, language TEXT NOT NULL CHECK(language IN ('es','en')), question TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS observations (id INTEGER PRIMARY KEY, tested_at TEXT NOT NULL, platform TEXT NOT NULL, question_id TEXT NOT NULL REFERENCES questions(id), mentioned INTEGER CHECK(mentioned IN (0,1)), rank INTEGER CHECK(rank>0), notes TEXT, sources TEXT, competitors TEXT, session_context TEXT);
CREATE TABLE IF NOT EXISTS seo_snapshots (id INTEGER PRIMARY KEY, observed_at TEXT NOT NULL, period TEXT NOT NULL, clicks INTEGER, impressions INTEGER, ctr REAL, position REAL);
CREATE INDEX IF NOT EXISTS observations_lookup ON observations(platform,question_id,tested_at);
