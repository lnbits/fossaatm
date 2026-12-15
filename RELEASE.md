## FOSSA ATM v0.1.1

A Rust WASM migration of [FOSSA](https://github.com/lnbits/fossa_extension/tree/f5e6b0e10d808823182cb0ecd39d4f9b960c5559) with encrypted hardware vouchers, fiat conversion, one-time Lightning claims, receipt printing and private CSV exports.

This patch uses the HTML print bridge for receipts and standalone QR labels. Receipts retain the device title, reference, amount and claim status. The embedded PNG contains a bearer claim. Keep the printed copy private.

**Requires LNbits dev [a77b1dcedbff4c97b641d0af1b3d13457e35d28a](https://github.com/lnbits/lnbits/commit/a77b1dcedbff4c97b641d0af1b3d13457e35d28a).** The published v1.7.1 lacks essential transaction and payment APIs.

Install `fossaatm-0.1.1.zip` after verifying `SHA256SUMS`. Review [the firmware redirect, pairing and recovery instructions](https://github.com/lnbits/fossaatm/blob/v0.1.1/README.md). Fresh installations start empty. On-chain and Liquid swaps remain disabled upstream.

Tested with encrypted synthetic vouchers, a loopback proxy and FakeWallet. No physical device or live payment verification.
