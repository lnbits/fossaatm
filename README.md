# FOSSA ATM

**Rust WASM migration of [LNbits FOSSA](https://github.com/lnbits/fossa_extension/tree/f5e6b0e10d808823182cb0ecd39d4f9b960c5559)** by Ben Arc, BlackCoffee, Vlad Stan and dni. The original interface and icon are MIT licensed. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_LICENSE) and [terms](toc.md).

Pair a FOSSA cash machine with a Lightning wallet. Redeem an encrypted voucher using LNURL-withdraw, a BOLT11 invoice, a Lightning address or LNURL-pay. Print a receipt and export private device or claim history to CSV.

![FOSSA device and payment management](screenshots/fossaatm-1440-light-admin.png)

## Compatibility and installation

**Requires LNbits dev [a77b1dcedbff4c97b641d0af1b3d13457e35d28a](https://github.com/lnbits/lnbits/commit/a77b1dcedbff4c97b641d0af1b3d13457e35d28a).** The numeric manifest field matches that checkout's version string. Released v1.7.1 lacks essential storage transaction and payment refresh APIs. No stable release has been verified.

1. Download `fossaatm-0.1.1.zip` and `SHA256SUMS` from [v0.1.1](https://github.com/lnbits/fossaatm/releases/tag/v0.1.1) and run `sha256sum -c SHA256SUMS`. The automatic GitHub source archives include development files and are unsuitable for the installer.
2. On the pinned build use Extensions with a trusted WASM manifest containing the release. For a private development instance, generate a manifest as below, serve it over HTTPS and add the URL to `LNBITS_WASM_EXTENSIONS_MANIFESTS`. Restart LNbits and open Extensions.
3. Review the permission requests, install and activate FOSSA ATM, then enable it for your account. The installer initializes empty storage. Existing Python records and URLs stay with the Python extension.

Run this in a v0.1.1 checkout with the verified download in the current folder to create a private manifest.

```sh
python3 - <<'PY' > fossaatm-dev.json
import json
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
source = Path("fossaatm-0.1.1.zip")
with ZipFile(source) as archive:
    release = json.loads(archive.read("fossaatm/config.json"))
repo = "https://github.com/lnbits/fossaatm"
release.update(repo=repo, archive=f"{repo}/releases/download/v0.1.1/{source.name}",
               details_link="https://raw.githubusercontent.com/lnbits/fossaatm/v0.1.1/config.json",
               hash=sha256(source.read_bytes()).hexdigest())
print(json.dumps({"extensions": [release]}, indent=2))
PY
```


## Firmware and configuration

1. Serve LNbits over HTTPS. Include [deploy/fossaatm.conf](deploy/fossaatm.conf) in the nginx server block. Reserve `/atm` for FOSSA. The [firmware settings parser](https://github.com/lnbits/fossa/blob/db9ef777f812bd00f71b04fd10c837bcd922f088/fossa/102_helpers.ino) cuts the provisioning URL at its first `api` and appends `atm?lightning=`. The rule redirects this exact path to `/ext/fossaatm/atm` and preserves the LNURL. Configure equivalent routing on other reverse proxies. No reverse proxy change is necessary for the direct withdrawal API.
2. Keep the origin, including scheme and any port, to **55 bytes or fewer** and omit the substring `api`. The [device display](https://github.com/lnbits/fossa/blob/db9ef777f812bd00f71b04fd10c837bcd922f088/fossa/105_display.ino) uses QR version 11-L. The maximum generated claim URL fits its 321-byte capacity.
3. Choose **New FOSSA** and select a dedicated Lightning wallet, currency and profit margin between 0 and 90 percent. At the LNbits prompt authorize external payments and set a per-payment cap that covers the largest expected payout. A grant permits multiple payments. Keep the wallet funded for routing fees.
4. Choose **Device String**, confirm the private export and provision the ATM with the exact comma-separated URL, secret and currency. Protect the clipboard and serial console. Anyone with the key can issue withdrawals. Deleting a device revokes its unused vouchers. Settle outstanding vouchers before changing wallet or currency. Configure a new device to replace a compromised key.
5. Scan the ATM QR with a browser, then scan the withdrawal QR in a compatible wallet or enter a Lightning destination. **View receipt** displays the gross amount, device, reference and claim state. **Print** sends the table and claim QR to the parent for confirmation. A voucher, receipt URL and associated QR are bearer credentials. Protect them and disable or redact access logs for these paths and their queries.

<img src="screenshots/fossaatm-390-dark-used.png" width="300" alt="FOSSA mobile confirmation after a synthetic payout">

## Amounts and settlement

The [firmware protocol](https://github.com/lnbits/fossa/blob/db9ef777f812bd00f71b04fd10c837bcd922f088/fossa/103_lnurl.ino) uses a salted AES-256-CBC envelope with legacy MD5 key derivation. It lacks a separate authentication tag. The component requires one block, valid padding, a four-digit PIN and a positive amount. It canonicalizes padded and unpadded base64url and binds the voucher digest to the device. It discards the PIN. This preserves current hardware compatibility. Use the protocol only with trusted machines and limited grants.

For fiat the device sends hundredths of the selected currency. LNbits converts once and the first quote fixes both gross and net values. In `sat` mode the net calculation starts with whole sats. The fee uses integer basis points and the payout rounds down. For example, 12,340 sats at 1.25% pays 12,185 sats. The receipt shows the gross value. The payout amount excludes routing fees.

LNURL and manual withdrawals share one claim. The component validates the exact amount, invoice hash and expiry. It reserves both the claim and the invoice hash transactionally before payment. Only confirmed failures or pre-dispatch grant rejection allow a fresh invoice. The per-user job checks known pending outgoing payments once per minute using wallet, checking ID, amount and hash. An ambiguous response without a trusted outgoing reference stays reserved. **Do not resend.** The operator must reconcile it with the wallet's outgoing payment records. Deleting a claim preserves a tombstone against replay.

## Access and compatibility

| Permission | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write` and `ext.storage.transaction` | Owner-scoped device configuration, private voucher records and invoice reservations. |
| `wallet.list` | Validate wallet ownership and display eligible Lightning wallets. |
| `utils.basic` | Generate device secrets, list currencies, convert prices and check BOLT11. |
| `wallet.pay_invoice_background` | Resolve LNURL-pay through core and pay the verified invoice under a wallet-specific grant. |
| `scheduler.user` and `wallet.payments.refresh` | Resolve pending states under the owner's authority. |

The API prefix is `/api/v1/ext/fossaatm`. Use an LNbits account session or account token to manage `/fossa`, `/fossa/{fossa_id}` and `/atm`. Only a separate owner-initiated `POST /fossa/{fossa_id}/provision` returns the device string. Device and payment lists and CSV files omit keys, bearer payloads, PINs and payment hashes. The payment table shows settlement state. `POST /atm/{payment_id}/link` opens a private claim.

Public `GET /lnurl/{fossa_id}?p=…` and `GET /lnurl/cb/{payment_id}` support local and external LNURL clients. `POST /claim/{fossa_id}` takes `p` in JSON. `POST /ln/{fossa_id}` accepts `p` and `withdraw_request` in JSON to keep direct payment details out of request paths. Update existing clients to use these routes. On-chain and Liquid swaps were disabled upstream. Their tabs stay disabled and the old Boltz operation returns HTTP 410. No swap event or WebSocket is required. The claim screen polls for settlement.

## Build and test

Use Node 24, Rust 1.96.1, uv with Python 3.12 nginx and empty development directories. Python runs only the packaging and test tools. The extension has no Python runtime dependency.

```sh
export RUSTUP_TOOLCHAIN=1.96.1
rustup toolchain install 1.96.1 --profile minimal --component rustfmt,clippy --target wasm32-wasip2
export LNBITS_CORE_PATH="$PWD/.ci/core"
export LNBITS_REGISTRY_PATH="$PWD/.ci/registry"
export FOSSA_SOURCE="$PWD/.ci/fossa"
git clone https://github.com/lnbits/lnbits "$LNBITS_CORE_PATH"
git -C "$LNBITS_CORE_PATH" checkout a77b1dcedbff4c97b641d0af1b3d13457e35d28a
git clone https://github.com/lnbits/lnbits-extensions-wasm "$LNBITS_REGISTRY_PATH"
git -C "$LNBITS_REGISTRY_PATH" checkout f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687
git clone https://github.com/lnbits/fossa_extension "$FOSSA_SOURCE"
git -C "$FOSSA_SOURCE" checkout f5e6b0e10d808823182cb0ecd39d4f9b960c5559
(cd "$LNBITS_CORE_PATH" && uv sync --frozen --python 3.12 && npm ci && npx playwright install chromium)
export PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
npm ci --ignore-scripts
make check
make build
make package
make test-integration
```

`make check` runs format checks, Clippy on native and WASM, and locked Rust tests. `make package` rebuilds the UI and component, validates the runtime-only ZIP using registry tooling and writes `dist/SHA256SUMS`. `make test-integration` packages once, installs that exact ZIP through LNbits on disposable SQLite and FakeWallet, then runs the API suite and Playwright together. Use `FOSSAATM_PORT` to select an available loopback port. The next port is reserved for the proxy. The test substitutes local registry bytes and exchange rates. No production service or real payment is needed.


| Coverage | Verification |
| --- | --- |
| Hardware envelope, padding, canonicalization, rounding, authorization, serialization, duplicate and ambiguous payments | Rust tests in `src/tests.rs` using vectors produced by LNbits AESCipher |
| Installation, permissions, activation, schema, deactivation and reactivation | `dev/host.py` with real manager and `dev/proxy.py` running the nginx rule |
| Two users, disabled swaps, fiat and fees, grant rejection, concurrent claims, deletion replay, address and LNURL-pay, private host rejection, pending reconciliation | `dev/integration.py` with real FakeWallet invoices, mocked LNURL transport and two simulated wallet response interruptions |
| Paired light/dark desktop and mobile captures, create, edit, delete, CSV downloads, manual withdrawal, QR decoding, receipt and print preview, console and CSP | `dev/test.mjs` with Chromium |

The optional `FOSSA_SOURCE` checkout enables paired screenshots in `dist`. Matching synthetic records are seeded on the Python side. Captures conceal bearer codes. The LNbits wrapper owns outer page height and modal bounds. The legacy print template is presented as a responsive receipt. The extension sends a self-contained HTML receipt to the host for confirmation. Titles and table cells are plain text. The claim URL appears only in the embedded PNG. Playwright decodes the printed PNG and verifies it against the receipt QR. Save SVG opens an image for right-click or long-press. Physical ATMs, NFC tags, thermal printers and live Lightning funds have not been tested.

## Releases

Update matching package, config and lockfile versions and `RELEASE.md`. Review screenshots and the generated component, commit, and wait for CI on `main` to pass. Tag the exact passing commit as `v0.1.1` for this patch. Push the tag once. Actions runs the complete test suite and hands the verified ZIP and checksum directly to the release job. Compare the public downloads with that run's `verified` artifact. Publish any correction under a new patch version.
