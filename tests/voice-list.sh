#!/bin/sh
# usage: sh tests/voice-list.sh — rewrites voice/files.json, the list of announcer clips the offline helper (sw.js) saves on the device.
# Run it whenever clips are added or re-recorded: the "v" hash changes, so phones fetch the new clips.
set -e; cd "$(dirname "$0")/.."
h=$(cat voice/pa/*.mp3 voice/pbp/*.mp3 | md5sum | cut -c1-10)
{ printf '{"v":"%s","files":[' "$h"; ls voice/pa/*.mp3 voice/pbp/*.mp3 | sed 's/.*/"&"/' | paste -sd, -; printf ']}\n'; } > voice/files.json
echo "voice/files.json: $(ls voice/pa/*.mp3 voice/pbp/*.mp3 | wc -l) clips, v=$h"
