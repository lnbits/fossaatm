use crate::Result;
use aes::{
    Aes256,
    cipher::{Block, BlockDecrypt, KeyInit},
};
use base64::{
    Engine,
    engine::general_purpose::{URL_SAFE, URL_SAFE_NO_PAD},
};
use md5::{Digest, Md5};
use sha2::Sha256;

pub const INVALID: &str = "Invalid ATM voucher.";
pub struct Voucher {
    pub id: String,
    pub encoded: String,
    // Hundredths of the firmware total, itself in cents or sats.
    pub units: u64,
}

pub fn decode(id: &str, key: &str, payload: &str) -> Result<Voucher> {
    if !matches!(payload.len(), 43 | 44) || key.len() != 16 {
        return Err(INVALID);
    }
    let data = URL_SAFE
        .decode(payload)
        .or_else(|_| URL_SAFE_NO_PAD.decode(payload))
        .map_err(|_| INVALID)?;
    if data.len() != 32 || &data[..8] != b"Salted__" {
        return Err(INVALID);
    }
    // Firmware uses the CryptoJS/OpenSSL salted format with an 8-byte salt.
    // Accept exactly one AES block. Never expose a separate padding error.
    let mut derived = [0u8; 48];
    for start in [0, 16, 32] {
        let mut digest = Md5::new();
        if start > 0 {
            digest.update(&derived[start - 16..start]);
        }
        digest.update(key.as_bytes());
        digest.update(&data[8..16]);
        derived[start..start + 16].copy_from_slice(&digest.finalize());
    }
    let cipher = Aes256::new_from_slice(&derived[..32]).map_err(|_| INVALID)?;
    let mut block = Block::<Aes256>::default();
    block.copy_from_slice(&data[16..]);
    cipher.decrypt_block(&mut block);
    for (b, iv) in block.iter_mut().zip(&derived[32..]) {
        *b ^= iv;
    }
    let pad = block[15] as usize;
    if !(1..16).contains(&pad) || !block[16 - pad..].iter().all(|&b| b as usize == pad) {
        return Err(INVALID);
    }
    let msg = std::str::from_utf8(&block[..16 - pad]).map_err(|_| INVALID)?;
    let (pin, value) = msg.split_once(':').ok_or(INVALID)?;
    if pin.len() != 4 || pin.starts_with('0') || !pin.bytes().all(|b| b.is_ascii_digit()) {
        return Err(INVALID);
    }
    let (whole, decimal) = value.split_once('.').unwrap_or((value, "00"));
    if whole.is_empty()
        || decimal.len() != 2
        || !whole
            .bytes()
            .chain(decimal.bytes())
            .all(|b| b.is_ascii_digit())
    {
        return Err(INVALID);
    }
    let units = format!("{whole}{decimal}")
        .parse::<u64>()
        .map_err(|_| INVALID)?;
    if units == 0 {
        return Err(INVALID);
    }
    let mut digest = Sha256::new();
    digest.update(id);
    digest.update(&data);
    Ok(Voucher {
        id: format!("{:x}", digest.finalize()),
        encoded: URL_SAFE.encode(data),
        units,
    })
}
