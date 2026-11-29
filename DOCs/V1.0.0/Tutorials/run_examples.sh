#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
VALTC="${VALTC:-$ROOT/../../../Code/build/bin/valtc}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
count=0
for source in "$ROOT"/examples/*.vlt; do
  name="$(basename "$source" .vlt)"
  expected="$ROOT/examples/$name.expected"
  if [[ "$name" == 09-error-messages ]]; then
    set +e
    "$VALTC" --file "$source" >"$TMP/out" 2>"$TMP/err"
    status=$?
    set -e
    [[ $status -eq 2 ]] || { echo "$name: expected exit 2, got $status"; exit 1; }
    rg -q "NameError: 'missing' is not defined" "$TMP/err" && rg -q "NameError: 'missing' is not defined" "$expected" || { echo "$name: expected NameError not found"; cat "$TMP/err"; exit 1; }
  elif [[ "$name" == 11-debugger ]]; then
    # A breakpoint is tested with a scripted continue command; logs are noisy and vary by build.
    printf 'c\n' | "$VALTC" --debug --break "$source:2" --file "$source" >"$TMP/out" 2>"$TMP/err"
    while IFS= read -r line; do [[ -z "$line" ]] || rg -Fq -- "$line" "$TMP/out" || { echo "$name: expected output '$line' missing"; exit 1; }; done < "$expected" || { echo "$name: expected script output missing"; cat "$TMP/out"; exit 1; }
  else
    "$VALTC" --file "$source" >"$TMP/out" 2>"$TMP/err"
    diff -u "$expected" "$TMP/out"
  fi
  count=$((count+1))
done
echo "Passed $count ValtCommand tutorial examples with $VALTC"
