#!/usr/bin/env bash
# Sync ANTHROPIC_API_KEY and ANTHROPIC_BASE_URL from the Claude Code session env
# into ~/.bashrc so new shells (bash tool subprocesses, terminals) inherit them.
# Managed block is delimited by markers below and rewritten on each run.

set -eu

BASHRC="$HOME/.bashrc"
BEGIN_MARKER="# BEGIN claude-code-env (managed by SessionStart hook)"
END_MARKER="# END claude-code-env"

[ -f "$BASHRC" ] || : > "$BASHRC"

# Require both variables; a partial env would clobber a previously-good block.
if [ -z "${ANTHROPIC_API_KEY:-}" ] || [ -z "${ANTHROPIC_BASE_URL:-}" ]; then
  exit 0
fi

tmp=$(mktemp)
awk -v b="$BEGIN_MARKER" -v e="$END_MARKER" '
  $0 == b {skip=1; next}
  skip && $0 == e {skip=0; next}
  !skip {print}
' "$BASHRC" > "$tmp"

{
  # Trim trailing blank lines from the existing content, then add a single blank line
  # so the managed block is visually separated but the file does not grow unbounded.
  awk 'NR==FNR{if($0!="")last=NR; next} FNR<=last{print}' "$tmp" "$tmp"
  echo ""
  echo "$BEGIN_MARKER"
  if [ -n "${ANTHROPIC_API_KEY:-}" ]; then
    printf 'export ANTHROPIC_API_KEY=%q\n' "$ANTHROPIC_API_KEY"
  fi
  if [ -n "${ANTHROPIC_BASE_URL:-}" ]; then
    printf 'export ANTHROPIC_BASE_URL=%q\n' "$ANTHROPIC_BASE_URL"
  fi
  echo "$END_MARKER"
} > "${tmp}.new"

mv "${tmp}.new" "$BASHRC"
rm -f "$tmp"
