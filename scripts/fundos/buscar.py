"""Biblioteca de vídeos de fundo (mar, chuva, fogueira, luar...) para os vídeos em pé das músicas.

Busca vídeos de uso livre no Wikimedia Commons (domínio público / CC0 / CC BY / CC BY-SA),
recorta em pé (1080x1920), deixa um pouco mais escuro para a letra aparecer, e guarda no site
como auto/fundo-<tema>.mp4. Escreve fundos.json com a origem e a licença de cada um (créditos).

Rodar no GitHub Actions: python scripts/fundos/buscar.py  (TEMAS="mar,chuva" para só alguns)"""
import json
import os
import re
import subprocess
import sys

import requests

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "youtube-letra"))
BASE = os.environ.get("SITE_URL", "https://cafemusicaecristo.com.br")
UA = {"User-Agent": "CafeMusicaECristo/1.0 (https://cafemusicaecristo.com.br)"}
API = "https://commons.wikimedia.org/w/api.php"

TEMAS = {
    "mar": ["ocean waves beach", "sea waves", "waves crashing shore"],
    "chuva": ["rain window", "rain falling", "raindrops"],
    "cabana": ["cabin rain", "rain forest cabin", "rain on roof"],
    "fogueira": ["campfire night", "bonfire", "fire flames night"],
    "luar": ["full moon night clouds", "moon clouds", "night sky moon"],
    "nascer-do-sol": ["sunrise timelapse", "sunrise clouds", "sunset sea"],
    "cafe": ["coffee cup steam", "coffee pouring", "hot coffee"],
    "orando": ["praying hands", "prayer silhouette", "person praying"],
}
LIVRES = ("cc0", "public domain", "pd", "cc by", "cc-by")


def oidc():
    u = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"]
    t = os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]
    return requests.get(f"{u}&audience=cafemusicaecristo", headers={"Authorization": f"bearer {t}"}, timeout=30).json()["value"]


def api(body):
    r = requests.post(f"{BASE}/api/postagem-auto", json=body, headers={"authorization": f"Bearer {oidc()}"}, timeout=60)
    if not r.ok:
        raise RuntimeError(f"API {r.status_code}: {r.text[:200]}")
    return r.json()


def candidatos(busca):
    r = requests.get(API, headers=UA, timeout=60, params={
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 25,
        "gsrsearch": f"{busca} filetype:video", "prop": "videoinfo",
        "viprop": "url|size|mediatype|extmetadata|derivatives",
    })
    out = []
    for p in (r.json().get("query", {}).get("pages", {}) or {}).values():
        vi = (p.get("videoinfo") or [{}])[0]
        meta = vi.get("extmetadata") or {}
        lic = (meta.get("LicenseShortName", {}).get("value") or "").lower()
        if not any(l in lic for l in LIVRES) or "nc" in lic or "nd" in lic:
            continue
        w, h = vi.get("width") or 0, vi.get("height") or 0
        dur = float(vi.get("duration") or 0)
        if w < 960 or h < 540 or dur < 8:
            continue
        # derivado em webm/mp4 de até 1080p (mais leve que o original)
        url = vi.get("url")
        for d in sorted(vi.get("derivatives") or [], key=lambda d: -(d.get("height") or 0)):
            if (d.get("height") or 0) <= 1080 and (d.get("height") or 0) >= 540:
                url = d["src"]
                break
        autor = re.sub(r"<[^>]+>", "", meta.get("Artist", {}).get("value") or "").strip()
        out.append({"titulo": p["title"], "url": url, "pagina": vi.get("descriptionurl"), "licenca": lic, "autor": autor[:80],
                    "w": w, "h": h, "dur": dur, "nota": (h >= 1080) * 2 + (dur >= 20) + ("cc0" in lic or "public" in lic)})
    return sorted(out, key=lambda c: -c["nota"])


def preparar(c, saida, seg=20):
    bruto = saida + ".orig"
    with requests.get(c["url"], headers=UA, stream=True, timeout=300) as r:
        r.raise_for_status()
        with open(bruto, "wb") as f:
            for b in r.iter_content(1 << 20):
                f.write(b)
    ini = max(0.0, min(c["dur"] - seg, c["dur"] * 0.15))
    # em pé, preenchendo a tela, um pouco mais escuro e com leve vinheta para a letra aparecer
    subprocess.check_call([
        "ffmpeg", "-v", "error", "-y", "-ss", f"{ini:.2f}", "-i", bruto, "-t", str(min(seg, c["dur"])), "-an",
        "-vf", "scale=-2:1920:flags=lanczos,crop=1080:1920,fps=30,eq=brightness=-0.10:saturation=1.05,vignette=PI/5,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-movflags", "+faststart", saida,
    ])
    os.remove(bruto)


def main():
    pedidos = [t for t in os.environ.get("TEMAS", "").split(",") if t.strip()] or list(TEMAS)
    os.makedirs("work/fundos", exist_ok=True)
    os.makedirs("previa", exist_ok=True)
    feitos = {}
    for tema in pedidos:
        vistos = set()
        lista = []
        for b in TEMAS[tema]:
            for c in candidatos(b):
                if c["titulo"] not in vistos:
                    vistos.add(c["titulo"])
                    lista.append(c)
        lista.sort(key=lambda c: -c["nota"])
        print(f"{tema}: {len(lista)} candidatos")
        for c in lista[:4]:
            arq = f"work/fundos/fundo-{tema}.mp4"
            try:
                preparar(c, arq)
            except Exception as e:  # noqa: BLE001
                print(f"  falhou {c['titulo']}: {e}")
                continue
            subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", "3", "-i", arq, "-frames:v", "1", "-vf", "scale=360:-1", f"previa/fundo-{tema}.jpg"])
            slot = f"fundo-{tema}"
            up = api({"action": "upload", "slot": slot})["url"]
            with open(arq, "rb") as f:
                ok = requests.put(up, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=300).ok
            if not ok:
                print("  envio falhou")
                continue
            feitos[tema] = {**c, "fundo": f"{BASE}/f/audio/auto/{slot}.mp4"}
            print(f"ok {tema}: {c['titulo']} ({c['licenca']}, {c['autor']}) → {feitos[tema]['fundo']}")
            break
    json.dump(feitos, open("previa/fundos.json", "w"), ensure_ascii=False, indent=2)
    print("FUNDOS_JSON=" + json.dumps(feitos, ensure_ascii=False))


if __name__ == "__main__":
    main()
