#!/usr/bin/env bash
# Saves a screenshot of this repository's own story map for the README. Run after npm run build.
set -euo pipefail

chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
port=5181
url="http://127.0.0.1:$port"

node dist/cli.js map --port "$port" >/dev/null &
server=$!
trap 'kill "$server"' EXIT

until curl --silent --output /dev/null "$url"; do sleep 0.2; done

"$chrome" --headless --hide-scrollbars --force-device-scale-factor=2 \
	--window-size=760,1600 --screenshot=docs/story-map.png "$url"
