#!/usr/bin/env bash
# Non-interactive Aider edit. Usage: scripts/ai.sh "<instruction>" file1 file2... [-- extra aider args]
# Reads OPENROUTER_API_KEY from the environment. Never writes the key to disk.
set -euo pipefail
export PATH="${HOME}/.local/bin:${PATH}"

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || $# -lt 2 ]]; then
  echo "Usage: scripts/ai.sh \"<instruction>\" file1 file2... [-- extra aider args]" >&2
  echo "Only the named files are editable. OPENROUTER_API_KEY must be set in the environment." >&2
  exit 1
fi

if [[ -z "${OPENROUTER_API_KEY:-}" ]]; then
  echo "OPENROUTER_API_KEY is not set." >&2
  exit 1
fi

if ! command -v aider >/dev/null 2>&1; then
  echo "aider is not on PATH. Install with: uv tool install aider-chat --python 3.12" >&2
  exit 1
fi

instruction=$1
shift

export GIT_AUTHOR_NAME="${GIT_AUTHOR_NAME:-Formshift Dev}"
export GIT_AUTHOR_EMAIL="${GIT_AUTHOR_EMAIL:-dev@formshift.local}"
export GIT_COMMITTER_NAME="${GIT_COMMITTER_NAME:-Formshift Dev}"
export GIT_COMMITTER_EMAIL="${GIT_COMMITTER_EMAIL:-dev@formshift.local}"

root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"

files=()
extra=()
for arg in "$@"; do
  if [[ ${#extra[@]} -gt 0 || "$arg" == "--" ]]; then
    extra+=("$arg")
  else
    files+=(--file "$arg")
  fi
done
# drop the "--" separator if present
if [[ ${#extra[@]} -gt 0 && "${extra[0]}" == "--" ]]; then
  extra=("${extra[@]:1}")
fi

if [[ ${#files[@]} -eq 0 ]]; then
  echo "Name at least one editable file." >&2
  exit 1
fi

# Always give the cheat sheet as read-only context, and remind the model about hover lore.
instruction="Use {{Name}} or {{Name|shown words}} hover lore for lore terms where it fits, sparingly. Do not mark every proper noun.

${instruction}"

exec aider --read docs/CHEATSHEET.md --message "$instruction" --yes-always "${files[@]}" ${extra:+"${extra[@]}"}
