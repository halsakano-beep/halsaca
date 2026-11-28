"""app.html（Claude Artifact 用の本文）から、単体で動く index.html を生成する。
使い方: python3 build.py
"""
from pathlib import Path

here = Path(__file__).parent
src = (here / "app.html").read_text(encoding="utf-8")
marker = '<div class="min-h-screen flex flex-col">'
head, body = src.split(marker, 1)
html = (
    '<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    '<style>html{-webkit-text-size-adjust:100%}body{margin:0}img{max-width:100%}[hidden]{display:none!important}'
    ':root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>\n'
    + head.strip() + "\n</head>\n<body>\n" + marker + body.rstrip() + "\n</body>\n</html>\n"
)
(here / "index.html").write_text(html, encoding="utf-8")
print("wrote index.html", len(html), "bytes")
