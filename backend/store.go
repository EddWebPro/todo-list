package main

import (
	"database/sql"
	_ "embed"
	"strconv"
	"strings"

	_ "github.com/jackc/pgx/v5/stdlib"
)

//go:embed schema.sql
var schemaSQL string

func openDB(dsn string) (*sql.DB, error) {
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(10)
	if err := db.Ping(); err != nil {
		return nil, err
	}
	// pgx's database/sql driver uses the extended protocol → one statement per
	// Exec, so run the schema statement-by-statement.
	for _, stmt := range strings.Split(schemaSQL, ";") {
		s := strings.TrimSpace(stmt)
		if s == "" {
			continue
		}
		if _, err := db.Exec(s); err != nil {
			return nil, err
		}
	}
	return db, nil
}

type scanner interface{ Scan(dest ...any) error }

// ─── users ───────────────────────────────────────────────

type userRow struct {
	id           int64
	name         string
	email        string
	passwordHash string
	avatar       sql.NullString
	createdAt    string
}

func (u userRow) toJSON() userJSON {
	var av *string
	if u.avatar.Valid {
		s := u.avatar.String
		av = &s
	}
	return userJSON{
		ID:        strconv.FormatInt(u.id, 10),
		Name:      u.name,
		Email:     u.email,
		Avatar:    av,
		CreatedAt: u.createdAt,
	}
}

const userCols = "id, name, email, password_hash, avatar, created_at"

func scanUser(s scanner) (userRow, error) {
	var u userRow
	err := s.Scan(&u.id, &u.name, &u.email, &u.passwordHash, &u.avatar, &u.createdAt)
	return u, err
}

func (a *App) getUserByEmail(email string) (userRow, error) {
	return scanUser(a.db.QueryRow("SELECT "+userCols+" FROM users WHERE email = $1", email))
}

func (a *App) getUserByID(id int64) (userRow, error) {
	return scanUser(a.db.QueryRow("SELECT "+userCols+" FROM users WHERE id = $1", id))
}

func (a *App) insertUser(name, email, hash, createdAt string) (int64, error) {
	var id int64
	err := a.db.QueryRow(
		"INSERT INTO users (name, email, password_hash, created_at) VALUES ($1, $2, $3, $4) RETURNING id",
		name, email, hash, createdAt).Scan(&id)
	return id, err
}

func (a *App) updateUserProfile(id int64, name, email string, avatar *string) error {
	var avatarArg any
	if avatar != nil {
		avatarArg = *avatar
	}
	_, err := a.db.Exec("UPDATE users SET name = $1, email = $2, avatar = $3 WHERE id = $4", name, email, avatarArg, id)
	return err
}

func (a *App) updateUserPassword(id int64, hash string) error {
	_, err := a.db.Exec("UPDATE users SET password_hash = $1 WHERE id = $2", hash, id)
	return err
}

func (a *App) deleteUser(id int64) error {
	_, err := a.db.Exec("DELETE FROM users WHERE id = $1", id)
	return err
}

// ─── todos ───────────────────────────────────────────────

type todoRow struct {
	id          int64
	title       string
	description string
	isDone      bool
	createdAt   string
	completedAt sql.NullString
	dueDate     sql.NullString
	priority    string
	sortOrder   int
}

func (t todoRow) toJSON() todoJSON {
	var c *string
	if t.completedAt.Valid {
		s := t.completedAt.String
		c = &s
	}
	var d *string
	if t.dueDate.Valid {
		s := t.dueDate.String
		d = &s
	}
	return todoJSON{
		ID:          t.id,
		Title:       t.title,
		Description: t.description,
		IsDone:      t.isDone,
		CreatedAt:   t.createdAt,
		CompletedAt: c,
		DueDate:     d,
		Priority:    t.priority,
		SortOrder:   t.sortOrder,
		Tags:        []tagJSON{},
		Subtasks:    []subtaskJSON{},
	}
}

const todoCols = "id, title, description, is_done, created_at, completed_at, due_date, priority, sort_order"

func scanTodo(s scanner) (todoRow, error) {
	var t todoRow
	err := s.Scan(&t.id, &t.title, &t.description, &t.isDone, &t.createdAt, &t.completedAt, &t.dueDate, &t.priority, &t.sortOrder)
	return t, err
}

func (a *App) listTodos(userID int64) ([]todoJSON, error) {
	rows, err := a.db.Query("SELECT "+todoCols+" FROM todos WHERE user_id = $1 ORDER BY sort_order ASC, id DESC", userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []todoJSON{}
	for rows.Next() {
		t, err := scanTodo(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, t.toJSON())
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	tagMap, err := a.tagsForTodos(userID)
	if err != nil {
		return nil, err
	}
	subMap, err := a.subtasksForTodos(userID)
	if err != nil {
		return nil, err
	}
	for i := range out {
		if tg, ok := tagMap[out[i].ID]; ok {
			out[i].Tags = tg
		}
		if sub, ok := subMap[out[i].ID]; ok {
			out[i].Subtasks = sub
		}
	}
	return out, nil
}

func (a *App) getTodo(id, userID int64) (todoRow, error) {
	return scanTodo(a.db.QueryRow("SELECT "+todoCols+" FROM todos WHERE id = $1 AND user_id = $2", id, userID))
}

// getTodoJSON returns a single todo with its tags attached.
func (a *App) getTodoJSON(id, userID int64) (todoJSON, error) {
	row, err := a.getTodo(id, userID)
	if err != nil {
		return todoJSON{}, err
	}
	tj := row.toJSON()
	tags, err := a.tagsForTodo(id)
	if err != nil {
		return todoJSON{}, err
	}
	tj.Tags = tags
	subs, err := a.subtasksForTodo(id)
	if err != nil {
		return todoJSON{}, err
	}
	tj.Subtasks = subs
	return tj, nil
}

func (a *App) insertTodo(userID int64, title, description, createdAt string, dueDate *string, priority string) (todoRow, error) {
	var dueArg any
	if dueDate != nil {
		dueArg = *dueDate
	}
	var id int64
	err := a.db.QueryRow(
		"INSERT INTO todos (user_id, title, description, is_done, created_at, completed_at, due_date, priority) VALUES ($1, $2, $3, false, $4, NULL, $5, $6) RETURNING id",
		userID, title, description, createdAt, dueArg, priority).Scan(&id)
	if err != nil {
		return todoRow{}, err
	}
	return a.getTodo(id, userID)
}

func (a *App) updateTodoFull(id, userID int64, title, description string, isDone bool, completedAt, dueDate *string, priority string) error {
	var completedArg any
	if completedAt != nil {
		completedArg = *completedAt
	}
	var dueArg any
	if dueDate != nil {
		dueArg = *dueDate
	}
	_, err := a.db.Exec(
		"UPDATE todos SET title = $1, description = $2, is_done = $3, completed_at = $4, due_date = $5, priority = $6 WHERE id = $7 AND user_id = $8",
		title, description, isDone, completedArg, dueArg, priority, id, userID)
	return err
}

func (a *App) deleteTodo(id, userID int64) (int64, error) {
	res, err := a.db.Exec("DELETE FROM todos WHERE id = $1 AND user_id = $2", id, userID)
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// reorderTodos persists a new manual order: sort_order = the given value per id,
// scoped to the user, all in one transaction.
func (a *App) reorderTodos(userID int64, items []reorderItem) error {
	tx, err := a.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback() //nolint:errcheck // no-op after a successful commit
	for _, it := range items {
		if _, err := tx.Exec(
			"UPDATE todos SET sort_order = $1 WHERE id = $2 AND user_id = $3",
			it.SortOrder, it.ID, userID); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// ─── tags ────────────────────────────────────────────────

func scanTag(s scanner) (tagJSON, error) {
	var t tagJSON
	err := s.Scan(&t.ID, &t.Name, &t.Color)
	return t, err
}

func (a *App) listTags(userID int64) ([]tagJSON, error) {
	rows, err := a.db.Query("SELECT id, name, color FROM tags WHERE user_id = $1 ORDER BY name ASC", userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []tagJSON{}
	for rows.Next() {
		t, err := scanTag(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

func (a *App) getTagByName(userID int64, name string) (tagJSON, bool, error) {
	t, err := scanTag(a.db.QueryRow("SELECT id, name, color FROM tags WHERE user_id = $1 AND name = $2", userID, name))
	if err == sql.ErrNoRows {
		return tagJSON{}, false, nil
	}
	if err != nil {
		return tagJSON{}, false, err
	}
	return t, true, nil
}

func (a *App) insertTag(userID int64, name, color, createdAt string) (tagJSON, error) {
	var id int64
	err := a.db.QueryRow(
		"INSERT INTO tags (user_id, name, color, created_at) VALUES ($1, $2, $3, $4) RETURNING id",
		userID, name, color, createdAt).Scan(&id)
	if err != nil {
		return tagJSON{}, err
	}
	return tagJSON{ID: id, Name: name, Color: color}, nil
}

func (a *App) deleteTag(id, userID int64) (int64, error) {
	res, err := a.db.Exec("DELETE FROM tags WHERE id = $1 AND user_id = $2", id, userID)
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

func (a *App) tagsForTodo(todoID int64) ([]tagJSON, error) {
	rows, err := a.db.Query(
		"SELECT t.id, t.name, t.color FROM todo_tags tt JOIN tags t ON t.id = tt.tag_id WHERE tt.todo_id = $1 ORDER BY t.name", todoID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []tagJSON{}
	for rows.Next() {
		t, err := scanTag(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, t)
	}
	return out, rows.Err()
}

func (a *App) tagsForTodos(userID int64) (map[int64][]tagJSON, error) {
	rows, err := a.db.Query(
		"SELECT tt.todo_id, t.id, t.name, t.color FROM todo_tags tt JOIN tags t ON t.id = tt.tag_id WHERE t.user_id = $1 ORDER BY t.name", userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	m := map[int64][]tagJSON{}
	for rows.Next() {
		var todoID int64
		var t tagJSON
		if err := rows.Scan(&todoID, &t.ID, &t.Name, &t.Color); err != nil {
			return nil, err
		}
		m[todoID] = append(m[todoID], t)
	}
	return m, rows.Err()
}

// setTodoTags replaces the set of tags attached to a todo (only the user's own
// tags are attached).
func (a *App) setTodoTags(todoID, userID int64, tagIDs []int64) error {
	tx, err := a.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback() //nolint:errcheck // no-op after a successful commit
	if _, err := tx.Exec("DELETE FROM todo_tags WHERE todo_id = $1", todoID); err != nil {
		return err
	}
	for _, tid := range tagIDs {
		if _, err := tx.Exec(
			"INSERT INTO todo_tags (todo_id, tag_id) SELECT $1, $2 WHERE EXISTS (SELECT 1 FROM tags WHERE id = $2 AND user_id = $3) ON CONFLICT DO NOTHING",
			todoID, tid, userID); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// ─── subtasks ────────────────────────────────────────────

func scanSubtask(s scanner) (subtaskJSON, error) {
	var t subtaskJSON
	err := s.Scan(&t.ID, &t.Title, &t.IsDone, &t.SortOrder)
	return t, err
}

const subtaskCols = "id, title, is_done, sort_order"

func (a *App) subtasksForTodo(todoID int64) ([]subtaskJSON, error) {
	rows, err := a.db.Query("SELECT "+subtaskCols+" FROM subtasks WHERE todo_id = $1 ORDER BY sort_order ASC, id ASC", todoID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []subtaskJSON{}
	for rows.Next() {
		s, err := scanSubtask(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, s)
	}
	return out, rows.Err()
}

func (a *App) subtasksForTodos(userID int64) (map[int64][]subtaskJSON, error) {
	rows, err := a.db.Query(
		"SELECT s.todo_id, s.id, s.title, s.is_done, s.sort_order FROM subtasks s JOIN todos t ON t.id = s.todo_id WHERE t.user_id = $1 ORDER BY s.sort_order ASC, s.id ASC", userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	m := map[int64][]subtaskJSON{}
	for rows.Next() {
		var todoID int64
		var s subtaskJSON
		if err := rows.Scan(&todoID, &s.ID, &s.Title, &s.IsDone, &s.SortOrder); err != nil {
			return nil, err
		}
		m[todoID] = append(m[todoID], s)
	}
	return m, rows.Err()
}

// subtaskTodo returns the parent todo id for a subtask, scoped to the user.
func (a *App) subtaskTodo(subtaskID, userID int64) (int64, error) {
	var todoID int64
	err := a.db.QueryRow(
		"SELECT s.todo_id FROM subtasks s JOIN todos t ON t.id = s.todo_id WHERE s.id = $1 AND t.user_id = $2",
		subtaskID, userID).Scan(&todoID)
	return todoID, err
}

func (a *App) insertSubtask(todoID int64, title, createdAt string) error {
	_, err := a.db.Exec(
		"INSERT INTO subtasks (todo_id, title, is_done, sort_order, created_at) VALUES ($1, $2, false, 0, $3)",
		todoID, title, createdAt)
	return err
}

func (a *App) updateSubtask(id int64, title string, isDone bool) error {
	_, err := a.db.Exec("UPDATE subtasks SET title = $1, is_done = $2 WHERE id = $3", title, isDone, id)
	return err
}

func (a *App) getSubtask(id int64) (subtaskJSON, error) {
	return scanSubtask(a.db.QueryRow("SELECT "+subtaskCols+" FROM subtasks WHERE id = $1", id))
}

func (a *App) deleteSubtask(id int64) error {
	_, err := a.db.Exec("DELETE FROM subtasks WHERE id = $1", id)
	return err
}
