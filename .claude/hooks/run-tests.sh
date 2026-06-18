#!/usr/bin/env bash
# Stop-хук: когда агент закончил ход — прогнать тесты, если менялись исходники.
# Подключи в .claude/settings.json -> hooks.Stop. По умолчанию ADVISORY (показывает
# результат, не блокирует). Чтобы блокировать стоп при падении — см. конец файла.
ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
cd "$ROOT" || exit 0

# Гонять только если в этом ходе реально менялись исходники (а не только .md/доки).
if git rev-parse --git-dir >/dev/null 2>&1; then
  CHANGED=$(git status --porcelain 2>/dev/null | grep -iE '\.(ts|tsx|js|jsx|vue|svelte|dart|swift|py|go|rs)$' || true)
  [ -z "$CHANGED" ] && exit 0
fi

# Автоопределение раннера.
if [ -f package.json ] && grep -q '"test"' package.json; then
  if [ -f pnpm-lock.yaml ]; then CMD="pnpm test"; elif [ -f yarn.lock ]; then CMD="yarn test"; else CMD="npm test"; fi
elif [ -f pubspec.yaml ]; then CMD="flutter test"
elif [ -f go.mod ]; then CMD="go test ./..."
elif [ -f Cargo.toml ]; then CMD="cargo test"
elif [ -f pyproject.toml ] || [ -f pytest.ini ] || [ -d tests ]; then CMD="pytest -q"
else exit 0
fi

echo "run-tests: $CMD" >&2
if $CMD >&2 2>&1; then
  echo "run-tests: OK" >&2
  exit 0
else
  echo "run-tests: ТЕСТЫ ПАДАЮТ — почини причину перед завершением хода." >&2
  exit 0   # ADVISORY. Замени на 'exit 2', чтобы блокировать завершение при падении тестов.
fi
