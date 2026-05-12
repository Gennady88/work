#!/usr/bin/env bash
set -euo pipefail

# Ожидаемые переменные окружения (передаются из GitHub Actions):
#  EVENT_NAME  — ${{ github.event_name }}
#  PR_BASE_SHA — ${{ github.event.pull_request.base.sha }} (для PR)
#  BEFORE_SHA  — ${{ github.event.before }} (для push)
#  HEAD_SHA    — ${{ github.sha }}

EVENT_NAME="${EVENT_NAME:-}"
PR_BASE_SHA="${PR_BASE_SHA:-}"
BEFORE_SHA="${BEFORE_SHA:-}"
HEAD_SHA="${HEAD_SHA:-}" 

if [ -z "$HEAD_SHA" ]; then
  echo "HEAD_SHA не задан. Проверьте передачу переменных окружения в workflow." >&2
  exit 2
fi

# Определяем диапазон сравнения для получения изменённых файлов
RANGE=""
if [ "$EVENT_NAME" = "pull_request" ]; then
  RANGE="${PR_BASE_SHA}..${HEAD_SHA}"
else
  if [ -z "${BEFORE_SHA}" ] || [ "${BEFORE_SHA}" = "0000000000000000000000000000000000000000" ]; then
    if git rev-parse "${HEAD_SHA}^" >/dev/null 2>&1; then
      RANGE="${HEAD_SHA}^..${HEAD_SHA}"
    else
      RANGE="${HEAD_SHA}"
    fi
  else
    RANGE="${BEFORE_SHA}..${HEAD_SHA}"
  fi
fi

echo "Диапазон сравнения: ${RANGE}"

# Получаем список изменённых .ts/.js файлов регистронезависимо
if [ "$RANGE" = "$HEAD_SHA" ]; then
  files=$(git show --name-only --diff-filter=ACMRT --pretty='' "${HEAD_SHA}" | grep -iE '\.(ts|js)$' || true)
else
  files=$(git diff --name-only --diff-filter=ACMRT ${RANGE} | grep -iE '\.(ts|js)$' || true)
fi

if [ -z "$files" ]; then
  echo "Изменённых TS/JS файлов не обнаружено."
  exit 0
fi

echo "Проверка TS/JS на запрещённые директивы (@ts-nocheck, @ts-ignore, eslint-disable без правил)"
echo "Файлы к проверке:"
echo "$files" | sed 's/^/  - /'

FAILED=0
OLDIFS=$IFS
IFS=$'\n'
for file in ${files}; do
  [ -z "$file" ] && continue
  if grep -nEi '@ts-nocheck' "$file"; then
    echo "::error file=$file::Обнаружено запрещённое использование @ts-nocheck в файле: $file"
    FAILED=1
  fi

  if grep -nEi '@ts-ignore' "$file"; then
    echo "::error file=$file::Обнаружено запрещённое использование @ts-ignore в файле: $file"
    FAILED=1
  fi

  disable_hits=$(LC_ALL=C /usr/bin/grep -nE 'eslint-disable([[:space:]]*(\*/|$))' "$file" || true)
  if [ -n "$disable_hits" ]; then
    filtered_hits=""
    while IFS= read -r hit_line; do
      [ -z "$hit_line" ] && continue
      case "$hit_line" in
        *eslint-disable-*)
          continue
          ;;
        *)
          if [ -z "$filtered_hits" ]; then
            filtered_hits="$hit_line"
          else
            filtered_hits="$filtered_hits
$hit_line"
          fi
          ;;
      esac
    done <<EOF
$disable_hits
EOF

    if [ -n "$filtered_hits" ]; then
      printf '%s\n' "$filtered_hits"
      echo "::error file=$file::Обнаружено запрещённое использование eslint-disable без правил в файле: $file"
      FAILED=1
    fi
  fi
done
IFS=$OLDIFS

if [ $FAILED -ne 0 ]; then
  echo "Один или несколько файлов содержат запрещённые директивы (@ts-nocheck / @ts-ignore / eslint-disable без правил)."
  exit 1
fi

echo "Запрещённых директив не найдено."
