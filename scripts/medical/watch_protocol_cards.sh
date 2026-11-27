#!/usr/bin/env bash
# Incremental protocol-card extraction for the medical knowledge base.
#
# Safe to run from cron every few minutes: it takes a non-blocking lock, loads
# the completed documents, and only calls the model for documents that have no
# card or whose file hash changed. Failed cards (non-protocol documents) are
# settled and skipped unless the operator passes --retry-failed manually.
#
# Install (user cron):
#   */10 * * * * /home/ulyy/app/unionWeknora/scripts/medical/watch_protocol_cards.sh
set -euo pipefail
export PATH="/usr/local/bin:/usr/bin:/bin:${PATH:-}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOCK="${CARD_WATCH_LOCK:-/tmp/weknora-protocol-cards.lock}"
LOG="${CARD_WATCH_LOG:-${ROOT}/logs/protocol-cards.log}"
MODEL="${CARD_MODEL_NAME:-qwen3.8-flash}"
CONCURRENCY="${CARD_CONCURRENCY:-4}"
TIMEOUT="${CARD_TIMEOUT:-300}"

mkdir -p "$(dirname "$LOG")"
# Keep the log bounded without a logrotate dependency.
if [[ -f "$LOG" ]] && [[ $(stat -c%s "$LOG" 2>/dev/null || echo 0) -gt 10485760 ]]; then
  mv -f "$LOG" "${LOG}.1"
fi

exec 9>"$LOCK"
if ! flock -n 9; then
  echo "$(date -Is) already running; skip" >>"$LOG"
  exit 0
fi

cd "$ROOT"
{
  echo "===== $(date -Is) start ====="
  python3 scripts/medical/extract_protocol_cards.py \
    --all \
    --concurrency "$CONCURRENCY" \
    --timeout "$TIMEOUT" \
    --model-name "$MODEL"
  echo "===== $(date -Is) end ====="
} >>"$LOG" 2>&1
