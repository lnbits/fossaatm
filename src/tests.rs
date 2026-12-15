use crate::{model::*, protocol::decode, run};
use serde_json::{Value, json};
const SAMPLE: &str = "U2FsdGVkX18AAQIDBAUGB81JinIgvqKjuXrXTBtGAEc=";
const KEY: &str = "test-key-sample!";
fn device() -> Device {
    serde_json::from_value(json!({"title":"Kiosk","wallet":"w","profit":1.25,"base_url":"https://kiosk.test","currency":"USD"})).unwrap()
}
fn ready() -> Claim {
    serde_json::from_value(json!({"id":"ref","fossa_id":"device","wallet":"w","title":"Kiosk","base_url":"https://kiosk.test","timestamp":10,"sats":17,"amount":16,"profit":1.25,"state":"ready","payload":SAMPLE,"k1":"c".repeat(64),"payout_hash":"","checking_id":""})).unwrap()
}
fn pending() -> Claim {
    let mut c = ready();
    c.reserve(&"c".repeat(64), &"d".repeat(64), 16000).unwrap();
    c
}
#[test]
fn firmware_plaintext_and_encoding_alias() {
    // Synthetic core AESCipher vectors. Salt is 00 through 07, pin 4242.
    let a = decode("device", KEY, SAMPLE).unwrap();
    let b = decode("device", KEY, SAMPLE.trim_end_matches('=')).unwrap();
    assert_eq!(a.units, 123400);
    assert_eq!(a.encoded, b.encoded);
    assert_eq!(a.id, b.id);
    assert_ne!(a.id, decode("other", KEY, SAMPLE).unwrap().id);
    assert_eq!(
        decode(
            "device",
            KEY,
            "U2FsdGVkX18AAQIDBAUGB7EYkn6bfCvQRwC1tmPvL7A="
        )
        .unwrap()
        .units,
        10000
    );
}
#[test]
fn malformed_ciphertext_or_amount_is_denied() {
    assert!(decode("device", "another-test-key", SAMPLE).is_err());
    for sample in [
        "",
        "U2FsdGVkX18AAQIDBAUGByhunHgw594oFLDxW4AfjIE=",
        "U2FsdGVkX18AAQIDBAUGB9utFf2JT3L-bwdw02-QGa0=",
        "U2FsdGVkX18AAQIDBAUGBwZjUCy3FmUlHfMkmD0fUOc=",
        "U2FsdGVkX18AAQIDBAUGB0v-WPZyI8TuQMSoVUfje8k=",
        "U2FsdGVkX18AAQIDBAUGB3WODaOYkndsoKxhJnRe7OLRLbwsJegldNnCWUny7IeE",
    ] {
        assert!(decode("device", KEY, sample).is_err());
    }
}
#[test]
fn validate_device_and_fee() {
    let mut d = device();
    let w = [json!({"value":"w"})];
    let c = ["USD".to_owned()];
    assert!(d.validate(&w, &c).is_ok());
    assert!(d.validate(&[], &c).is_err());
    assert!(d.validate(&w, &[]).is_err());
    assert_eq!(d.net(1000), Ok(987));
    assert_eq!(d.net(80), Ok(79));
    assert!(d.net(1).is_err());
    assert!(d.net(u64::MAX).is_err());
    d.boltz = true;
    assert_eq!(d.validate(&w, &c), Err(GONE));
    d.boltz = false;
    for bad in [90.01, -1., 1.001] {
        d.profit = bad;
        assert!(d.validate(&w, &c).is_err())
    }
    d.profit = 90.;
    d.base_url = format!("https://{}.test", "x".repeat(42));
    assert!(d.validate(&w, &c).is_ok());
    d.base_url.push('s');
    assert!(d.validate(&w, &c).is_err());
    for origin in [
        "https://api.demo.test",
        "https://x#y",
        "http://x",
        "https://user@example.com",
        "https://x/path",
    ] {
        d.base_url = origin.into();
        assert!(d.validate(&w, &c).is_err())
    }
}
#[test]
fn projections_hide_secrets_and_serialization_preserves_reservation() {
    assert!(device().view().get("key").is_none());
    let c = pending();
    for v in [c.view(), c.owner_view()] {
        for field in ["k1", "payload", "wallet", "checking_id", "payout_hash"] {
            assert!(v.get(field).is_none());
        }
    }
    let restored: Claim = serde_json::from_value(json!(c)).unwrap();
    assert_eq!(restored.state, State::Reserved);
    assert!(restored.authorize(&c.k1).is_err());
}
#[test]
fn exact_amount_and_single_use() {
    let mut c = ready();
    let hash = "d".repeat(64);
    let k = c.k1.clone();
    assert!(c.reserve("bad", &hash, 16000).is_err());
    assert!(c.reserve(&k, &hash, 15999).is_err());
    assert!(c.reserve(&k, &hash, 16001).is_err());
    c.reserve(&k, &hash, 16000).unwrap();
    assert!(c.reserve(&k, &hash, 16000).is_err());
}
#[test]
fn pending_ambiguous_and_final_results() {
    let mut b = pending();
    let hash = "d".repeat(64);
    let response = |checking, status, amount| Payout {
        hash: &hash,
        checking,
        status,
        amount,
        success: status == "success",
        pending: status == "pending",
    };
    assert!(b.confirm(response("", "success", 16000)).is_err());
    assert!(b.confirm(response("ref", "success", 15000)).is_err());
    assert!(b.confirm(response("ref", "unknown", 16000)).is_err());
    assert_eq!(b.state, State::Reserved);
    b.confirm(response("ref", "pending", 16000)).unwrap();
    assert!(b.confirm(response("other", "failed", 16000)).is_err());
    assert_eq!(b.state, State::Pending);
    b.confirm(response("ref", "success", 16000)).unwrap();
    assert_eq!(b.state, State::Paid);
    assert!(b.confirm(response("ref", "failed", 16000)).is_err());
    assert!(b.authorize(&"c".repeat(64)).is_err());
}
#[test]
fn confirmed_failed_payment_can_use_fresh_invoice() {
    let mut b = pending();
    b.confirm(Payout {
        hash: &"d".repeat(64),
        checking: "ref",
        amount: 16000,
        status: "failed",
        success: false,
        pending: false,
    })
    .unwrap();
    b.reserve(&"c".repeat(64), &"e".repeat(64), 16000).unwrap();
    assert!(b.checking_id.is_empty());
}
#[test]
fn lnurl_and_http_errors_are_distinct() {
    for (name, status) in [("withdraw_info", 200), ("read_device", 400)] {
        let v: Value = serde_json::from_str(&run("bad".into(), name, |_| Ok(Value::Null))).unwrap();
        assert_eq!(v["status"], status);
        assert_eq!(v["headers"]["cache-control"], "private, no-store");
        if status == 200 {
            assert_eq!(v["body"]["status"], "ERROR")
        }
    }
}
