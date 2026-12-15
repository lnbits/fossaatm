## FOSSA ATM v0.1.0

A Rust WASM migration of [FOSSA](https://github.com/lnbits/fossa_extension/tree/f5e6b0e10d808823182cb0ecd39d4f9b960c5559) with encrypted hardware vouchers, fiat conversion, one-time Lightning claims, receipt printing and private CSV exports.

**Requires LNbits dev [e3a66e8035a8708cae1614312dadfe57cd26d21e](https://github.com/lnbits/lnbits/commit/e3a66e8035a8708cae1614312dadfe57cd26d21e).** The published v1.7.1 lacks essential transaction and payment APIs.

Install `fossaatm-0.1.0.zip` after verifying `SHA256SUMS`. Review [the firmware redirect, pairing and recovery instructions](https://github.com/lnbits/fossaatm/blob/v0.1.0/README.md). Fresh installations start empty. On-chain and Liquid swaps remain disabled upstream.

Tested with encrypted synthetic vouchers, a loopback proxy and FakeWallet. No physical device or live payment verification.
