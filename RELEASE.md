## FOSSA ATM v0.1.2

A Rust WASM migration of [FOSSA](https://github.com/lnbits/fossa_extension/tree/f5e6b0e10d808823182cb0ecd39d4f9b960c5559) with encrypted hardware vouchers, fiat conversion, one-time Lightning claims, receipt printing and private CSV exports.

Printing uses the HTML print bridge for receipts and standalone QR labels. Receipts retain the device title, reference, amount and claim status. The embedded PNG contains a bearer claim. Keep the printed copy private.

This patch raises the minimum LNbits version to **1.8.0-rc1** for transactional payouts, payment status checks and HTML receipt printing. Tested against core [b8e160f74](https://github.com/lnbits/lnbits/commit/b8e160f74de0118bc2e0e25f7b905000c059d0a8).

Install `fossaatm-0.1.2.zip` after verifying `SHA256SUMS`. Review [the firmware redirect, pairing and recovery instructions](https://github.com/lnbits/fossaatm/blob/v0.1.2/README.md). Fresh installations start empty. On-chain and Liquid swaps remain disabled upstream.

Tested with encrypted synthetic vouchers, a loopback proxy and FakeWallet. No physical device or live payment verification.
