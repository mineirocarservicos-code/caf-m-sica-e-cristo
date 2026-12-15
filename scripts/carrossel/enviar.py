"""Envia os slides para o site (pasta auto) e mostra os links públicos."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "youtube-letra"))
os.environ.setdefault("FORMATO", "16:9")
import fazer as F  # noqa: E402
import requests  # noqa: E402

nome = os.environ.get("NOME", "carrossel-site")
links = []
for i in range(1, 6):
    arq = f"work/carrossel/slide-{i}.jpg"
    url = F.api({"action": "upload", "slot": f"{nome}-{i}", "ext": "jpg"})["url"]
    with open(arq, "rb") as f:
        r = requests.put(url, data=f, headers={"content-type": "image/jpeg", "x-upsert": "true"}, timeout=120)
    r.raise_for_status()
    links.append(f"{F.BASE}/f/audio/auto/{nome}-{i}.jpg")
print("SLIDES=" + ",".join(links))
