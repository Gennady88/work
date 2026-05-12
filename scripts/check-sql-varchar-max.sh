#!/usr/bin/env bash
set -euo pipefail

files=$(git diff --cached --name-only --diff-filter=ACMRT \
  | grep -iE '\.sql$' \
  | grep -vE '^docker/' || true)

if [ -z "${files}" ]; then
  exit 0
fi

echo "Проверка .sql файлов на использование VARCHAR(MAX)"
echo "Файлы в коммите:"
echo "$files" | sed 's/^/  - /'
FAILED=0
OLDIFS=$IFS
IFS=$'\n'
for file in ${files}; do
  [ -z "$file" ] && continue
  [[ "$file" == docker/* ]] && continue
  if LC_ALL=C /usr/bin/grep -nEi 'varchar[[:space:]]*\([[:space:]]*max[[:space:]]*\)' "$file"; then
    echo "Ошибка: обнаружено запрещённое использование VARCHAR(MAX) в файле: $file" >&2
    FAILED=1
  fi
done
IFS=$OLDIFS

if [ $FAILED -ne 0 ]; then
  echo "Отклонено: один или несколько .sql файлов содержат VARCHAR(MAX)."
  echo "Подсказка: замените VARCHAR(MAX) на подходящую длину (например, VARCHAR(511))." >&2
  exit 1
fi
