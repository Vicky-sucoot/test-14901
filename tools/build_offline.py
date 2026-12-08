#!/usr/bin/env python3
"""把網站打包成單一檔案的離線版 offline.html（所有程式、題庫、圖示都內嵌）。
在儲存庫根目錄執行：python3 tools/build_offline.py"""
import base64, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda f: open(os.path.join(root, f), encoding="utf-8").read()
html = rd("index.html")
def inline(m):
    src = m.group(1)
    js = rd(src).replace("</script", "<\\/script")
    return f"<script>/* {src} */\n{js}\n</script>"
html, n = re.subn(r'<script src="([^"]+\.js)"></script>', inline, html)
assert n >= 6, n
ico = base64.b64encode(open(os.path.join(root, "icon-192.png"), "rb").read()).decode()
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
html = re.sub(r'<link rel="icon" href="icon-192.png">', f'<link rel="icon" href="data:image/png;base64,{ico}">', html)
html = re.sub(r'<link rel="apple-touch-icon" href="icon-180.png">', f'<link rel="apple-touch-icon" href="data:image/png;base64,{ico}">', html)
assert 'src="' not in re.sub(r"<script>.*?</script>", "", html, flags=re.S), "還有外部 script"
open(os.path.join(root, "offline.html"), "w", encoding="utf-8").write(html)
print("offline.html", len(html.encode()) // 1024, "KB")
