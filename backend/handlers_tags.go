package main

import (
	"net/http"
	"strconv"
	"strings"
)

func (a *App) handleListTags(w http.ResponseWriter, r *http.Request) {
	tags, err := a.listTags(userIDFrom(r))
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusOK, tags)
}

func (a *App) handleCreateTag(w http.ResponseWriter, r *http.Request) {
	var req createTagReq
	if !decodeJSON(w, r, &req) {
		return
	}
	name := strings.TrimSpace(req.Name)
	if name == "" {
		writeError(w, http.StatusBadRequest, codeValidation, "name required")
		return
	}
	uid := userIDFrom(r)
	// idempotent: reuse an existing tag with the same name
	if existing, ok, err := a.getTagByName(uid, name); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	} else if ok {
		writeJSON(w, http.StatusOK, existing)
		return
	}
	color := strings.TrimSpace(req.Color)
	if color == "" {
		color = "gray"
	}
	tag, err := a.insertTag(uid, name, color, nowISO())
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "insert error")
		return
	}
	writeJSON(w, http.StatusCreated, tag)
}

func (a *App) handleDeleteTag(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	n, err := a.deleteTag(id, userIDFrom(r))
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

func (a *App) handleSetTodoTags(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	if _, err := a.getTodo(id, uid); err != nil {
		writeError(w, http.StatusNotFound, codeNotFound, "not found")
		return
	}
	var req setTodoTagsReq
	if !decodeJSON(w, r, &req) {
		return
	}
	if err := a.setTodoTags(id, uid, req.TagIDs); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "tag error")
		return
	}
	out, err := a.getTodoJSON(id, uid)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, http.StatusOK, out)
}
