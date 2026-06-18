package main

import (
	"encoding/json"
	"net/http"
)

// Error codes — must match the frontend's i18n mapping.
const (
	codeValidation         = "validation"
	codeEmailTaken         = "emailTaken"
	codeInvalidCredentials = "invalidCredentials"
	codeWrongCurrent       = "wrongCurrent"
	codeUnauthorized       = "unauthorized"
	codeNotFound           = "notFound"
	codeInternal           = "internal"
)

type apiError struct {
	Error string `json:"error"`
	Code  string `json:"code"`
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if v != nil {
		_ = json.NewEncoder(w).Encode(v)
	}
}

func writeError(w http.ResponseWriter, status int, code, msg string) {
	writeJSON(w, status, apiError{Error: msg, Code: code})
}

func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 4<<20) // 4 MB (avatar data URLs)
	if err := json.NewDecoder(r.Body).Decode(dst); err != nil {
		writeError(w, http.StatusBadRequest, codeValidation, "invalid request body")
		return false
	}
	return true
}
