#!/usr/bin/env bash
set -euo pipefail

# Ищем staged .ts/.js файлы (без учёта регистра), совместимо с bash 3.2
files=$(git diff --cached --name-only --diff-filter=ACMRT | grep -iE '\.(ts|js)$' || true)

if [ -z "${files}" ]; then
  echo "Изменённых TS/JS файлов в индексе не обнаружено."
  exit 0
fi

echo "Проверка TS/JS на запрещённые директивы (@ts-nocheck, eslint-disable)"
echo "Файлы в коммите:"
echo "$files" | sed 's/^/  - /'

FAILED=0
OLDIFS=$IFS
IFS=$'\n'
for file in ${files}; do
  [ -z "$file" ] && continue

  # Ищем @ts-nocheck
  if LC_ALL=C /usr/bin/grep -nEi '@ts-nocheck' "$file"; then
    echo "Ошибка: запрещено @ts-nocheck в файле: $file" >&2
    FAILED=1
  fi
  # Ищем глобальное отключение eslint без правил: eslint-disable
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
      echo "Ошибка: запрещено eslint-disable без правил в файле: $file" >&2
      FAILED=1
    fi
  fi

done
IFS=$OLDIFS

if [ $FAILED -ne 0 ]; then
  echo "Отклонено: обнаружены запрещённые директивы (@ts-nocheck / eslint-disable)." >&2
  exit 1
fi

echo "Проверка TS/JS пройдена: запрещённых директив нет."
