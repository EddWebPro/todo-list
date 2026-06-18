#!/usr/bin/env bash
# Нижний бар Claude Code: ветка · модель.
# Подключи в .claude/settings.json:
#   "statusLine": { "type": "command", "command": ".claude/statusline.sh" }
input=$(cat)
branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "—")
model=$(printf '%s' "$input" | jq -r '.model.display_name // "Claude"' 2>/dev/null)
printf '⎇ %s · %s' "$branch" "$model"
