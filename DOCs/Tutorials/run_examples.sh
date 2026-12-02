#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
VALTC="${VALTC:-$ROOT/../../../Code/build/bin/valtc}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

normalize_path() {
  sed "s|$ROOT/examples/|<exemples_path>/|g" "$1"
}

count=0
for source in "$ROOT"/examples/*.vlt; do
  name="$(basename "$source" .vlt)"
  expected="$ROOT/examples/$name.expected"
  if [[ ! -f "$expected" ]]; then
    echo "$name: missing expected file $expected" >&2
    exit 1
  fi
  if [[ "$name" == 11-debugger ]]; then
    printf 'c\n' | "$VALTC" --debug --break "$source:2" --file "$source" >"$TMP/out" 2>"$TMP/err"
    diff -u "$expected" "$TMP/out"
    [[ ! -s "$TMP/err" ]] || { echo "$name: unexpected standard error" >&2; cat "$TMP/err" >&2; exit 1; }
  elif [[ "$name" == 11-debugger-inspect ]]; then
    printf 'sv\nc\n' | "$VALTC" --debug --break "$source:5" --file "$source" >"$TMP/out" 2>"$TMP/err"
    diff -u "$expected" "$TMP/out"
    [[ ! -s "$TMP/err" ]] || { echo "$name: unexpected standard error" >&2; cat "$TMP/err" >&2; exit 1; }
  elif [[ "$name" == project-a ]]; then
    printf 'Sara\n' | "$VALTC" --file "$source" >"$TMP/out" 2>"$TMP/err"
    diff -u "$expected" "$TMP/out"
    [[ ! -s "$TMP/err" ]] || { echo "$name: unexpected standard error" >&2; cat "$TMP/err" >&2; exit 1; }
  elif [[ "$name" == 09-* ]]; then
    set +e
    "$VALTC" --file "$source" >"$TMP/out" 2>"$TMP/err"
    status=$?
    set -e
    [[ $status -eq 2 ]] || { echo "$name: expected exit 2, got $status" >&2; exit 1; }
    [[ ! -s "$TMP/out" ]] || { echo "$name: unexpected standard output" >&2; cat "$TMP/out" >&2; exit 1; }
    normalize_path "$TMP/err" >"$TMP/normalized.err"
    diff -u "$expected" "$TMP/normalized.err"
  else
    "$VALTC" --file "$source" >"$TMP/out" 2>"$TMP/err"
    diff -u "$expected" "$TMP/out"
    [[ ! -s "$TMP/err" ]] || { echo "$name: unexpected standard error" >&2; cat "$TMP/err" >&2; exit 1; }
  fi
  count=$((count+1))
done

# CLI behavior: no arguments prints no help and exits 1.
set +e
"$VALTC" >"$TMP/out" 2>"$TMP/err"
status=$?
set -e
[[ $status -eq 1 ]] || { echo "no arguments: expected exit 1, got $status" >&2; exit 1; }
[[ ! -s "$TMP/out" ]] || { echo "no arguments: unexpected standard output/help" >&2; cat "$TMP/out" >&2; exit 1; }
printf 'No work to do ...\n' >"$TMP/expected.err"
diff -u "$TMP/expected.err" "$TMP/err"

# Wrong path prints a quoted absolute normalized path and exits 3.
missing="$TMP/missing.vlt"
set +e
"$VALTC" --file "$missing" >"$TMP/out" 2>"$TMP/err"
status=$?
set -e
[[ $status -eq 3 ]] || { echo "wrong file path: expected exit 3, got $status" >&2; exit 1; }
[[ ! -s "$TMP/out" ]] || { echo "wrong file path: unexpected standard output" >&2; cat "$TMP/out" >&2; exit 1; }
printf 'Cannot open file: "%s"\n' "$missing" >"$TMP/expected.err"
diff -u "$TMP/expected.err" "$TMP/err"

echo "Passed $count ValtCommand tutorial .vlt examples and CLI behavior checks with $VALTC"
