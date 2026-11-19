# instadeploy

Instant, agent-native deploys that keep working when CI is down: your machine builds, the server only pulls an image digest, and prod moves only when a human says so.

This repository publishes the signed binaries of instadeploy for macOS and Linux (amd64 and arm64). The source code is not public yet.

## Install

```sh
brew install djabiridrissou/tap/instadeploy
# or
curl -fsSL https://raw.githubusercontent.com/djabiridrissou/instadeploy-releases/main/get.sh | sh
```

The script ([get.sh](get.sh), short on purpose: read it first) detects your OS and CPU, downloads the latest release, checks its sha256, checks the cosign signature when cosign is installed, installs to `/usr/local/bin` or `~/.local/bin`, and never runs sudo.

A given version:

```sh
INSTADEPLOY_VERSION=v0.6.2 sh -c "$(curl -fsSL https://raw.githubusercontent.com/djabiridrissou/instadeploy-releases/main/get.sh)"
```

## Verify a download by hand

Every release lists its archives in `checksums.txt` (sha256), signed keyless with [cosign](https://github.com/sigstore/cosign) by the release workflow that built them:

```sh
shasum -a 256 -c --ignore-missing checksums.txt
cosign verify-blob checksums.txt \
  --signature checksums.txt.sig --certificate checksums.txt.pem \
  --certificate-identity-regexp '^https://github.com/djabiridrissou/instadeploy/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

## Then

```sh
cd my-project && instadeploy init     # a few questions, then a first deploy
instadeploy agent setup               # Claude Code / Cursor deploy through MCP
```

Bugs and questions: open an issue here.

## Licence

Apache 2.0, see [LICENSE](LICENSE).

---

**En français** : `brew install djabiridrissou/tap/instadeploy`, ou le script ci-dessus. Les binaires sont signés et vérifiables ; le code source n'est pas encore public.
