#!/bin/sh
set -eu

# Use relative names so a source tree and an identical install hash the same.
export LC_ALL=C
cd "${1:?Usage: $0 resource-directory}"
files=$(sha256sum ./argon-*.js ./menu-argon.js)
digest=$(printf '%s\n' "$files" | sha256sum)
printf '%.16s\n' "$digest"
