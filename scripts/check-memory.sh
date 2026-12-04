#!/usr/bin/env bash
set -euo pipefail
base="${1:?Usage: check-memory.sh BASE HEAD}"
head="${2:?Usage: check-memory.sh BASE HEAD}"
if [[ "$base" =~ ^0+$ ]]; then
  base="$(git hash-object -t tree /dev/null)"
fi
changed="$(git diff --name-only "$base" "$head")"
# Documentation-only edits do not require a handover update.
if printf '%s\n' "$changed" | grep -Eqv '(^$|\.md$|^docs/)'; then
  if ! printf '%s\n' "$changed" | grep -Fxq 'memory.md'; then
    echo 'Code/config/data changes require a memory.md update in the same change set.' >&2
    exit 1
  fi
fi
echo 'Project memory check passed.'
