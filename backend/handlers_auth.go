package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"
)

func nowISO() string {
	return time.Now().UTC().Format(time.RFC3339)
}

func validEmail(s string) bool {
	at := strings.IndexByte(s, '@')
	dot := strings.LastIndexByte(s, '.')
	return at > 0 && dot > at+1 && dot < len(s)-1
}

func (a *App) handleRegister(w http.ResponseWriter, r *http.Request) {
	var req registerReq
	if !decodeJSON(w, r, &req) {
		return
	}
	name := strings.TrimSpace(req.Name)
	email := strings.ToLower(strings.TrimSpace(req.Email))
	if len(name) < 2 || !validEmail(email) || len(req.Password) < 6 {
		writeError(w, http.StatusBadRequest, codeValidation, "invalid registration data")
		return
	}
	if _, err := a.getUserByEmail(email); err == nil {
		writeError(w, http.StatusConflict, codeEmailTaken, "email already registered")
		return
	} else if !errors.Is(err, sql.ErrNoRows) {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	hash, err := hashPassword(req.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "hash error")
		return
	}
	id, err := a.insertUser(name, email, hash, nowISO())
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "insert error")
		return
	}
	a.issueAuth(w, http.StatusCreated, id)
}

func (a *App) handleLogin(w http.ResponseWriter, r *http.Request) {
	var req loginReq
	if !decodeJSON(w, r, &req) {
		return
	}
	email := strings.ToLower(strings.TrimSpace(req.Email))
	u, err := a.getUserByEmail(email)
	if err != nil || !checkPassword(u.passwordHash, req.Password) {
		writeError(w, http.StatusUnauthorized, codeInvalidCredentials, "invalid email or password")
		return
	}
	a.issueAuth(w, http.StatusOK, u.id)
}

func (a *App) issueAuth(w http.ResponseWriter, status int, userID int64) {
	token, err := a.signToken(userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "token error")
		return
	}
	u, err := a.getUserByID(userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "db error")
		return
	}
	writeJSON(w, status, authResponse{User: u.toJSON(), Token: token})
}

func (a *App) handleMe(w http.ResponseWriter, r *http.Request) {
	u, err := a.getUserByID(userIDFrom(r))
	if err != nil {
		writeError(w, http.StatusUnauthorized, codeUnauthorized, "user not found")
		return
	}
	writeJSON(w, http.StatusOK, userResponse{User: u.toJSON()})
}

func (a *App) handleUpdateProfile(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	var req updateProfileReq
	if !decodeJSON(w, r, &req) {
		return
	}
	u, err := a.getUserByID(uid)
	if err != nil {
		writeError(w, http.StatusUnauthorized, codeUnauthorized, "user not found")
		return
	}
	name := u.name
	email := u.email
	var avatar *string
	if u.avatar.Valid {
		s := u.avatar.String
		avatar = &s
	}
	if req.Name != nil {
		name = strings.TrimSpace(*req.Name)
		if len(name) < 2 {
			writeError(w, http.StatusBadRequest, codeValidation, "invalid name")
			return
		}
	}
	if req.Email != nil {
		email = strings.ToLower(strings.TrimSpace(*req.Email))
		if !validEmail(email) {
			writeError(w, http.StatusBadRequest, codeValidation, "invalid email")
			return
		}
		if other, err := a.getUserByEmail(email); err == nil && other.id != uid {
			writeError(w, http.StatusConflict, codeEmailTaken, "email already registered")
			return
		}
	}
	if req.Avatar != nil {
		var next *string
		if err := json.Unmarshal(req.Avatar, &next); err != nil {
			writeError(w, http.StatusBadRequest, codeValidation, "invalid avatar")
			return
		}
		avatar = next
	}
	if err := a.updateUserProfile(uid, name, email, avatar); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "update error")
		return
	}
	updated, _ := a.getUserByID(uid)
	writeJSON(w, http.StatusOK, userResponse{User: updated.toJSON()})
}

func (a *App) handleChangePassword(w http.ResponseWriter, r *http.Request) {
	uid := userIDFrom(r)
	var req changePasswordReq
	if !decodeJSON(w, r, &req) {
		return
	}
	if len(req.NewPassword) < 6 {
		writeError(w, http.StatusBadRequest, codeValidation, "password too short")
		return
	}
	u, err := a.getUserByID(uid)
	if err != nil {
		writeError(w, http.StatusUnauthorized, codeUnauthorized, "user not found")
		return
	}
	if !checkPassword(u.passwordHash, req.OldPassword) {
		writeError(w, http.StatusBadRequest, codeWrongCurrent, "current password is incorrect")
		return
	}
	hash, err := hashPassword(req.NewPassword)
	if err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "hash error")
		return
	}
	if err := a.updateUserPassword(uid, hash); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "update error")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *App) handleDeleteAccount(w http.ResponseWriter, r *http.Request) {
	if err := a.deleteUser(userIDFrom(r)); err != nil {
		writeError(w, http.StatusInternalServerError, codeInternal, "delete error")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
