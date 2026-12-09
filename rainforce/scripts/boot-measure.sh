#!/usr/bin/env bash
# Boot-time measurement harness: cold boot, steady-state boot, bootstrap size.
# Usage: bash scripts/boot-measure.sh <label> [db]
set -u
cd "$(dirname "$0")/.."
DB="${2:-/tmp/rf-bootmeasure.sqlite}"
PORT="${RF_PORT:-4199}"
rm -f "${DB}" "${DB}-wal" "${DB}-shm" "${DB}.pre-2.0.bak"

start_and_wait () { # $1 = port; echoes ms until health 200
  local port="$1" t0 t1 i
  t0=$(date +%s%N)
  RAINFORCE_DB_PATH="$DB" PORT="$port" bun run server/index.ts >/tmp/rf-bootmeasure-server.log 2>&1 &
  local pid=$!
  for i in $(seq 1 600); do
    if curl -sf "http://127.0.0.1:${port}/api/health" >/dev/null 2>&1; then
      t1=$(date +%s%N)
      echo $(( (t1 - t0) / 1000000 ))
      return 0
    fi
    if ! kill -0 "$pid" 2>/dev/null; then break; fi
    sleep 0.01
  done
  echo "FAIL"
  return 1
}

wait_port_free () {
  local port="$1" i
  for i in $(seq 1 200); do
    if ! curl -sf "http://127.0.0.1:${port}/api/health" >/dev/null 2>&1; then return 0; fi
    sleep 0.05
  done
}

echo "== $1 =="
COLD=$(start_and_wait "$PORT")
echo "cold-boot: ${COLD} ms"
COLD2=$(start_and_wait "$PORT" 2>/dev/null || true)
kill_server () { pkill -f "server/index.ts" 2>/dev/null; }
kill_server
wait_port_free "$PORT"

# steady-state boots (5 runs)
for run in 1 2 3 4 5; do
  T=$(start_and_wait "$PORT")
  echo "steady-boot $run: ${T} ms"
  pkill -f "server/index.ts" 2>/dev/null
  wait_port_free "$PORT"
  sleep 0.3
done

# bootstrap payload size (needs a running server)
RAINFORCE_DB_PATH="$DB" PORT="$PORT" bun run server/index.ts >/dev/null 2>&1 &
for i in $(seq 1 600); do curl -sf "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 && break; sleep 0.01; done
B1=$(curl -s -o /dev/null -w "%{size_download}" "http://127.0.0.1:${PORT}/api/bootstrap")
B2=$(curl -s -o /dev/null -w "%{size_download}" "http://127.0.0.1:${PORT}/api/bootstrap")
B3=$(curl -s -o /dev/null -w "%{size_download}" "http://127.0.0.1:${PORT}/api/bootstrap")
echo "bootstrap-bytes: ${B1} ${B2} ${B3}"

pkill -f "server/index.ts" 2>/dev/null
rm -f "${DB}" "${DB}-wal" "${DB}-shm" "${DB}.pre-2.0.bak"
true
