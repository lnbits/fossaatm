"""Exercise real FakeWallet invoices and the upstream FOSSA envelope on loopback."""

import asyncio
import json
import secrets
from ipaddress import ip_address
from unittest.mock import AsyncMock, patch

import httpx
import lnurl
from lnbits.core.services import lnurl as resolver
from lnbits.core.services import payments
from lnbits.core.services.scheduler import scheduler
from lnbits.core.wasm_ext.wasm.scheduler import dispatch_wasm_schedule
from lnbits.utils.crypto import AESCipher

EXT = "/api/v1/ext/fossaatm"


async def exercise(owner, base, original):
    auth = (await owner.get("/api/v1/auth")).raise_for_status().json()
    account = auth["wallets"][0]
    wallet = account["id"]
    password = secrets.token_hex(18)
    credentials = {"username": "guest", "password": password}
    (
        await owner.post(
            "/users/api/v1/user", json=dict(credentials, password_repeat=password)
        )
    ).raise_for_status()
    async with httpx.AsyncClient(
        base_url=base, timeout=60, trust_env=False
    ) as guest, httpx.AsyncClient(base_url=base, timeout=60, trust_env=False) as public:
        token = (
            (await guest.post("/api/v1/auth", json=credentials))
            .raise_for_status()
            .json()["access_token"]
        )
        guest.headers["Authorization"] = "Bearer " + token
        (await guest.put("/api/v1/extension/fossaatm/enable")).raise_for_status()
        player = (
            (await guest.get("/api/v1/auth")).raise_for_status().json()["wallets"][0]
        )
        (
            await owner.put(
                "/users/api/v1/balance", json={"id": wallet, "amount": 500000}
            )
        ).raise_for_status()
        devices = EXT + "/fossa"
        params = dict(
            title="Coffee kiosk",
            currency="USD",
            profit=1.25,
            boltz=False,
            wallet=wallet,
            base_url=base,
        )
        assert (await public.get(devices)).status_code in (401, 403)
        assert (await guest.post(devices, json=params)).status_code == 400
        assert (
            await owner.post(devices, json=dict(params, boltz=True))
        ).status_code == 400
        assert (await public.get(EXT + "/boltz/voucher/BTC/address")).status_code == 410
        device = (await owner.post(devices, json=params)).raise_for_status().json()
        assert "key" not in device
        did = device["id"]
        path = devices + "/" + did
        assert (await guest.get(devices)).raise_for_status().json() == []
        assert (await guest.get(path)).status_code == 404
        assert (await guest.post(path + "/provision", json={})).status_code == 404
        assert (await guest.delete(path)).status_code == 404
        assert (
            await owner.put(path, json=dict(params, wallet=player["id"]))
        ).status_code == 400
        (await owner.put(path, json=params)).raise_for_status()
        config = (
            (await owner.post(path + "/provision", json={}))
            .raise_for_status()
            .json()["device"]
        )
        url, secret, currency = config.split(",")
        assert (
            currency == "USD"
            and url == base + EXT + "/lnurl/" + did
            and len(secret) == 16
        )
        assert secret not in (await owner.get(devices)).text
        print(
            "PASS device CRUD, key isolation, disabled swaps and wallet ownership",
            flush=True,
        )

        def encrypt(key=secret, value="1234.00"):
            return AESCipher(key).encrypt(("4242:" + value).encode(), urlsafe=True)

        def target(p):
            lightning = str(lnurl.url_encode(url + "?p=" + p)).upper()
            return url[: url.index("api")] + "atm?lightning=" + lightning

        async def quote(p):
            response = await public.post(EXT + "/claim/" + did, json={"p": p})
            assert response.status_code == 200, response.status_code
            return response.json()

        async def info(p):
            response = await public.get(url, params={"p": p})
            assert response.status_code == 200, response.status_code
            return response.json()

        async def redeem(meta, pr, key=None):
            r = await public.get(
                meta["callback"], params={"k1": key or meta["k1"], "pr": pr}
            )
            assert r.status_code == 200, r.status_code
            return r.json()["status"]

        async def direct(p, request):
            return await public.post(
                EXT + "/ln/" + did, json={"p": p, "withdraw_request": request}
            )

        async def invoice(amount=12185):
            r = (
                (
                    await public.post(
                        "/api/v1/payments",
                        headers={"X-Api-Key": player["inkey"]},
                        json={
                            "out": False,
                            "amount": amount,
                            "unit": "sat",
                            "memo": "Withdrawal",
                        },
                    )
                )
                .raise_for_status()
                .json()
            )
            return r.get("bolt11") or r["payment_request"]

        for invalid in [
            "bad",
            encrypt("a" * 16),
            encrypt(value="-1"),
            encrypt(value="0"),
        ]:
            assert (await info(invalid))["status"] == "ERROR"
        p = encrypt()
        offer = await quote(p)
        assert offer["sats"] == 12340 and offer["amount"] == 12185, offer["sats"]
        assert not {
            "wallet",
            "payment_hash",
            "pin",
            "key",
            "payload",
            "k1",
        }.intersection(offer)
        assert offer == await quote(p.rstrip("="))
        metadata = await info(p)
        local = await resolver.request_lnurl_json(url + "?p=" + p)
        assert local == metadata
        bad_callback = await resolver.request_lnurl_json(
            metadata["callback"] + "?k1=bad&pr=bad"
        )
        assert bad_callback["status"] == "ERROR"
        assert metadata["minWithdrawable"] == metadata["maxWithdrawable"] == 12185000
        assert metadata["tag"] == "withdrawRequest"
        assert await redeem(metadata, "bad") == "ERROR"
        assert await redeem(metadata, await invoice(12184)) == "ERROR"
        assert await redeem(metadata, await invoice(12186)) == "ERROR"
        assert await redeem(metadata, await invoice(), "bad") == "ERROR"
        assert await redeem(metadata, await invoice()) == "ERROR"
        assert (await quote(p))["state"] == "ready"
        (
            await owner.post(
                "/api/v1/extension/fossaatm/permissions/background-payment",
                json={
                    "wallet_id": wallet,
                    "max_amount": 50000,
                    "destination_policy": "external_allowed",
                },
            )
        ).raise_for_status()
        a, b = await invoice(), await invoice()
        response, manual = await asyncio.gather(redeem(metadata, a), direct(p, b))
        assert (response == "OK") != (manual.status_code == 200)
        assert (await quote(p))["state"] == "paid"
        assert (await info(p.rstrip("=")))["status"] == "ERROR"
        assert await redeem(metadata, await invoice()) == "ERROR"
        history = (await owner.get(EXT + "/atm")).raise_for_status().json()
        assert history[0]["state"] == "paid" and p not in json.dumps(history)
        assert (await guest.get(EXT + "/atm")).json() == []
        row = EXT + "/atm/" + offer["id"]
        assert (await guest.delete(row)).status_code == 404
        assert (await guest.post(row + "/link", json={})).status_code == 404
        assert p in (await owner.post(row + "/link", json={})).json()["url"]
        (await owner.delete(row)).raise_for_status()
        assert (await info(p))["status"] == "ERROR"
        print(
            "PASS encrypted hardware, exact fee, fiat conversion, LNURL/direct race and tombstones",
            flush=True,
        )

        async def provider(url, **kwargs):
            if url.path == "/invoice":
                assert url.params["amount"] == "12185000"
                reply = {"pr": fixture, "routes": []}
            else:
                reply = {
                    "tag": "payRequest",
                    "callback": "https://pay.example/invoice",
                    "minSendable": 1000,
                    "maxSendable": 50000000,
                    "metadata": '[["text/plain","Cash out"]]',
                }
            return 200, {}, json.dumps(reply).encode()

        with patch.object(
            resolver,
            "_resolve_lnurl_host",
            AsyncMock(return_value=[ip_address("93.184.216.34")]),
        ), patch.object(resolver, "_send_lnurl_request", provider):
            for address in [
                "guest@pay.example",
                str(lnurl.url_encode("https://pay.example/test")),
            ]:
                fixture = await invoice()
                result = await direct(encrypt(), address)
                assert result.status_code == 200 and result.json()["success"], (
                    result.status_code,
                    result.json().get("detail", "")[:100],
                )
        with patch.object(
            resolver,
            "_resolve_lnurl_host",
            AsyncMock(return_value=[ip_address("127.0.0.1")]),
        ), patch.object(resolver, "_send_lnurl_request", AsyncMock()) as send:
            assert (await direct(encrypt(), "guest@private.example")).status_code == 400
            send.assert_not_awaited()
        print(
            "PASS Lightning address, LNURL-pay provider transport fixtures and SSRF denial",
            flush=True,
        )
        (job,) = (
            await scheduler.list_paginated("extension:fossaatm", user_id=auth["id"])
        ).data
        pay = payments.pay_invoice

        async def delayed(**kw):
            tx = await pay(**kw)
            assert tx.success and tx.is_out and tx.wallet_id == wallet
            return tx.model_copy(update={"status": "pending"})

        async def lost(**kw):
            await pay(**kw)
            raise ValueError("Simulated interruption")

        for fake, expected in [(delayed, "paid"), (lost, "reserved")]:
            voucher = encrypt()
            challenge = await info(voucher)
            with patch.object(payments, "pay_invoice", fake):
                assert await redeem(challenge, await invoice()) == "ERROR"
            await dispatch_wasm_schedule(job)
            assert (await quote(voucher))["state"] == expected
            assert await redeem(challenge, await invoice()) == "ERROR"
        print(
            "PASS scheduled payment refresh and uncertain result preservation",
            flush=True,
        )
        voucher = encrypt()
        offer = await quote(voucher)
        redirect = await public.get(target(voucher))
        assert redirect.status_code == 302
        assert redirect.headers["location"] == target(voucher).replace(
            "/atm?", "/ext/fossaatm/atm?"
        )
        views = dict(
            NEW_URL=target(voucher),
            NEW_PRINT=base
            + "/ext/fossaatm/print/"
            + offer["id"]
            + "?"
            + target(voucher).split("?")[1],
            INVOICE=await invoice(),
        )
        if original:
            prior = (
                (
                    await public.post(
                        "/fossa/api/v1/fossa",
                        json=params,
                        headers={"X-Api-Key": account["adminkey"]},
                    )
                )
                .raise_for_status()
                .json()
            )
            old = encrypt(prior["key"])
            oldurl = base + "/fossa/api/v1/lnurl/" + prior["id"] + "?p=" + old
            response = await public.get(oldurl)
            assert response.status_code == 200
            from fossa import crud, models

            rows = (await owner.get(EXT + "/atm")).raise_for_status().json()
            for row in rows:
                if row["id"] == offer["id"]:
                    continue
                ciphertext = encrypt(prior["key"])
                await crud.create_fossa_payment(
                    models.FossaPayment(
                        id=ciphertext,
                        fossa_id=prior["id"],
                        pin=4242,
                        payload=oldurl.replace(old, ciphertext),
                        sats=row["sats"],
                        amount=row["amount"],
                        payment_hash=(
                            secrets.token_hex(32) if row["state"] != "ready" else None
                        ),
                    )
                )
            views.update(
                OLD_URL=base
                + "/fossa/atm?lightning="
                + str(lnurl.url_encode(oldurl)).upper(),
                OLD_PRINT=base + "/fossa/print/" + old,
            )
        print("PASS original firmware URL and proxy redirect", flush=True)
        return views
