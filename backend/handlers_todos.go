package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

func validPriority(p string) bool {
	return p == "low" || p == "normal" || p == "high"
}

func (a *App) handleListTodos(w http.ResponseWriter, r *http.Request) {
	todos, err := a.listTodos(userIDFrom(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusOK, todos)
}

func (a *App) handleCreateTodo(w http.ResponseWriter, r *http.Request) {
	var req createTodoReq
	if !decodeJSON(w, r, &req) {
		return
	}
	title := strings.TrimSpace(req.Title)
	if title == "" {
		writeError(w, http.StatusBadRequest, codeValidation, "title required")
		return
	}
	priority := "normal"
	if req.Priority != nil {
		p := strings.TrimSpace(*req.Priority)
		if !validPriority(p) {
			writeError(w, http.StatusBadRequest, codeValidation, "invalid priority")
			return
		}
		priority = p
	}
	var dueDate *string
	if req.DueDate != nil {
		if d := strings.TrimSpace(*req.DueDate); d != "" {
			dueDate = &d
		}
	}
	uid := userIDFrom(r)
	t, err := a.insertTodo(uid, title, strings.TrimSpace(req.Description), nowISO(), dueDate, priority)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "insert error")
		return
	}
	if len(req.TagIDs) > 0 {
		if err := a.setTodoTags(t.id, uid, req.TagIDs); err != nil {
			writeError(w, http.StatusInternalServerError, codeInternal, "tag error")
			return
		}
	}
	out, err := a.getTodoJSON(t.id, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusCreated, out)
}

func (a *App) handleUpdateTodo(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	var req updateTodoReq
	if !decodeJSON(w, r, &req) {
		return
	}
	t, err := a.getTodo(id, uid)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}

	title := t.title
	desc := t.description
	isDone := t.isDone
	var completedAt *string
	if t.completedAt.Valid {
		s := t.completedAt.String
		completedAt = &s
	}
	var dueDate *string
	if t.dueDate.Valid {
		s := t.dueDate.String
		dueDate = &s
	}
	priority := t.priority

	if req.Title != nil {
		title = strings.TrimSpace(*req.Title)
	}
	if req.Description != nil {
		desc = strings.TrimSpace(*req.Description)
	}
	if req.IsDone != nil {
		if *req.IsDone && !isDone {
			n := nowISO()
			completedAt = &n
		} else if !*req.IsDone {
			completedAt = nil
		}
		isDone = *req.IsDone
	}
	// dueDate: absent (nil RawMessage) keeps it; "null" clears it; a value sets it
	if len(req.DueDate) > 0 {
		if string(req.DueDate) == "null" {
			dueDate = nil
		} else {
			var s string
			if err := json.Unmarshal(req.DueDate, &s); err != nil {
				writeError(w, http.StatusBadRequest, codeValidation, "invalid dueDate")
				return
			}
			if s = strings.TrimSpace(s); s == "" {
				dueDate = nil
			} else {
				dueDate = &s
			}
		}
	}
	if req.Priority != nil {
		p := strings.TrimSpace(*req.Priority)
		if !validPriority(p) {
			writeError(w, http.StatusBadRequest, codeValidation, "invalid priority")
			return
		}
		priority = p
	}

	if err := a.updateTodoFull(id, uid, title, desc, isDone, completedAt, dueDate, priority); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "update error")
		return
	}
	out, _ := a.getTodoJSON(id, uid)
	writeJSON(w, http.StatusOK, out)
}

func (a *App) handleDeleteTodo(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	n, err := a.deleteTodo(id, userIDFrom(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "delete error")
		return
	}
	if n == 0 {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *App) handleReorderTodos(w http.ResponseWriter, r *http.Request) {
	var items []reorderItem
	if !decodeJSON(w, r, &items) {
		return
	}
	if err := a.reorderTodos(userIDFrom(r), items); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "reorder error")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
