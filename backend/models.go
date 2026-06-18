package main

import "encoding/json"

// JSON shapes mirror the frontend TS interfaces exactly.
// IUser.id is a string on the frontend → serialize the int id as a string.
// ITodo.id is a number → serialize as a number.

type userJSON struct {
	ID        string  `json:"id"`
	Name      string  `json:"name"`
	Email     string  `json:"email"`
	Avatar    *string `json:"avatar"`
	CreatedAt string  `json:"createdAt"`
}

type todoJSON struct {
	ID          int64   `json:"id"`
	Title       string  `json:"title"`
	Description string  `json:"description"`
	IsDone      bool    `json:"isDone"`
	CreatedAt   string  `json:"createdAt"`
	CompletedAt *string `json:"completedAt"`
	DueDate     *string   `json:"dueDate"`
	Priority    string        `json:"priority"`
	SortOrder   int           `json:"sortOrder"`
	Tags        []tagJSON     `json:"tags"`
	Subtasks    []subtaskJSON `json:"subtasks"`
}

type tagJSON struct {
	ID    int64  `json:"id"`
	Name  string `json:"name"`
	Color string `json:"color"`
}

type subtaskJSON struct {
	ID        int64  `json:"id"`
	Title     string `json:"title"`
	IsDone    bool   `json:"isDone"`
	SortOrder int    `json:"sortOrder"`
}

type createSubtaskReq struct {
	Title string `json:"title"`
}

type updateSubtaskReq struct {
	Title  *string `json:"title"`
	IsDone *bool   `json:"isDone"`
}

type reorderItem struct {
	ID        int64 `json:"id"`
	SortOrder int   `json:"sortOrder"`
}

type createTagReq struct {
	Name  string `json:"name"`
	Color string `json:"color"`
}

type setTodoTagsReq struct {
	TagIDs []int64 `json:"tagIds"`
}

type registerReq struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginReq struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// Avatar is RawMessage so we can tell "key absent" (nil) from "avatar: null".
type updateProfileReq struct {
	Name   *string         `json:"name"`
	Email  *string         `json:"email"`
	Avatar json.RawMessage `json:"avatar"`
}

type changePasswordReq struct {
	OldPassword string `json:"oldPassword"`
	NewPassword string `json:"newPassword"`
}

type createTodoReq struct {
	Title       string  `json:"title"`
	Description string  `json:"description"`
	DueDate     *string `json:"dueDate"`
	Priority    *string `json:"priority"`
	TagIDs      []int64 `json:"tagIds"`
}

// DueDate is RawMessage so we can tell "key absent" (nil → keep) from
// "dueDate: null" (clear it) — same trick as updateProfileReq.Avatar.
type updateTodoReq struct {
	Title       *string         `json:"title"`
	Description *string         `json:"description"`
	IsDone      *bool           `json:"isDone"`
	DueDate     json.RawMessage `json:"dueDate"`
	Priority    *string         `json:"priority"`
}

type authResponse struct {
	User  userJSON `json:"user"`
	Token string   `json:"token"`
}

type userResponse struct {
	User userJSON `json:"user"`
}
