#!/bin/sh
# adb-lock.sh acquire|release|status <serial> <project>: CANONICAL device lock (see CLAUDE.md)
# Hold ONLY during interaction bursts. TTL 300s stale-steal; same-owner re-acquire refreshes (heartbeat).
# Blocking wait up to 30 min. Before release: neutral device state (uimode night no, reverse --remove-all, app closed) — caller's job.
set -e
STATE="$HOME/.adb-locks"; mkdir -p "$STATE"
D="$STATE/${2:?serial}.lock"
now() { date +%s; }
case "${1:?acquire|release|status}" in
  acquire)
    ME="${3:?project}"
    for i in $(seq 1 600); do
      if mkdir "$D" 2>/dev/null; then echo "$ME $(now)" > "$D/owner"; echo "LOCKED $ME"; exit 0; fi
      read -r OWNER TS < "$D/owner" 2>/dev/null || { rm -rf "$D"; continue; }
      if [ "$OWNER" = "$ME" ]; then echo "$ME $(now)" > "$D/owner"; echo "REFRESHED $ME"; exit 0; fi
      if [ $(( $(now) - ${TS:-0} )) -gt 300 ]; then rm -rf "$D"; continue; fi
      sleep 3
    done
    echo "TIMEOUT ($(cat "$D/owner" 2>/dev/null))"; exit 1;;
  release)
    # Owner check (2026-07-25, after a cross-project release): pass your
    # project name — release refuses if another project holds the lease.
    # Legacy 2-arg form still releases unconditionally (TTL is the backstop).
    if [ -n "$3" ] && [ -d "$D" ]; then
      read -r OWNER _ < "$D/owner" 2>/dev/null || OWNER=""
      if [ -n "$OWNER" ] && [ "$OWNER" != "$3" ]; then echo "REFUSED (held by $OWNER)"; exit 1; fi
    fi
    rm -rf "$D"; echo "RELEASED";;
  status) [ -d "$D" ] && cat "$D/owner" || echo "FREE";;
esac
