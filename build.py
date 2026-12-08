"""Bundle the portable page with local fonts, parsers and sample artwork."""
import base64
import hashlib
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
VENDOR = SRC / "vendor"
OUTPUT = ROOT / "Sift-Portable.html"


def encode(data):
    return base64.b64encode(data).decode("ascii")


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def inline_parsers():
    modules = {name: encode((VENDOR / (name + ".mjs")).read_bytes())
               for name in ("pdf.min", "pdf.worker.min", "fflate")}
    fonts = {path.name: encode(path.read_bytes())
             for path in sorted((VENDOR / "standard_fonts").iterdir())
             if path.suffix in (".pfb", ".ttf")}
    return (read("parsers.js")
            .replace("/* bundled modules */ null", json.dumps(modules))
            .replace("/* bundled fonts */ null", json.dumps(fonts)))


def build():
    scripts = [read("sample.js"), inline_parsers(), read("browser.js"),
               read("app.js"), read("scan.js")]
    scripts = [s.replace("</script", r"<\/script") for s in scripts]
    hashes = " ".join("'sha256-" + encode(hashlib.sha256(s.encode()).digest()) + "'"
                      for s in scripts)
    policy = (f"default-src 'none'; script-src {hashes} blob:; "
              "connect-src blob: https://api.openai.com https://generativelanguage.googleapis.com; "
              "img-src blob: data:; media-src blob:; worker-src blob:; "
              "style-src 'unsafe-inline'; font-src blob: data:; object-src 'none'; "
              "base-uri 'none'; form-action 'none'")
    doc = read("index.html").replace("/mark.svg", "data:image/svg+xml;base64," +
                                     encode((SRC / "mark.svg").read_bytes()))
    doc = re.sub(r'<meta http-equiv="Content-Security-Policy" [^>]+>',
                 lambda _: f'<meta http-equiv="Content-Security-Policy" content="{policy}">', doc)
    doc = re.sub(r'    <script src="[^"]+" defer></script>\n', '', doc)
    for name in ("style.css", "scan.css"):
        css = read(name).replace("/media.png", "data:image/png;base64," +
                                 encode((SRC / "media.png").read_bytes()))
        doc = doc.replace(f'<link rel="stylesheet" href="/{name}" />', f"<style>{css}</style>")
    licenses = ["FFLATE-LICENSE.txt", "PDFJS-LICENSE.txt",
                "standard_fonts/LICENSE_FOXIT", "standard_fonts/LICENSE_LIBERATION"]
    notes = "\n".join(n + "\n" + read("vendor/" + n) for n in licenses)
    inline = "\n".join(f"<script>{s}</script>" for s in scripts)
    doc = doc.replace("</body>", '<template id="third-party-licenses">' +
                      html.escape(notes) + "</template>\n" + inline + "</body>")
    OUTPUT.write_bytes(doc.encode("utf-8"))


if __name__ == "__main__":
    build()
