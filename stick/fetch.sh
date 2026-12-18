#!/bin/sh
here=$(cd "$(dirname "$0")" && pwd)
if [ "$(uname -s)" = FreeBSD ]; then
  id=freebsd
else
  id=$(. /etc/os-release && echo "$ID")
fi
set="$here/packages/$id"
rm -rf "$set.new"
mkdir -p "$set.new"
case "$id" in
  freebsd)
    sudo pkg update -q && sudo pkg fetch -y -d -o "$set.new" git node24 ;;
  debian|ubuntu|linuxmint)
    { sudo apt-get update -qq || true; } && sudo apt-get install -y -qq --download-only -o Dir::Cache::archives="$set.new" git && rm -f "$set.new/lock" && rm -rf "$set.new/partial" ;;
  fedora)
    sudo dnf install -y -q --downloadonly --destdir="$set.new" git ;;
  opensuse*)
    sudo zypper --non-interactive --pkg-cache-dir "$set.new" install --download-only git ;;
  *)
    echo "fetch.sh knows no package tool for $id."; rm -rf "$set.new"; exit 1 ;;
esac
count=$(find "$set.new" -type f \( -name '*.pkg' -o -name '*.deb' -o -name '*.rpm' \) | wc -l)
if [ "$count" -eq 0 ]; then
  echo "Nothing was fetched for $id; the set kept is the old one."
  rm -rf "$set.new"
  exit 1
fi
rm -rf "$set"
mv "$set.new" "$set"
echo "$count packages for $id kept in $set"
