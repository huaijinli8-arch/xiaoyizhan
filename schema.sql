CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  student_id TEXT UNIQUE NOT NULL,
  phone TEXT,
  campus TEXT,
  avatar TEXT,
  joined_at TEXT
);

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  price REAL,
  original_price REAL,
  condition TEXT,
  description TEXT,
  campus TEXT,
  location TEXT,
  seller_name TEXT,
  emoji TEXT,
  color TEXT,
  status TEXT,
  views INTEGER DEFAULT 0,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  type TEXT,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  deadline TEXT,
  reward REAL,
  publisher_name TEXT,
  status TEXT,
  acceptor_name TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  description TEXT,
  price REAL,
  unit TEXT,
  provider TEXT,
  rating REAL,
  orders INTEGER,
  campus TEXT,
  emoji TEXT,
  color TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  task_id TEXT,
  title TEXT,
  reward REAL,
  acceptor TEXT,
  status TEXT,
  created_at TEXT
);
