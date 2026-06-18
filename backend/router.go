package main

import "net/http"

func (a *App) routes() http.Handler {
	mux := http.NewServeMux()

	// public
	mux.HandleFunc("POST /api/auth/register", a.handleRegister)
	mux.HandleFunc("POST /api/auth/login", a.handleLogin)

	// protected (Bearer JWT)
	mux.HandleFunc("GET /api/auth/me", a.authMiddleware(a.handleMe))
	mux.HandleFunc("PATCH /api/users/me", a.authMiddleware(a.handleUpdateProfile))
	mux.HandleFunc("PUT /api/users/me/password", a.authMiddleware(a.handleChangePassword))
	mux.HandleFunc("DELETE /api/users/me", a.authMiddleware(a.handleDeleteAccount))

	mux.HandleFunc("GET /api/todos", a.authMiddleware(a.handleListTodos))
	mux.HandleFunc("POST /api/todos", a.authMiddleware(a.handleCreateTodo))
	mux.HandleFunc("PATCH /api/todos/reorder", a.authMiddleware(a.handleReorderTodos))
	mux.HandleFunc("PUT /api/todos/{id}", a.authMiddleware(a.handleUpdateTodo))
	mux.HandleFunc("PUT /api/todos/{id}/tags", a.authMiddleware(a.handleSetTodoTags))
	mux.HandleFunc("DELETE /api/todos/{id}", a.authMiddleware(a.handleDeleteTodo))

	mux.HandleFunc("GET /api/tags", a.authMiddleware(a.handleListTags))
	mux.HandleFunc("POST /api/tags", a.authMiddleware(a.handleCreateTag))
	mux.HandleFunc("DELETE /api/tags/{id}", a.authMiddleware(a.handleDeleteTag))

	mux.HandleFunc("POST /api/todos/{id}/subtasks", a.authMiddleware(a.handleCreateSubtask))
	mux.HandleFunc("PATCH /api/subtasks/{id}", a.authMiddleware(a.handleUpdateSubtask))
	mux.HandleFunc("DELETE /api/subtasks/{id}", a.authMiddleware(a.handleDeleteSubtask))

	return withCORS(mux)
}

// withCORS allows the SPA to call the API directly (LAN/testing). In dev the
// Vite proxy makes calls same-origin, so this is mostly a convenience.
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
