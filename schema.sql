CREATE TABLE IF NOT EXISTS leads(
 id TEXT PRIMARY KEY, created INTEGER NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, city TEXT NOT NULL,
 service TEXT NOT NULL, message TEXT NOT NULL, channel TEXT NOT NULL, landing TEXT NOT NULL,
 page TEXT NOT NULL, campaign TEXT NOT NULL, session TEXT NOT NULL, fingerprint TEXT NOT NULL,
 stage TEXT NOT NULL DEFAULT 'New', revenue_cents INTEGER NOT NULL DEFAULT 0, notes TEXT NOT NULL DEFAULT '',
 notification TEXT NOT NULL DEFAULT 'pending', test INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS lead_created ON leads(created);
CREATE INDEX IF NOT EXISTS fingerprint_time ON leads(fingerprint,created);
CREATE TABLE IF NOT EXISTS events(
 id TEXT PRIMARY KEY, created INTEGER NOT NULL, event TEXT NOT NULL, placement TEXT NOT NULL,
 channel TEXT NOT NULL, landing TEXT NOT NULL, page TEXT NOT NULL, campaign TEXT NOT NULL, session TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS events_time ON events(created);
CREATE TABLE IF NOT EXISTS quota (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS auth (digest TEXT PRIMARY KEY, kind TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE VIEW IF NOT EXISTS daily AS
 SELECT date(created,'unixepoch') AS day_utc, channel, landing, SUM(event='visit') AS visits, SUM(event='phone_click') AS phone_taps,
 SUM(event='estimate_start') AS form_starts, SUM(event IN ('saved','Won')) AS saved_forms, SUM(event='Won') AS won, SUM(cents)/100.0 AS revenue
 FROM (SELECT created,channel,landing,event,0 AS cents FROM events WHERE test=0 UNION ALL
 SELECT created,channel,landing,CASE WHEN stage='Won' THEN 'Won' ELSE 'saved' END,CASE WHEN stage='Won' THEN revenue_cents ELSE 0 END FROM leads WHERE test=0 AND stage NOT IN ('Spam','Duplicate'))
 GROUP BY 1,2,3;
CREATE TABLE IF NOT EXISTS calls (
 event_id TEXT PRIMARY KEY, stage TEXT NOT NULL, revenue_cents INTEGER NOT NULL DEFAULT 0,
 notes TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS discovery (
  id INTEGER PRIMARY KEY CHECK(id=1), accepted TEXT NOT NULL DEFAULT '{}',
  attempted INTEGER NOT NULL, status INTEGER NOT NULL, submitted INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS handoffs (
 lead_id TEXT PRIMARY KEY REFERENCES leads(id) ON DELETE CASCADE,
 recorded INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS lead_milestones (
 kind TEXT NOT NULL CHECK(kind IN ('form','call')),
 ref TEXT NOT NULL,
 qualified_at INTEGER NOT NULL,
 booked_at INTEGER,
 PRIMARY KEY (kind,ref)
);
