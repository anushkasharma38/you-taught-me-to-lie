"""Rebuild the three standalone games using only Python 3."""
from base64 import b64encode
from pathlib import Path
import json
import re

home = Path(__file__).resolve().parent
web = home / "project" / "dist"
pages = {"index.html":"PLAY.html", "worlds.html":"WORLDS.html", "classic.html":"CLASSIC.html"}
media = {".webp":"image/webp", ".mp3":"audio/mpeg", ".svg":"image/svg+xml", ".ttf":"font/ttf"}

def read(name):
    return (web / name).read_text(encoding="utf-8")

def embed(file):
    return "data:" + media[file.suffix] + ";base64," + b64encode(file.read_bytes()).decode("ascii")

def build(source, result):
    html = re.sub(r'<link rel="preload"[^>]*>', "", read(source))
    style = re.search(r'<link rel="stylesheet" href="([^"]+)">', html).group(1)
    css = read(style)
    pattern = r'<script[^>]* src="([^"]+)"[^>]*></script>'
    scripts = re.findall(pattern, html)
    html = re.sub(pattern, "", html)
    js = "".join("<script>\n"+read(name)+"\n</script>\n" for name in scripts)
    for name, new in pages.items():
        html = html.replace(name, new)
        js = js.replace(name, new)
    clips = {}
    for file in sorted(web.iterdir()):
        if file.suffix not in media:
            continue
        name = file.name
        if name not in css and name not in js and name not in html:
            continue
        uri = embed(file)
        css = css.replace("url("+name+")", 'url("'+uri+'")')
        html = html.replace(name, uri)
        if file.suffix == ".mp3" and name in js:
            clips[name] = uri
            js = js.replace(repr(name), "offlineAudio["+repr(name)+"]")
        elif file.suffix in {".svg",".webp"}:
            js = js.replace(name, uri)
    js = '<script>const offlineAudio='+json.dumps(clips)+';</script>\n'+js
    html = html.replace('<link rel="stylesheet" href="'+style+'">', "<style>"+css+"</style>")
    licenses = "\n\n".join(read(f.name) for f in sorted(web.glob("license-*.txt")))
    html = html.replace("</body>", js+"\n<!--\n"+licenses.replace("--","- -")+"\n-->\n</body>")
    (home / result).write_text(html, encoding="utf-8")
    print("Built", result)

if __name__ == "__main__":
    for page, dest in pages.items():
        build(page, dest)

