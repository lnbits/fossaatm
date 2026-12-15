"""Run an ephemeral loopback proxy with the actual deployment rule."""

import asyncio
import shutil
import socket
from contextlib import asynccontextmanager
from pathlib import Path


@asynccontextmanager
async def serving_proxy(upstream, port, directory):
    host = "127.0.0.1"
    with socket.socket() as sock:
        sock.bind((host, port))
    root = Path(directory)
    executable = shutil.which("nginx") or "/usr/sbin/nginx"
    rule = (Path(__file__).resolve().parents[1] / "deploy/fossaatm.conf").read_text()
    conf = root / "nginx.conf"
    conf.write_text(f"""
    daemon off;
    master_process off;
    error_log stderr crit;
    pid nginx.pid;
    events {{ worker_connections 512; }}
    http {{
      client_body_temp_path body;
      proxy_temp_path proxy;
      fastcgi_temp_path fastcgi;
      uwsgi_temp_path uwsgi;
      scgi_temp_path scgi;
      access_log off;
      server {{
        listen {host}:{port};
        {rule}
        location / {{
          proxy_http_version 1.1;
          proxy_set_header Host $http_host;
          proxy_set_header Upgrade $http_upgrade;
          proxy_set_header Connection "upgrade";
          proxy_pass {upstream};
        }}
      }}
    }}
    """)
    process = await asyncio.create_subprocess_exec(
        executable, "-p", str(root) + "/", "-c", str(conf), "-e", "stderr"
    )
    try:
        for _ in range(120):
            if process.returncode is not None:
                raise RuntimeError("Proxy could not start")
            try:
                _, writer = await asyncio.open_connection(host, port)
                writer.close()
                await writer.wait_closed()
                break
            except OSError:
                await asyncio.sleep(0.05)
        else:
            raise TimeoutError("Proxy unavailable")
        yield f"http://{host}:{port}"
    finally:
        if process.returncode is None:
            process.terminate()
            await process.wait()
