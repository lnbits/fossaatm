use crate::Result;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
#[derive(Serialize, Deserialize, Debug)]
pub struct Device {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub key: String,
    pub wallet: String,
    pub title: String,
    pub base_url: String,
    pub currency: String,
    #[serde(default)]
    pub profit: f64,
    #[serde(default)]
    pub boltz: bool,
}
pub const GONE: &str =
    "On-chain and Liquid payouts are unavailable until a replacement provider is added.";
impl Device {
    pub fn validate(&self, wallets: &[Value], currencies: &[String]) -> Result<()> {
        if self.boltz {
            return Err(GONE);
        }
        if !wallets.iter().any(|w| w["value"] == self.wallet) {
            return Err("Select an owned Lightning wallet.");
        }
        if self.title.trim().is_empty()
            || self.title.len() > 100
            || self.title.chars().any(char::is_control)
        {
            return Err("Choose a title of 1 to 100 bytes.");
        }
        if !origin(&self.base_url) || self.base_url.contains("api") {
            return Err("Use an HTTPS origin without the substring api.");
        }
        // The FOSSA display uses QR version 11-L in byte mode (321 bytes).
        let firmware_url = self.base_url.len() + "/api/v1/ext/fossaatm/lnurl/".len() + 20 + 3 + 44;
        let qr_size =
            self.base_url.len() + "/atm?lightning=".len() + 12 + (firmware_url * 8).div_ceil(5);
        if qr_size > 321 {
            return Err("Use a shorter origin so the ATM can display the QR code.");
        }
        if self.currency != "sat" && !currencies.contains(&self.currency) {
            return Err("Unsupported currency.");
        }
        if !(0.0..=90.0).contains(&self.profit)
            || ((self.profit * 100.0).round() - self.profit * 100.0).abs() > 1e-8
        {
            return Err("Choose a fee from 0 to 90 with at most two decimals.");
        }
        Ok(())
    }
    pub fn view(&self) -> Value {
        json!({"id":self.id,"wallet":self.wallet,"title":self.title,"base_url":self.base_url,"currency":self.currency,"profit":self.profit,"boltz":false})
    }
    pub fn net(&self, sats: u64) -> Result<u64> {
        let bps = (self.profit * 100.).round() as u64;
        sats.checked_mul(10000 - bps)
            .map(|v| v / 10000)
            .filter(|v| *v > 0 && *v <= 2_100_000_000_000_000)
            .ok_or("Payout out of range.")
    }
}
#[derive(Serialize, Deserialize, Debug, PartialEq, Eq, Clone, Copy)]
#[serde(rename_all = "snake_case")]
pub enum State {
    Ready,
    Reserved,
    Pending,
    Paid,
    Deleted,
}
#[derive(Serialize, Deserialize, Debug)]
pub struct Claim {
    pub id: String,
    pub fossa_id: String,
    pub wallet: String,
    pub title: String,
    pub base_url: String,
    pub payload: String,
    pub k1: String,
    pub timestamp: u64,
    pub sats: u64,
    pub amount: u64,
    pub profit: f64,
    pub state: State,
    pub payout_hash: String,
    pub checking_id: String,
}
impl Claim {
    pub fn owner_view(&self) -> Value {
        json!({"id":self.id,"fossa_id":self.fossa_id,"sats":self.sats,"amount":self.amount,"timestamp":self.timestamp,"state":self.state})
    }
    pub fn view(&self) -> Value {
        json!({"id":self.id,"title":self.title,"fossa_id":self.fossa_id,"sats":self.sats,"amount":self.amount,"profit":self.profit,"state":self.state})
    }
    pub fn authorize(&self, key: &str) -> Result<()> {
        if self.state != State::Ready || !is_hash(key) || key != self.k1 {
            return Err("Invalid or spent withdrawal.");
        }
        Ok(())
    }
    pub fn reserve(&mut self, key: &str, hash: &str, amount: u64) -> Result<()> {
        self.authorize(key)?;
        if amount != self.amount * 1000 || !is_hash(hash) {
            return Err("Use a fresh invoice for the exact amount.");
        }
        self.state = State::Reserved;
        self.payout_hash = hash.into();
        self.checking_id.clear();
        Ok(())
    }
    // Only an outgoing response can establish a trusted checking ID. A later
    // refresh by hash alone could refer to an incoming invoice on this wallet.
    pub fn confirm(&mut self, receipt: Payout<'_>) -> Result<()> {
        if !matches!(self.state, State::Reserved | State::Pending)
            || self.payout_hash != receipt.hash
            || receipt.amount != self.amount * 1000
            || receipt.checking.is_empty()
            || (self.state == State::Pending && self.checking_id != receipt.checking)
        {
            return Err("Unconfirmed payout. Do not retry.");
        }
        self.state = match (receipt.status, receipt.success, receipt.pending) {
            ("success", true, false) => State::Paid,
            ("pending", false, true) => State::Pending,
            ("failed", false, false) => State::Ready,
            _ => return Err("Unconfirmed payout. Do not retry."),
        };
        self.checking_id = receipt.checking.into();
        Ok(())
    }
}

pub struct Payout<'a> {
    pub hash: &'a str,
    pub checking: &'a str,
    pub amount: u64,
    pub status: &'a str,
    pub success: bool,
    pub pending: bool,
}

pub fn is_hash(s: &str) -> bool {
    s.len() == 64 && s.bytes().all(|b| b.is_ascii_hexdigit())
}

fn origin(value: &str) -> bool {
    let https = value.starts_with("https://");
    let Some(host) = value
        .strip_prefix("https://")
        .or_else(|| value.strip_prefix("http://"))
    else {
        return false;
    };
    let (host, port) = host
        .rsplit_once(':')
        .map_or((host, None), |(h, p)| (h, Some(p)));
    if port.is_some_and(|p| p.parse::<u16>().unwrap_or(0) == 0) || host.len() > 253 {
        return false;
    }
    let local = matches!(host, "127.0.0.1" | "localhost" | "[::1]") || host.ends_with(".onion");
    (https || local)
        && (host == "[::1]"
            || host.split('.').all(|part| {
                !part.is_empty()
                    && part.len() <= 63
                    && !part.starts_with('-')
                    && !part.ends_with('-')
                    && part.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
            }))
}
