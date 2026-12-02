#!/usr/bin/env bash
# Interactive npm publish for @matitmui/molaris.
# Asks what you want, then uses a Granular Automation token (hidden). Token is cleared on exit.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ask_yn() {
  local prompt="$1"
  local default="${2:-n}"
  local reply
  if [[ "$default" == "y" ]]; then
    read -r -p "${prompt} [Y/n] " reply
    reply="${reply:-y}"
  else
    read -r -p "${prompt} [y/N] " reply
    reply="${reply:-n}"
  fi
  [[ "$reply" =~ ^[Yy]$ ]]
}

ask() {
  local prompt="$1"
  local default="${2:-}"
  local reply
  if [[ -n "$default" ]]; then
    read -r -p "${prompt} [${default}]: " reply
    echo "${reply:-$default}"
  else
    read -r -p "${prompt}: " reply
    echo "$reply"
  fi
}

VERSION="$(node -p "require('./package.json').version")"
PKG="$(node -p "require('./package.json').name")"
REPO_URL="$(node -p "require('./package.json').repository?.url || ''")"
HOMEPAGE="$(node -p "require('./package.json').homepage || ''")"
NPM_REGISTRY="https://registry.npmjs.org/"
# Always publish to the real npm registry (Yarn often remaps to registry.yarnpkg.com).
NPM=(npm --registry "$NPM_REGISTRY")

# Semver prerelease (e.g. 1.0.0-rc.3) → default dist-tag rc; otherwise latest.
IS_PRERELEASE=0
if [[ "$VERSION" == *-* ]]; then
  IS_PRERELEASE=1
fi
DEFAULT_TAG_CHOICE="2"
if [[ "$IS_PRERELEASE" -eq 1 ]]; then
  DEFAULT_TAG_CHOICE="1"
fi

if [[ -n "${npm_config_user_agent:-}" && "${npm_config_user_agent}" == yarn* ]] || [[ "${npm_execpath:-}" == *yarn* ]]; then
  echo "You launched this via Yarn. Yarn routes publish to registry.yarnpkg.com and your npm token will not apply." >&2
  echo "Run with npm instead:" >&2
  echo "  npm run publish:npm" >&2
  exit 1
fi

echo "════════════════════════════════════════"
echo "  Molaris interactive publish"
echo "════════════════════════════════════════"
echo "Registry:  ${NPM_REGISTRY}"
echo "Package:   ${PKG}"
echo "Version:   ${VERSION}"
echo "Repo:      ${REPO_URL}"
echo "Homepage:  ${HOMEPAGE}"
if [[ "$IS_PRERELEASE" -eq 1 ]]; then
  echo "Kind:      prerelease (default tag: rc)"
else
  echo "Kind:      stable (default tag: latest)"
fi
echo

if ! ask_yn "Continue with version ${VERSION}?" "y"; then
  echo "Aborted. Run \`npx changeset version && npm run sync-version\` first if needed."
  exit 0
fi

echo
echo "Publish tag options:"
echo "  1) rc      — prerelease tag"
echo "  2) latest  — default install tag (stable releases)"
echo "  3) both    — publish as rc, then also point latest at this version"
echo "  4) custom  — type a tag name"
TAG_CHOICE="$(ask "Choose 1/2/3/4" "${DEFAULT_TAG_CHOICE}")"
case "$TAG_CHOICE" in
  1) PUBLISH_TAG="rc"; SET_LATEST=0 ;;
  2) PUBLISH_TAG="latest"; SET_LATEST=0 ;;
  3) PUBLISH_TAG="rc"; SET_LATEST=1 ;;
  4)
    PUBLISH_TAG="$(ask "Custom tag" "next")"
    SET_LATEST=0
    if ask_yn "Also point dist-tag 'latest' at ${VERSION} after publish?" "n"; then
      SET_LATEST=1
    fi
    ;;
  *)
    echo "Invalid choice." >&2
    exit 1
    ;;
esac

echo
RUN_CI=0
DRY_RUN=0
DO_BUILD=1
DO_SRI=1
ask_yn "Dry-run only (npm publish --dry-run, no upload)?" "n" && DRY_RUN=1
ask_yn "Run full CI first (lint, typecheck, test:chrome, build:lib, size)?" "n" && RUN_CI=1
if [[ "$RUN_CI" -eq 0 ]]; then
  ask_yn "Build library (sync-version + build:lib)?" "y" && DO_BUILD=1 || DO_BUILD=0
fi
ask_yn "Regenerate SRI (docs/SRI.md)?" "y" && DO_SRI=1 || DO_SRI=0

echo
echo "Plan:"
echo "  tag:        ${PUBLISH_TAG}"
echo "  set latest: $([[ "$SET_LATEST" -eq 1 ]] && echo yes || echo no)"
echo "  dry-run:    $([[ "$DRY_RUN" -eq 1 ]] && echo yes || echo no)"
echo "  ci:         $([[ "$RUN_CI" -eq 1 ]] && echo yes || echo no)"
echo "  build:      $([[ "$DO_BUILD" -eq 1 || "$RUN_CI" -eq 1 ]] && echo yes || echo no)"
echo "  sri:        $([[ "$DO_SRI" -eq 1 ]] && echo yes || echo no)"
echo
if ! ask_yn "Proceed?" "y"; then
  echo "Aborted."
  exit 0
fi

NPMRC_PATH="${ROOT}/.npmrc"
NPMRC_CREATED=0
cleanup() {
  if [[ "$NPMRC_CREATED" -eq 1 ]]; then
    if [[ -f "${NPMRC_PATH}.publish-bak" ]]; then
      mv "${NPMRC_PATH}.publish-bak" "$NPMRC_PATH"
    else
      rm -f "$NPMRC_PATH"
    fi
  fi
  npm config delete "//registry.npmjs.org/:_authToken" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo
echo "Paste a Granular Access Token with type Automation (Packages: read/write)."
echo "Note: Automation tokens often fail 'npm whoami' even when publish works — that is OK."
read -r -s -p "npm Automation token (input hidden): " TOKEN
echo
# Trim whitespace / quotes that terminals sometimes insert on paste.
TOKEN="$(printf '%s' "${TOKEN}" | tr -d '\r\n' | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")"
if [[ -z "${TOKEN}" ]]; then
  echo "No token entered." >&2
  exit 1
fi
if [[ ! "${TOKEN}" =~ ^npm_ ]]; then
  echo "Warning: token does not start with 'npm_'. Did the paste get cut off?" >&2
  if ! ask_yn "Continue anyway?" "n"; then
    exit 1
  fi
fi

# Project .npmrc forces npmjs.org (Yarn often remaps to registry.yarnpkg.com without auth).
if [[ -f "$NPMRC_PATH" ]]; then
  cp "$NPMRC_PATH" "${NPMRC_PATH}.publish-bak"
fi
cat > "$NPMRC_PATH" <<EOF
registry=${NPM_REGISTRY}
//registry.npmjs.org/:_authToken=${TOKEN}
EOF
NPMRC_CREATED=1
echo "Wrote temporary ${NPMRC_PATH} (restored/deleted on exit)."
# Also set user-level token for tools that ignore project npmrc.
npm config set "//registry.npmjs.org/:_authToken" "${TOKEN}"
unset TOKEN

# whoami hits a user identity endpoint many Automation tokens cannot use.
WHOAMI="$("${NPM[@]}" whoami 2>/dev/null || true)"
if [[ -n "$WHOAMI" ]]; then
  echo "Logged in as: ${WHOAMI}"
else
  echo "npm whoami unavailable (common with Automation tokens). Checking registry auth…"
  if "${NPM[@]}" view "${PKG}" name --silent >/dev/null 2>&1; then
    echo "Registry reachable with this token. Continuing."
  else
    echo "Could not reach the registry with this token." >&2
    if ! ask_yn "Continue to publish anyway?" "n"; then
      exit 1
    fi
  fi
fi

if [[ "$RUN_CI" -eq 1 ]]; then
  echo
  echo "→ npm run ci"
  npm run ci
elif [[ "$DO_BUILD" -eq 1 ]]; then
  echo
  echo "→ sync-version + build:lib"
  npm run sync-version
  npm run build:lib
fi

if [[ "$DO_SRI" -eq 1 ]]; then
  echo
  echo "→ sri"
  npm run sri
fi

PUBLISH_ARGS=(--access public --tag "${PUBLISH_TAG}")
if [[ "$DRY_RUN" -eq 1 ]]; then
  PUBLISH_ARGS+=(--dry-run)
fi

echo
echo "→ npm publish --registry ${NPM_REGISTRY} ${PUBLISH_ARGS[*]}"
"${NPM[@]}" publish "${PUBLISH_ARGS[@]}"

if [[ "$DRY_RUN" -eq 0 && "$SET_LATEST" -eq 1 && "$PUBLISH_TAG" != "latest" ]]; then
  echo
  echo "→ npm dist-tag add ${PKG}@${VERSION} latest"
  "${NPM[@]}" dist-tag add "${PKG}@${VERSION}" latest
fi

echo
echo "Done."
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "(dry-run — nothing was uploaded)"
else
  echo "Verify:"
  echo "  npm view ${PKG} version dist-tags repository homepage"
  echo "  https://cdn.jsdelivr.net/npm/${PKG}@${VERSION}/dist/molaris.js"
  echo "  https://www.npmjs.com/package/${PKG}"
fi

if ask_yn "Open npm package page in Chrome?" "n"; then
  open -a "Google Chrome" "https://www.npmjs.com/package/${PKG}" 2>/dev/null || open "https://www.npmjs.com/package/${PKG}"
fi
