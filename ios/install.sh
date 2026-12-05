#!/bin/bash
# Builds Lilac Studio for iPad, signs it with your Apple developer team and installs it on a connected iPad.
#
#   ./ios/install.sh
#
# Optional: TEAM_ID=ABCDE12345  DEVICE_NAME="Haley"  BUNDLE_ID=com.you.lilacstudio
set -euo pipefail
cd "$(dirname "$0")/.."

say() { printf '\n\033[1;35m%s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31m%s\033[0m\n' "$1" >&2; exit 1; }

[ "$(uname)" = "Darwin" ] || fail "This needs a Mac with Xcode."
xcodebuild -version >/dev/null 2>&1 || fail "Xcode isn't set up. Install Xcode from the App Store, open it once, then run this again."

# 1. The editor itself. A built copy ships in ios/LilacStudio/web; refresh it when Node is available.
if command -v npm >/dev/null 2>&1; then
  say "Building the editor…"
  npm install --silent
  npm run build --silent
  rm -rf ios/LilacStudio/web
  cp -R dist ios/LilacStudio/web
else
  say "Node isn't installed, so the editor copy already in the project is used."
fi
[ -f ios/LilacStudio/web/index.html ] || fail "ios/LilacStudio/web is missing. Install Node (https://nodejs.org) and run this again."

# 2. Your developer team, read from the signing certificate Xcode keeps in the keychain.
if [ -z "${TEAM_ID:-}" ]; then
  TEAM_ID=$(security find-certificate -a -c "Apple Development" -p 2>/dev/null | openssl x509 -noout -subject 2>/dev/null | sed -n 's/.*OU *= *\([A-Z0-9]\{10\}\).*/\1/p' | head -1 || true)
fi
[ -n "${TEAM_ID:-}" ] || fail "No Apple Development certificate found. In Xcode choose Settings → Accounts, sign in with your developer Apple ID, click Manage Certificates and add Apple Development. Or run: TEAM_ID=YOURTEAMID ./ios/install.sh"
BUNDLE_ID=${BUNDLE_ID:-studio.lilac.haley.$(echo "$TEAM_ID" | tr '[:upper:]' '[:lower:]')}

# 3. The iPad.
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
xcrun devicectl list devices --json-output "$TMP/devices.json" >/dev/null 2>&1 || fail "Couldn't list devices. This needs Xcode 15 or later."
DEVICE=$(DEVICE_NAME="${DEVICE_NAME:-}" /usr/bin/python3 - "$TMP/devices.json" <<'PY'
import json, os, sys
want = os.environ.get('DEVICE_NAME', '').lower()
found = []
for d in json.load(open(sys.argv[1])).get('result', {}).get('devices', []):
    hw = d.get('hardwareProperties', {})
    name = d.get('deviceProperties', {}).get('name', '')
    if hw.get('deviceType') != 'iPad' or not hw.get('udid'):
        continue
    if d.get('connectionProperties', {}).get('tunnelState') == 'unavailable':
        continue
    if want and want not in name.lower():
        continue
    found.append((hw['udid'], name))
for udid, name in found:
    print(f'{udid}\t{name}')
PY
)
COUNT=$(printf '%s' "$DEVICE" | grep -c . || true)
[ "$COUNT" -ge 1 ] || fail "No iPad found. Connect the iPad with a cable, unlock it, tap Trust, and turn on Settings → Privacy & Security → Developer Mode. Then run this again."
if [ "$COUNT" -gt 1 ]; then
  printf '%s\n' "$DEVICE" | cut -f2
  fail "More than one iPad is connected. Run again with the name, for example: DEVICE_NAME=\"Haley\" ./ios/install.sh"
fi
UDID=$(printf '%s' "$DEVICE" | cut -f1)
NAME=$(printf '%s' "$DEVICE" | cut -f2)

# 4. Build and sign. Xcode registers the iPad and creates the profile for you.
say "Building and signing for $NAME (team $TEAM_ID)…"
BUILD="ios/build"
xcodebuild -project ios/LilacStudio.xcodeproj -scheme LilacStudio -configuration Release \
  -destination "id=$UDID" -derivedDataPath "$BUILD" -allowProvisioningUpdates \
  DEVELOPMENT_TEAM="$TEAM_ID" PRODUCT_BUNDLE_IDENTIFIER="$BUNDLE_ID" build | grep -E "error|warning: .*sign|BUILD|Signing" || true
APP="$BUILD/Build/Products/Release-iphoneos/LilacStudio.app"
[ -d "$APP" ] || fail "The build didn't finish. Open ios/LilacStudio.xcodeproj in Xcode, pick your Team under Signing & Capabilities, and press Run to see the reason."

# 5. Install and open.
say "Installing on ${NAME}…"
xcrun devicectl device install app --device "$UDID" "$APP"
xcrun devicectl device process launch --device "$UDID" "$BUNDLE_ID" >/dev/null 2>&1 || true
say "Done. Lilac Studio is on $NAME."
