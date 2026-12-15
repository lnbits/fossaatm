"""Exercise the actual LNbits extension manager in a disposable FakeWallet server."""

import asyncio
import hashlib
import json
import os
import secrets
import socket
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

import httpx
import uvicorn

ROOT = Path(__file__).resolve().parents[1]
CORE = Path(os.environ["LNBITS_CORE_PATH"]).resolve()
CONFIG = json.loads((ROOT / "config.json").read_text())
EXT, VERSION = CONFIG["id"], CONFIG["version"]
ZIP = ROOT / "dist" / f"{EXT}-{VERSION}.zip"
REGISTRY = "https://raw.githubusercontent.com/lnbits/lnbits-extensions-wasm/main/extensions-dev.json"
PUBLISHED = os.getenv("TEST_PUBLISHED") == "1"
SOURCE = REGISTRY if PUBLISHED else "https://fixtures.invalid/extensions-dev.json"


ORIGINAL = os.getenv("FOSSA_SOURCE")
ORIGINAL_MANIFEST = "https://fixtures.invalid/python.json"


def local_artifacts():
    """Only substitute external fixture bytes. The installer checks the digest."""
    from lnbits.core.models import extensions
    from wasmtime import Engine
    from wasmtime.component import Component

    with ZipFile(ZIP) as archive:
        engine = Engine()
        module = Component(engine, archive.read(f"{EXT}/" + CONFIG["wasm"]["module"]))
        exports = module.type.exports(engine)
        for export in CONFIG["wasm"]["exports"]:
            assert export["name"] in exports, export
    archive_url = f"https://fixtures.invalid/{ZIP.name}"
    details_url = "https://fixtures.invalid/config.json"
    release = dict(
        CONFIG,
        archive=archive_url,
        details_link=details_url,
        hash=hashlib.sha256(ZIP.read_bytes()).hexdigest(),
        repo=f"https://github.com/lnbits/{EXT}",
    )

    metadata = {SOURCE: {"extensions": [release]}, details_url: CONFIG}
    archives = {archive_url: ZIP}
    if ORIGINAL:
        import subprocess

        upstream = Path(ORIGINAL)
        rev = "f5e6b0e10d808823182cb0ecd39d4f9b960c5559"
        original_zip = Path(os.environ["LNBITS_DATA_FOLDER"]) / "fossa.zip"
        subprocess.run(
            [
                "git",
                "-C",
                str(upstream),
                "archive",
                "--format=zip",
                "--prefix=fossa/",
                "-o",
                str(original_zip),
                rev,
            ],
            check=True,
        )
        with ZipFile(original_zip) as archive:
            original = json.loads(archive.read("fossa/config.json"))
        remote = "https://fixtures.invalid/fossa.zip"
        archives[remote] = original_zip
        metadata[ORIGINAL_MANIFEST] = {
            "extensions": [
                dict(
                    original,
                    id="fossa",
                    repo="https://github.com/lnbits/fossa_extension",
                    archive=remote,
                    hash=hashlib.sha256(original_zip.read_bytes()).hexdigest(),
                )
            ]
        }

    async def fetch(url, error_msg):
        return metadata[url]

    async def download(url, save_path):
        save_path.write_bytes(archives[url].read_bytes())

    extensions.extension_metadata_get = fetch
    extensions.download_url_async = download


async def run_tests(base):
    manager = "/api/v1/extension"
    endpoint = f"{manager}/{EXT}"
    async with httpx.AsyncClient(base_url=base, timeout=90, trust_env=False) as api:
        password = secrets.token_hex(18)
        login = await api.put(
            "/api/v1/auth/first_install",
            json={
                "username": "extension_admin",
                "password": password,
                "password_repeat": password,
                "first_install_token": "",
            },
        )
        token = login.raise_for_status().json()["access_token"]
        api.headers["Authorization"] = f"Bearer {token}"
        releases = (await api.get(endpoint + "/releases")).raise_for_status().json()
        matches = [
            r
            for r in releases
            if r["version"] == VERSION and r["source_repo"] == SOURCE
        ]
        assert len(matches) == 1, releases
        release = matches[0]
        assert release["hash"] == hashlib.sha256(ZIP.read_bytes()).hexdigest()
        assert {p["id"] for p in release["permissions"]} == {
            p["id"] for p in CONFIG["permissions"]
        }
        response = await api.post(
            manager,
            json={
                "ext_id": EXT,
                "archive": release["archive"],
                "source_repo": SOURCE,
                "version": VERSION,
                "permissions": release["permissions"],
            },
        )
        if response.is_error:
            raise RuntimeError(
                f"Install failed ({response.status_code}) {response.text[:400]}"
            )
        for action in ("deactivate", "activate", "enable"):
            result = await api.put(f"{endpoint}/{action}")
            assert result.raise_for_status().json()["success"], action
        print("Verified installation, permissions and reactivation", EXT, flush=True)
        if ORIGINAL:
            original = (
                (await api.get(manager + "/fossa/releases"))
                .raise_for_status()
                .json()[0]
            )
            (
                await api.post(
                    manager,
                    json=dict(
                        ext_id="fossa",
                        source_repo=ORIGINAL_MANIFEST,
                        version=original["version"],
                        archive=original["archive"],
                    ),
                )
            ).raise_for_status()
            (await api.put(manager + "/fossa/enable")).raise_for_status()
        from integration import exercise

        views = await exercise(api, base, ORIGINAL)
        process = await asyncio.create_subprocess_exec(
            "node",
            "dev/test.mjs",
            cwd=ROOT,
            env=dict(
                os.environ,
                LNBITS_CORE_PATH=str(CORE),
                BASE_URL=base,
                ADMIN_TOKEN=token,
                TEST_PYTHON=sys.executable,
                **views,
            ),
        )
        if await process.wait():
            raise RuntimeError("Integration or Playwright test failed")


async def test_server(data):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", int(os.getenv("FOSSAATM_PORT", "18222"))))
        port = sock.getsockname()[1]
        base = f"http://127.0.0.1:{port}"
        os.environ.update(
            HOST="127.0.0.1",
            PORT=str(port),
            LNBITS_BASEURL=f"http://127.0.0.1:{port+1}",
            LNBITS_BACKEND_WALLET_CLASS="FakeWallet",
            LNBITS_LOG_LEVEL="ERROR",
            LNBITS_ADMIN_UI="true",
            # Eight browser sessions and both API actors share one loopback address.
            LNBITS_RATE_LIMIT_NO="2000",
            LNBITS_ALLOW_NEW_ACCOUNTS="true",
            LNBITS_DATA_FOLDER=data,
            LNBITS_DATABASE_URL="",
            LNBITS_EXTENSIONS_PATH=data,
            LNBITS_WASM_EXTENSIONS_PATH=f"{data}/wasm_extensions",
            LNBITS_EXTENSIONS_MANIFESTS=json.dumps(
                [ORIGINAL_MANIFEST] if ORIGINAL else []
            ),
            LNBITS_EXTENSIONS_DEFAULT_INSTALL="[]",
            LNBITS_WASM_EXTENSIONS_MANIFESTS=json.dumps([SOURCE]),
            AUTH_HTTPS_ONLY="false",
            DEBUG="false",
            LNBITS_ENABLE_LOG_TO_FILE="false",
        )
        os.chdir(CORE)
        sys.path.insert(0, str(CORE))
        from loguru import logger

        logger.disable(
            "lnbits"
        )  # Keep ephemeral identities and payment references out of CI logs.
        from lnbits.app import create_app
        from lnbits.settings import settings

        assert Path(settings.lnbits_path).resolve() == CORE / "lnbits"
        assert settings.lnbits_backend_wallet_class == "FakeWallet"
        if not PUBLISHED:
            local_artifacts()
        from lnbits.core import tasks
        from lnbits.utils import exchange_rates

        async def test_price(currency):
            return 100_000.0

        async def test_rates(currency):
            return [("fixture", 100_000.0)]

        # The background collector also populates the price cache.
        tasks.btc_price_from_aggregator = exchange_rates.btc_price_from_aggregator = (
            test_price
        )
        tasks.btc_rates = exchange_rates.btc_rates = test_rates
        server = uvicorn.Server(
            uvicorn.Config(create_app(), log_level="warning", access_log=False)
        )
        serving = asyncio.create_task(server.serve(sockets=[sock]))
        try:
            async with asyncio.timeout(90):
                while not server.started:
                    if serving.done():
                        raise RuntimeError("Core failed to start")
                    await asyncio.sleep(0.05)
            from proxy import serving_proxy

            async with serving_proxy(base, port + 1, data) as visible:
                await run_tests(visible)
        finally:
            server.should_exit = True
            await asyncio.wait_for(serving, 15)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as data:
        asyncio.run(test_server(data))
