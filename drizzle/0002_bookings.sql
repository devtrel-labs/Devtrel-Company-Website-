CREATE TABLE bookings (
  uid TEXT PRIMARY KEY NOT NULL,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  event_at TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '',
  event_type TEXT NOT NULL DEFAULT '',
  start_time TEXT NOT NULL DEFAULT '',
  end_time TEXT NOT NULL DEFAULT '',
  attendee_name TEXT NOT NULL DEFAULT '',
  attendee_email TEXT NOT NULL DEFAULT '',
  attendee_timezone TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  service TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  timeline TEXT NOT NULL DEFAULT '',
  meeting_url TEXT NOT NULL DEFAULT '',
  rescheduled_to TEXT NOT NULL DEFAULT ''
);
CREATE INDEX bookings_start_time ON bookings (start_time);
