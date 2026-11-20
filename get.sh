#!/bin/sh
# instadeploy installer
#
#   curl -fsSL https://raw.githubusercontent.com/djabiridrissou/instadeploy-releases/main/get.sh | sh
#
# What it does, in order (read it, it is short on purpose):
#   1. detects OS (macOS, Linux) and CPU (amd64, arm64);
#   2. finds the latest release of github.com/djabiridrissou/instadeploy-releases,
#      where the binaries are published (or the one in $INSTADEPLOY_VERSION,
#      e.g. v0.6.2);
#   3. downloads the tar.gz and checksums.txt, verifies the sha256;
#   4. when cosign is installed, verifies the keyless signature of
#      checksums.txt (Sigstore: certificate issued to the release workflow of
#      github.com/djabiridrissou/instadeploy, which builds them);
#   5. installs the binary to /usr/local/bin if writable, else ~/.local/bin,
#      and never runs sudo by itself;
#   6. prints the PATH hint when needed.
#
# Overrides:
#   INSTADEPLOY_VERSION   tag to install (default: latest release)
#   INSTADEPLOY_REPO      repository the releases are downloaded from
#   INSTADEPLOY_INSTALL   directory to install to (default: see step 5)
#   INSTADEPLOY_NO_VERIFY=1   skip the cosign check even when cosign exists
#
# Exit codes: 0 ok, 1 error, 2 unsupported platform.

set -eu

REPO="${INSTADEPLOY_REPO:-djabiridrissou/instadeploy-releases}"
BIN="instadeploy"
BASE_URL="https://github.com/${REPO}/releases"
API_URL="https://api.github.com/repos/${REPO}/releases/latest"
# Identity of the signing workflow (cosign keyless, see .github/workflows/release.yml):
# the binaries are built and signed in the source repository, then published in REPO.
SIGNER_REPO="djabiridrissou/instadeploy"
CERT_IDENTITY_RE="^https://github.com/${SIGNER_REPO}/"
CERT_ISSUER="https://token.actions.githubusercontent.com"

say()  { printf '%s\n' "$*" >&2; }
step() { printf '\033[1;36m›\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31merror:\033[0m %s\n' "$*" >&2; exit "${2:-1}"; }
have() { command -v "$1" >/dev/null 2>&1; }

# ── 1. platform ──────────────────────────────────────────────────────────
os=$(uname -s 2>/dev/null || echo unknown)
case "$os" in
  Darwin) os=darwin ;;
  Linux)  os=linux ;;
  *) die "unsupported OS: $os (instadeploy ships for macOS and Linux; on Windows use WSL)" 2 ;;
esac

arch=$(uname -m 2>/dev/null || echo unknown)
case "$arch" in
  x86_64|amd64)   arch=amd64 ;;
  arm64|aarch64)  arch=arm64 ;;
  *) die "unsupported CPU: $arch (amd64 and arm64 only)" 2 ;;
esac

# Rosetta: a shell started under arch -x86_64 on Apple silicon reports x86_64.
# The amd64 binary works there too, so nothing to do.

# ── download helper (curl first, wget second) ────────────────────────────
if have curl; then
  fetch() { curl -fsSL --retry 3 --retry-delay 1 -o "$2" "$1"; }
  fetch_stdout() { curl -fsSL --retry 3 --retry-delay 1 "$1"; }
elif have wget; then
  fetch() { wget -q -O "$2" "$1"; }
  fetch_stdout() { wget -q -O - "$1"; }
else
  die "need curl or wget"
fi

# ── 2. version ───────────────────────────────────────────────────────────
version="${INSTADEPLOY_VERSION:-}"
if [ -z "$version" ]; then
  step "resolving the latest release of ${REPO}"
  # tag_name without jq: the field is on its own line in GitHub's JSON.
  version=$(fetch_stdout "$API_URL" | sed -n 's/.*"tag_name": *"\([^"]*\)".*/\1/p' | head -n 1)
  if [ -z "$version" ]; then
    # API rate-limited or down: follow the redirect of /releases/latest.
    version=$(fetch_stdout "${BASE_URL}/latest" 2>/dev/null | sed -n 's/.*\/releases\/tag\/\(v[0-9][^"<]*\).*/\1/p' | head -n 1)
  fi
  [ -n "$version" ] || die "could not find the latest release (set INSTADEPLOY_VERSION=vX.Y.Z and retry)"
fi
case "$version" in
  v*) ;;
  *)  version="v${version}" ;;
esac
semver=${version#v}

archive="${BIN}_${semver}_${os}_${arch}.tar.gz"
release_url="${BASE_URL}/download/${version}"

# ── 3. download + checksum ───────────────────────────────────────────────
tmp=$(mktemp -d 2>/dev/null || mktemp -d -t instadeploy)
trap 'rm -rf "$tmp"' EXIT INT TERM

step "downloading ${archive} (${version})"
fetch "${release_url}/${archive}" "${tmp}/${archive}" \
  || die "download failed: ${release_url}/${archive} (no build for ${os}/${arch} in ${version}?)"
fetch "${release_url}/checksums.txt" "${tmp}/checksums.txt" \
  || die "download failed: ${release_url}/checksums.txt"

if have sha256sum; then
  sum() { sha256sum "$1" | cut -d ' ' -f 1; }
elif have shasum; then
  sum() { shasum -a 256 "$1" | cut -d ' ' -f 1; }
elif have openssl; then
  sum() { openssl dgst -sha256 "$1" | sed 's/^.*= *//'; }
else
  die "need sha256sum, shasum or openssl to verify the download"
fi

expected=$(grep "  ${archive}\$" "${tmp}/checksums.txt" | cut -d ' ' -f 1 | head -n 1)
[ -n "$expected" ] || die "${archive} is not listed in checksums.txt"
actual=$(sum "${tmp}/${archive}")
if [ "$expected" != "$actual" ]; then
  die "sha256 mismatch for ${archive}
  expected ${expected}
  got      ${actual}
refusing to install."
fi
step "sha256 ok"

# ── 4. cosign keyless (optional, only when cosign is here) ───────────────
if have cosign && [ "${INSTADEPLOY_NO_VERIFY:-0}" != "1" ]; then
  if fetch "${release_url}/checksums.txt.sig" "${tmp}/checksums.txt.sig" \
     && fetch "${release_url}/checksums.txt.pem" "${tmp}/checksums.txt.pem"; then
    if cosign verify-blob "${tmp}/checksums.txt" \
         --signature "${tmp}/checksums.txt.sig" \
         --certificate "${tmp}/checksums.txt.pem" \
         --certificate-identity-regexp "$CERT_IDENTITY_RE" \
         --certificate-oidc-issuer "$CERT_ISSUER" >/dev/null 2>&1; then
      step "cosign signature ok (keyless, release workflow of ${SIGNER_REPO})"
    else
      die "cosign could not verify checksums.txt for ${version}: refusing to install"
    fi
  else
    say "  (no signature published for ${version}, skipping the cosign check)"
  fi
else
  say "  (cosign not installed: the sha256 was verified, the signature was not; brew install cosign to verify it)"
fi

# ── 5. install ───────────────────────────────────────────────────────────
tar -xzf "${tmp}/${archive}" -C "$tmp" "$BIN" 2>/dev/null \
  || tar -xzf "${tmp}/${archive}" -C "$tmp"
[ -f "${tmp}/${BIN}" ] || die "archive did not contain ${BIN}"
chmod 0755 "${tmp}/${BIN}"

dest="${INSTADEPLOY_INSTALL:-}"
if [ -z "$dest" ]; then
  if [ -d /usr/local/bin ] && [ -w /usr/local/bin ]; then
    dest=/usr/local/bin
  else
    dest="${HOME}/.local/bin"
  fi
fi
mkdir -p "$dest" || die "cannot create ${dest} (set INSTADEPLOY_INSTALL to a writable directory)"
[ -w "$dest" ] || die "${dest} is not writable (set INSTADEPLOY_INSTALL, or run: sudo install -m 0755 ${tmp}/${BIN} ${dest}/${BIN})"

# Atomic replace: a running instadeploy keeps its old inode.
mv -f "${tmp}/${BIN}" "${dest}/${BIN}.tmp.$$" && mv -f "${dest}/${BIN}.tmp.$$" "${dest}/${BIN}"

# macOS: the binary is not notarised; Gatekeeper only quarantines browser downloads,
# curl does not set the attribute, but clear it in case the user saved the file first.
if [ "$os" = darwin ] && have xattr; then
  xattr -d com.apple.quarantine "${dest}/${BIN}" 2>/dev/null || true
fi

step "installed ${dest}/${BIN} (${version}, ${os}/${arch})"

# ── 6. PATH hint ─────────────────────────────────────────────────────────
case ":${PATH}:" in
  *":${dest}:"*) ;;
  *)
    say ""
    say "  ${dest} is not in your PATH. Add it, for example:"
    case "${SHELL:-}" in
      */zsh)  say "    echo 'export PATH=\"${dest}:\$PATH\"' >> ~/.zshrc && exec zsh" ;;
      */fish) say "    fish_add_path ${dest}" ;;
      *)      say "    echo 'export PATH=\"${dest}:\$PATH\"' >> ~/.bashrc && exec bash" ;;
    esac
    ;;
esac

say ""
say "  Next:"
say "    cd your-project && ${BIN} init          # 3 questions, then a first deploy"
say "    ${BIN} agent setup                       # register the MCP server for Claude Code / Cursor"
say "    ${BIN} version"
