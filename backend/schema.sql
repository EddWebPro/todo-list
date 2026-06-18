CREATE TABLE IF NOT EXISTS users (
  id            BIGSERIAL PRIMARY KEY,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  avatar        TEXT,
  created_at    TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS todos (
  id           BIGSERIAL PRIMARY KEY,
  user_id      BIGINT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  description  TEXT    NOT NULL DEFAULT '',
  is_done      BOOLEAN NOT NULL DEFAULT false,
  created_at   TEXT    NOT NULL,
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_todos_user ON todos(user_id);

-- incremental columns added after the original release (idempotent for existing DBs)
ALTER TABLE todos ADD COLUMN IF NOT EXISTS due_date TEXT;
ALTER TABLE todos ADD COLUMN IF NOT EXISTS priority TEXT NOT NULL DEFAULT 'normal';
ALTER TABLE todos ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS tags (
  id         BIGSERIAL PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT   NOT NULL,
  color      TEXT   NOT NULL DEFAULT 'gray',
  created_at TEXT   NOT NULL,
  UNIQUE (user_id, name)
);

CREATE TABLE IF NOT EXISTS todo_tags (
  todo_id BIGINT NOT NULL REFERENCES todos(id) ON DELETE CASCADE,
  tag_id  BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (todo_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_todo_tags_tag ON todo_tags(tag_id);

CREATE TABLE IF NOT EXISTS subtasks (
  id         BIGSERIAL PRIMARY KEY,
  todo_id    BIGINT  NOT NULL REFERENCES todos(id) ON DELETE CASCADE,
  title      TEXT    NOT NULL,
  is_done    BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_subtasks_todo ON subtasks(todo_id);
