package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"time"
)

type App struct {
	db        *sql.DB
	jwtSecret []byte
	tokenTTL  time.Duration
}

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func main() {
	port := env("PORT", "8080")
	// Dev default points at the local user-space Postgres (port 5433). Override
	// with DATABASE_URL in production / other setups.
	dsn := env("DATABASE_URL", "postgres://postgres@127.0.0.1:5433/todoapp?sslmode=disable")

	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "dev-insecure-secret-change-me"
		log.Println("WARNING: JWT_SECRET not set — using an insecure dev default. Set JWT_SECRET in production.")
	}

	ttl := 24 * time.Hour
	if v := os.Getenv("TOKEN_TTL"); v != "" {
		if d, err := time.ParseDuration(v); err == nil {
			ttl = d
		}
	}

	db, err := openDB(dsn)
	if err != nil {
		log.Fatalf("connect postgres: %v", err)
	}
	defer db.Close()

	app := &App{db: db, jwtSecret: []byte(secret), tokenTTL: ttl}

	log.Printf("todo-guru server listening on :%s (postgres)", port)
	if err := http.ListenAndServe(":"+port, app.routes()); err != nil {
		log.Fatal(err)
	}
}
