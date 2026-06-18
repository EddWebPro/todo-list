#!/usr/bin/env bash
# Пример PostToolUse-хука: авто-формат файла, который правит Claude.
# Подключи в .claude/settings.json -> hooks.PostToolUse, чтобы заработал.
# Срабатывает после каждого Edit. Без вопросов.

FILE=$(jq -r '.tool_input.file_path' 2>/dev/null)
[ -z "$FILE" ] && exit 0

case "$FILE" in
  *.ts|*.tsx|*.js|*.jsx) npx prettier --write "$FILE" ;;
  *.py)                  ruff format "$FILE" ;;
  *.go)                  gofmt -w "$FILE" ;;
esac
