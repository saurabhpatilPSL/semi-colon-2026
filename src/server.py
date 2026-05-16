from __future__ import annotations

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


HOST = "127.0.0.1"
PORT = 5500
ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "poc_data.json"


def default_payload() -> dict:
    return {
        "version": 2,
        "savedAt": "",
        "type": "poc-portfolio-data",
        "pocs": [],
    }


class PocScaleHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] == "/api/data":
            self.send_json(self.read_data())
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path.split("?", 1)[0] != "/api/data":
            self.send_error(404, "Not found")
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(raw_body or "{}")
            pocs = payload.get("pocs", [])
            if not isinstance(pocs, list):
                raise ValueError("pocs must be a list")

            data = {
                "version": payload.get("version", 2),
                "savedAt": payload.get("savedAt", ""),
                "type": "poc-portfolio-data",
                "pocs": pocs,
            }
            DATA_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
            self.send_json({"ok": True, "file": DATA_FILE.name, "count": len(pocs)})
        except Exception as exc:
            self.send_json({"ok": False, "error": str(exc)}, status=400)

    def read_data(self) -> dict:
        if not DATA_FILE.exists():
            return default_payload()
        try:
            payload = json.loads(DATA_FILE.read_text(encoding="utf-8"))
            if not isinstance(payload.get("pocs"), list):
                return default_payload()
            return payload
        except Exception:
            return default_payload()

    def send_json(self, payload: dict, status: int = 200) -> None:
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), PocScaleHandler)
    print(f"POC to Scale Manager running at http://{HOST}:{PORT}/")
    print(f"Data file: {DATA_FILE}")
    print("Press Ctrl + C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
