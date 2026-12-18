#!/bin/sh
here=$(cd "$(dirname "$0")" && pwd)
if [ "$(uname -s)" = FreeBSD ]; then
  id=freebsd
else
  id=$(. /etc/os-release && echo "$ID")
fi
set="$here/packages/$id"
want=git
[ "$id" = freebsd ] && want="git node"
missing=""
for c in $want; do command -v "$c" >/dev/null 2>&1 || missing="$missing $c"; done
if [ -n "$missing" ]; then
  if [ ! -d "$set" ]; then
    echo "Missing:$missing, and no packages kept for $id. With network, run fetch.sh first."
    exit 1
  fi
  echo "Installing$missing from $set"
  case "$id" in
    freebsd) sudo env ASSUME_ALWAYS_YES=yes pkg add -q $(find "$set" -name '*.pkg') ;;
    debian|ubuntu|linuxmint) sudo dpkg -i $(find "$set" -name '*.deb') >/dev/null ;;
    *) sudo rpm -i --replacepkgs $(find "$set" -name '*.rpm') ;;
  esac
fi
case "$id" in
  freebsd) node=$(command -v node) ;;
  *) node="$(ls -d "$here"/node/node-v*-linux-x64 2>/dev/null | sort -V | tail -1)/bin/node" ;;
esac
if [ ! -x "$node" ]; then
  echo "No Node to start the node with."
  exit 1
fi
cd "$here/SpiritOS/spirit/run" || exit 1
echo "SpiritOS node on port 65432 with $("$node" --version) on $id, from $here"
exec "$node" spirit/server/script.js --port 65432
