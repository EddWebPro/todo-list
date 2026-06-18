package main

import (
	"net/http"
	"strconv"
	"strings"
)

func (a *App) handleCreateSubtask(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	todoID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	if _, err := a.getTodo(todoID, uid); err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	var req createSubtaskReq
	if !decodeJSON(w, r, &req) {
		return
	}
	title := strings.TrimSpace(req.Title)
	if title == "" {
		writeError(w, http.StatusBadRequest, codeValidation, "title required")
		return
	}
	if err := a.insertSubtask(todoID, title, nowISO()); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "insert error")
		return
	}
	out, err := a.getTodoJSON(todoID, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusCreated, out)
}

func (a *App) handleUpdateSubtask(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	todoID, err := a.subtaskTodo(id, uid)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	var req updateSubtaskReq
	if !decodeJSON(w, r, &req) {
		return
	}
	existing, err := a.getSubtask(id)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	title := existing.Title
	isDone := existing.IsDone
	if req.Title != nil {
		title = strings.TrimSpace(*req.Title)
	}
	if req.IsDone != nil {
		isDone = *req.IsDone
	}
	if err := a.updateSubtask(id, title, isDone); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "update error")
		return
	}
	out, err := a.getTodoJSON(todoID, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (a *App) handleDeleteSubtask(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	todoID, err := a.subtaskTodo(id, uid)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	if err := a.deleteSubtask(id); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "delete error")
		return
	}
	out, err := a.getTodoJSON(todoID, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusOK, out)
}
