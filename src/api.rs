use crate::{
    Result,
    host::*,
    lnbits::extension::{
        host as wit, utils_currencies as currencies, utils_lightning as lightning,
    },
    model::*,
    protocol,
};
use base64::{Engine, engine::general_purpose::URL_SAFE};
use serde_json::{Value, json};
pub fn options(_: Value) -> Result {
    Ok(json!({"wallets":wallets(),"currencies":currencies::list_currencies().currencies}))
}
pub fn devices(_: Value) -> Result {
    Ok(json!(
        list::<Device>("devices", json!({}))?
            .iter()
            .map(Device::view)
            .collect::<Vec<_>>()
    ))
}
pub fn read_device(v: Value) -> Result {
    Ok(device(&v)?.view())
}
pub fn create_device(v: Value) -> Result {
    save(v, None)
}
pub fn update_device(v: Value) -> Result {
    let old = device(&v)?;
    save(v, Some(old))
}
pub fn delete_device(v: Value) -> Result {
    let d = device(&v)?;
    remove("devices", &d.id)?;
    Ok(Value::Null)
}
pub fn provision(v: Value) -> Result {
    let d = device(&v)?;
    if !wallets().iter().any(|w| w["value"] == d.wallet) {
        return Err("Device wallet unavailable.");
    }
    Ok(
        json!({"device":format!("{}/api/v1/ext/fossaatm/lnurl/{},{},{}",d.base_url,d.id,d.key,d.currency)}),
    )
}
pub fn payments(_: Value) -> Result {
    let mut rows = list::<Claim>("claims", json!({}))?;
    rows.sort_by_key(|row| std::cmp::Reverse(row.timestamp));
    Ok(json!(
        rows.iter()
            .filter(|row| row.state != State::Deleted)
            .map(Claim::owner_view)
            .collect::<Vec<_>>()
    ))
}
pub fn delete_payment(v: Value) -> Result {
    let mut row: Claim = get("claims", key(&v, "payment_id")?)?;
    if matches!(row.state, State::Reserved | State::Pending) {
        return Err("Reconcile this claim before deleting it.");
    }
    // Keep an irreversible tombstone so presenting the same ciphertext cannot recreate a claim.
    row.state = State::Deleted;
    row.payload.clear();
    row.k1.clear();
    set("claims", &row)?;
    Ok(Value::Null)
}
pub fn payment_link(v: Value) -> Result {
    let row: Claim = get("claims", key(&v, "payment_id")?)?;
    if row.state == State::Deleted {
        return Err("Record not found.");
    }
    Ok(
        json!({"url":format!("{}/api/v1/ext/fossaatm/lnurl/{}?p={}",row.base_url,row.fossa_id,row.payload)}),
    )
}
pub fn unavailable(_: Value) -> Result {
    Err(GONE)
}
pub fn claim(v: Value) -> Result {
    Ok(quote(&v)?.view())
}
pub fn withdraw_info(v: Value) -> Result {
    let c = quote(&v)?;
    if c.state != State::Ready {
        return Err("Payment unavailable or already claimed.");
    }
    Ok(
        json!({"tag":"withdrawRequest","callback":format!("{}/api/v1/ext/fossaatm/lnurl/cb/{}",c.base_url,c.id),
        "k1":c.k1,"minWithdrawable":c.amount*1000,"maxWithdrawable":c.amount*1000,
        "defaultDescription":format!("{} ATM Fee: {}%",c.title,c.profit)}),
    )
}
pub fn direct(v: Value) -> Result {
    let c = quote(&v)?;
    c.authorize(&c.k1)?;
    let input = v["withdraw_request"]
        .as_str()
        .map(str::trim)
        .filter(|s| !s.is_empty() && s.len() <= 8192)
        .ok_or("Missing destination.")?;
    let pr = if input.to_ascii_lowercase().starts_with("lnurl1") || input.contains('@') {
        // Resolution goes through LNbits' LNURL callback checks. Fetch only.
        let response = wit::pay_lnurl(&wit::PayLnurlRequest {
            wallet_id: c.wallet.clone(),
            lnurl: input.into(),
            amount: c.amount as f64,
            currency: "sat".into(),
            comment: None,
            description: String::new(),
            max_sat: Some(c.amount),
            extra: vec![],
            fetch_only: true,
        });
        response
            .payment_request
            .filter(|_| response.ok)
            .ok_or("No invoice. Check the destination and wallet grant.")?
    } else {
        input.to_owned()
    };
    payout(&c, &c.k1, &pr)?;
    Ok(json!({"success":true,"message":"Payment successful"}))
}
pub fn withdraw_callback(v: Value) -> Result {
    let c: Claim = get("claims", key(&v, "payment_id")?)?;
    let _: Device = get("devices", &c.fossa_id)?;
    payout(
        &c,
        key(&v, "k1")?,
        v["pr"].as_str().ok_or("Missing invoice.")?,
    )
}
fn save(v: Value, old: Option<Device>) -> Result {
    let mut d: Device = serde_json::from_value(v).map_err(|_| "Invalid device settings.")?;
    d.validate(&wallets(), &currencies::list_currencies().currencies)?;
    if let Some(prev) = old {
        d.id = prev.id;
        d.key = prev.key;
    } else {
        let material = secret().secret;
        let bytes = (0..24)
            .step_by(2)
            .map(|pos| {
                material
                    .get(pos..pos + 2)
                    .and_then(|hex| u8::from_str_radix(hex, 16).ok())
                    .ok_or("Device key unavailable.")
            })
            .collect::<Result<Vec<_>>>()?;
        d.key = URL_SAFE.encode(bytes);
        d.id = secret()
            .secret
            .get(..20)
            .ok_or("Device id unavailable.")?
            .into();
        if exists_in("devices", &d.id, None) {
            return Err("Generate a fresh device id.");
        }
    }
    ensure_job()?;
    set("devices", &d)?;
    Ok(d.view())
}
fn device(v: &Value) -> Result<Device> {
    get("devices", key(v, "fossa_id")?)
}
fn quote(v: &Value) -> Result<Claim> {
    let d = device(v)?;
    let voucher = protocol::decode(&d.id, &d.key, key(v, "p")?)?;
    if exists_in("claims", &voucher.id, None) {
        let c: Claim = get("claims", &voucher.id)?;
        if c.state == State::Deleted || c.fossa_id != d.id || c.payload != voucher.encoded {
            return Err("Payment unavailable.");
        }
        return Ok(c);
    }
    // A single conversion fixes both the gross receipt and the net payout.
    let (sats, base) = if d.currency == "sat" {
        (voucher.units.div_ceil(100), voucher.units / 100)
    } else {
        let gross = currencies::fiat_to_sats(&currencies::Conversion {
            currency: d.currency.clone(),
            amount: voucher.units as f64 / 10000.,
        })
        .amount_sat;
        (gross, gross)
    };
    let amount = d.net(base)?;
    let c = Claim {
        id: voucher.id,
        fossa_id: d.id,
        wallet: d.wallet,
        base_url: d.base_url,
        title: d.title,
        profit: d.profit,
        payload: voucher.encoded,
        k1: secret().secret,
        sats,
        amount,
        timestamp: now(),
        state: State::Ready,
        payout_hash: String::new(),
        checking_id: String::new(),
    };
    transaction(|tx| {
        if exists_in("claims", &c.id, Some(tx)) {
            return Err("Please reload your claim.");
        }
        set_in("claims", &c, Some(tx))
    })?;
    Ok(c)
}
fn payout(requested: &Claim, challenge: &str, pr: &str) -> Result {
    let id = requested.id.as_str();
    requested.authorize(challenge)?;
    let hash = decode(pr, requested.amount * 1000)?;
    let mut claim = transaction(|tx| {
        let mut current: Claim = get_in("claims", id, Some(tx))?;
        current.reserve(challenge, &hash, requested.amount * 1000)?;
        bind(&hash, id, tx)?;
        set_in("claims", &current, Some(tx))?;
        Ok(current)
    })?;
    let response = wit::pay_invoice(&wit::PayInvoiceRequest {
        wallet_id: claim.wallet.clone(),
        payment_request: pr.into(),
        max_sat: Some(claim.amount),
        description: "FOSSA ATM withdrawal".into(),
        extra: vec![("claim".into(), id.into())],
    });
    if !response.ok {
        // Only grant failures known to precede wallet dispatch can release the reservation.
        if grant_denied(&response) {
            claim.state = State::Ready;
            set("claims", &claim)?;
            return Err("Wallet grant required. Contact the operator, then use a new invoice.");
        }
        return Err("Unconfirmed payout. Do not retry.");
    }
    claim.confirm(Payout {
        hash: response.payment_hash.as_deref().unwrap_or_default(),
        checking: response.checking_id.as_deref().unwrap_or_default(),
        amount: response.amount_msat,
        status: response.status.as_deref().unwrap_or_default(),
        success: response.success,
        pending: response.pending,
    })?;
    set("claims", &claim)?;
    match claim.state {
        State::Paid => Ok(json!({"status":"OK"})),
        State::Ready => Err("Payment failed. Use a new invoice."),
        _ => Err("Payout pending. Do not retry."),
    }
}

pub fn reconcile(_: Value) -> Result {
    let mut count = 0;
    let mut queue = list::<Claim>("claims", json!({"state":"pending"}))?;
    if queue.len() > 10 {
        let start = ((now() / 60) * 10) as usize % queue.len();
        queue.rotate_left(start);
    }
    for mut claim in queue.into_iter().take(10) {
        if claim.checking_id.is_empty() || claim.state != State::Pending {
            continue;
        }
        let r = wit::refresh_payment(&wit::RefreshPaymentRequest {
            wallet_id: claim.wallet.clone(),
            checking_id: claim.checking_id.clone(),
        });
        claim.confirm(Payout {
            hash: &r.payment_hash,
            checking: &r.checking_id,
            amount: r.amount_msat,
            status: &r.status,
            success: r.success,
            pending: r.pending,
        })?;
        if claim.state != State::Pending {
            set("claims", &claim)?;
            count += 1;
        }
    }
    Ok(json!({"confirmed":count}))
}

fn bind(hash: &str, claim: &str, tx: &str) -> Result<()> {
    if exists_in("invoices", hash, Some(tx)) {
        return Err("Invoice already used.");
    }
    set_in("invoices", &json!({"id":hash,"claim":claim}), Some(tx))
}
fn decode(pr: &str, amount: u64) -> Result<String> {
    if pr.is_empty() || pr.len() > 8192 {
        return Err("Invalid invoice.");
    }
    let request = lightning::Bolt11Request { bolt11: pr.into() };
    if !lightning::validate_invoice(&request).valid {
        return Err("Invalid invoice.");
    }
    let invoice = lightning::decode_invoice(&request);
    if invoice.amount_msat != Some(amount) || invoice.expires_at.is_none_or(|t| t <= now()) {
        return Err("Invoice amount or expiry is invalid.");
    }
    invoice
        .payment_hash
        .filter(|s| is_hash(s))
        .ok_or("Invalid payment hash.")
}
fn key<'a>(v: &'a Value, name: &str) -> Result<&'a str> {
    v[name]
        .as_str()
        .filter(|s| !s.is_empty() && s.len() <= 256)
        .ok_or("Required parameter missing.")
}
fn secret() -> lightning::RandomSecretAndHashResponse {
    lightning::random_secret_and_hash(lightning::RandomSecretAndHashRequest { length: 32 })
}

fn grant_denied(p: &wit::PayResponse) -> bool {
    !p.ok
        && !p.pending
        && !p.success
        && p.payment_hash.is_none()
        && p.checking_id.is_none()
        && p.payment_request.is_none()
        && p.status.is_none()
        && p.amount_msat == 0
        && p.fee_msat == 0
        && matches!(
            p.error.as_deref(),
            Some(
                "missing background payment grant"
                    | "missing wallet background grant"
                    | "background grant disabled"
                    | "payment exceeds max amount"
                    | "Background payment destination not allowed."
                    | "Background payments to the same wallet are not allowed."
                    | "Could not validate background payment destination."
                    | "external destination not allowed"
                    | "destination wallet is not owned by user"
                    | "wallet cannot send payments"
                    | "extension disabled for user"
                    | "extension access revoked"
            )
        )
}

#[test]
fn destination_denials_require_no_evidence_of_dispatch() {
    for reason in [
        "Background payment destination not allowed.",
        "Background payments to the same wallet are not allowed.",
        "Could not validate background payment destination.",
    ] {
        let mut p = wit::PayResponse {
            ok: false,
            error: Some(reason.into()),
            checking_id: None,
            payment_hash: None,
            status: None,
            amount_msat: 0,
            fee_msat: 0,
            pending: false,
            success: false,
            payment_request: None,
        };
        assert!(grant_denied(&p));
        p.pending = true;
        assert!(!grant_denied(&p));
        p.pending = false;
        p.payment_hash = Some("ab".repeat(32));
        assert!(!grant_denied(&p));
        p.payment_hash = None;
        p.error = Some(format!("Payment failed: {reason}"));
        assert!(!grant_denied(&p));
        p.error = Some("timeout".into());
        assert!(!grant_denied(&p));
    }
}
