mod api;
mod host;
mod model;
mod protocol;

use serde_json::{Value, json};
wit_bindgen::generate!({ path: "wasm/fossaatm.wit", world: "fossaatm", generate_all });
struct Extension;
type Result<T = Value> = std::result::Result<T, &'static str>;

fn run(input: String, name: &str, handler: fn(Value) -> Result) -> String {
    let output = serde_json::from_str(&input)
        .map_err(|_| "Invalid JSON.")
        .and_then(handler);
    if matches!(name, "reconcile") {
        return match output {
            Ok(data) => json!({"ok":true,"data":data}),
            Err(error) => json!({"ok":false,"error":error}),
        }
        .to_string();
    }
    let (status, body) = match output {
        Ok(data) => (200, data),
        Err(reason) if name == "unavailable" => (410, json!({"detail":reason})),
        Err(reason) if matches!(name, "withdraw_info" | "withdraw_callback") => {
            (200, json!({"status":"ERROR","reason":reason}))
        }
        Err(reason) => (
            if reason == "Record not found." {
                404
            } else {
                400
            },
            json!({"detail":reason}),
        ),
    };
    json!({"status":status,"body":body,"headers":{"cache-control":"private, no-store"}}).to_string()
}

macro_rules! routes{
    ($($name:ident),*)=>{impl Guest for Extension{
        $(fn $name(input:String)->String{ run(input,stringify!($name),api::$name) })*
    }};
}
routes!(
    options,
    devices,
    create_device,
    read_device,
    update_device,
    delete_device,
    provision,
    payments,
    delete_payment,
    payment_link,
    withdraw_info,
    withdraw_callback,
    claim,
    direct,
    unavailable,
    reconcile
);
export!(Extension);
#[cfg(test)]
mod tests;
