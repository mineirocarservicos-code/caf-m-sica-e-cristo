"""Vídeo 16:9 para o YouTube: a música inteira com a letra no meio da tela, estilo telão de igreja,
com a identidade do Café, Música e Cristo (fundo escuro, laranja, xícara/disco). Roda no GitHub Actions
(.github/workflows/youtube-letra.yml). Para cada música: uma imagem por linha da letra, juntadas com
ffmpeg no tempo da letra sincronizada do site. Guarda no armazenamento do site e imprime o link público.

SLUGS="escuto-a-voz,outra" (ou "todas"). PREVIA=1 salva quadros de exemplo em previa/.
"""
import json
import os
import re
import subprocess
import sys
import urllib.request

import requests
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = os.environ.get("SITE_URL", "https://cafemusicaecristo.com.br")
W, H = 1920, 1080
WORK = os.path.abspath("work/yt")
os.makedirs(WORK, exist_ok=True)
os.makedirs("previa", exist_ok=True)

BG = (13, 11, 10)
CREME = (244, 240, 232)
LARANJA = (240, 145, 74)
CINZA = (150, 140, 128)


def fonte(peso, tam):
    nomes = {
        "bold": ["Inter-Bold.ttf", "Inter-Bold.otf", "DejaVuSans-Bold.ttf"],
        "semi": ["Inter-SemiBold.ttf", "Inter-SemiBold.otf", "DejaVuSans-Bold.ttf"],
        "reg": ["Inter-Regular.ttf", "Inter-Regular.otf", "DejaVuSans.ttf"],
    }[peso]
    for raiz in ["/usr/share/fonts", os.path.abspath("work/fonts")]:
        for d, _, fs in os.walk(raiz):
            for n in nomes:
                if n in fs:
                    return ImageFont.truetype(os.path.join(d, n), tam)
    return ImageFont.load_default()


def oidc():
    u = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"]
    t = os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]
    r = requests.get(f"{u}&audience=cafemusicaecristo", headers={"Authorization": f"bearer {t}"}, timeout=30)
    return r.json()["value"]


def api(body):
    r = requests.post(f"{BASE}/api/postagem-auto", json=body, headers={"authorization": f"Bearer {oidc()}"}, timeout=60)
    if not r.ok:
        raise RuntimeError(f"API {r.status_code}: {r.text[:200]}")
    return r.json()


def quebra(draw, texto, f, largura):
    linhas, atual = [], ""
    for p in texto.split():
        t = (atual + " " + p).strip()
        if draw.textlength(t, font=f) <= largura or not atual:
            atual = t
        else:
            linhas.append(atual)
            atual = p
    if atual:
        linhas.append(atual)
    return linhas


def fundo(logo):
    img = Image.new("RGB", (W, H), BG)
    # brilho quente bem suave no centro (luz de palco)
    glow = Image.new("RGB", (W, H), BG)
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W * 0.18, H * 0.12, W * 0.82, H * 0.88), fill=(48, 30, 18))
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    img = Image.blend(img, glow, 0.9)
    d = ImageDraw.Draw(img)
    # selo do projeto em cima, no centro
    fs = fonte("bold", 30)
    selo = "CAFÉ, MÚSICA E CRISTO"
    sw = d.textlength(selo, font=fs) + 64
    x0 = (W - sw) / 2
    d.rounded_rectangle((x0, 64, x0 + sw, 64 + 62), radius=20, fill=LARANJA)
    d.text((W / 2, 64 + 31), selo, font=fs, fill=(26, 15, 8), anchor="mm")
    # xícara/disco (ícone do site) e endereço no rodapé
    if logo is not None:
        lg = logo.resize((84, 84))
        img.paste(lg, (int(W / 2 - 230), H - 120), lg)
    d.text((int(W / 2 - 130), H - 78), "cafemusicaecristo.com.br", font=fonte("semi", 32), fill=CINZA, anchor="lm")
    return img


def quadro(base, titulo, atual, proxima, tipo):
    img = base.copy()
    d = ImageDraw.Draw(img)
    if tipo == "capa":
        f1 = fonte("bold", 110)
        linhas = quebra(d, titulo, f1, 1500)
        y = H / 2 - (len(linhas) * 130) / 2 - 30
        for l in linhas:
            d.text((W / 2, y + 65), l, font=f1, fill=CREME, anchor="mm")
            y += 130
        d.text((W / 2, y + 50), "Dani Martins", font=fonte("semi", 52), fill=LARANJA, anchor="mm")
        return img
    f1 = fonte("bold", 92)
    linhas = quebra(d, atual, f1, 1600)
    if len(linhas) > 2:
        f1 = fonte("bold", 72)
        linhas = quebra(d, atual, f1, 1650)
    lh = int(f1.size * 1.22)
    bloco = len(linhas) * lh
    y = H / 2 - bloco / 2 - 40
    for l in linhas:
        d.text((W / 2, y + lh / 2), l, font=f1, fill=CREME, anchor="mm")
        y += lh
    if proxima:
        f2 = fonte("reg", 48)
        prox = quebra(d, proxima, f2, 1500)[:2]
        y += 34
        for l in prox:
            d.text((W / 2, y + 30), l, font=f2, fill=CINZA, anchor="mm")
            y += 60
    # nome da música no canto de baixo
    d.text((W - 70, H - 78), f"{titulo} · Dani Martins", font=fonte("semi", 30), fill=CINZA, anchor="rm")
    return img


def duracao(arq):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq])
    return float(out.decode().strip() or 0)


def fazer(song, logo, previa):
    slug = song["slug"]
    pasta = os.path.join(WORK, slug)
    os.makedirs(pasta, exist_ok=True)
    mp3 = os.path.join(pasta, "musica.mp3")
    with requests.get(song["audio"], timeout=120, stream=True) as r:
        r.raise_for_status()
        with open(mp3, "wb") as f:
            for c in r.iter_content(1 << 16):
                f.write(c)
    dur = duracao(mp3)
    cues = sorted(
        [{"t": float(c["t"]), "text": str(c["text"]).strip()} for c in song["cues"] if str(c.get("text", "")).strip()],
        key=lambda c: c["t"],
    )
    base = fundo(logo)
    segs = []  # (imagem, inicio, fim)
    primeiro = cues[0]["t"] if cues else dur
    segs.append(("capa", "", "", 0.0, max(primeiro, 0.1)))
    for i, c in enumerate(cues):
        fim = cues[i + 1]["t"] if i + 1 < len(cues) else dur
        if fim <= c["t"]:
            continue
        prox = cues[i + 1]["text"] if i + 1 < len(cues) else ""
        # instrumental longo: depois de 9 s sem letra nova, volta para a capa
        if fim - c["t"] > 12:
            segs.append(("linha", c["text"], prox, c["t"], c["t"] + 9))
            segs.append(("capa", "", "", c["t"] + 9, fim))
        else:
            segs.append(("linha", c["text"], prox, c["t"], fim))
    lista = []
    cache = {}
    for n, (tipo, atual, prox, ini, fim) in enumerate(segs):
        chave = (tipo, atual, prox)
        if chave not in cache:
            arq = os.path.join(pasta, f"q{len(cache):04d}.png")
            quadro(base, song["title"], atual, prox, tipo).save(arq)
            cache[chave] = arq
        lista.append((cache[chave], max(0.04, fim - ini)))
    if previa:
        exemplos = [cache[k] for k in list(cache)[:1]] + [cache[k] for k in list(cache)[len(cache) // 2: len(cache) // 2 + 1]]
        for k, a in enumerate(exemplos):
            Image.open(a).convert("RGB").resize((960, 540)).save(f"previa/{slug}-{k}.jpg", quality=85)
    concat = os.path.join(pasta, "lista.txt")
    with open(concat, "w") as f:
        for arq, d in lista:
            f.write(f"file '{arq}'\nduration {d:.3f}\n")
        f.write(f"file '{lista[-1][0]}'\n")
    out = os.path.join(pasta, "video.mp4")
    subprocess.check_call([
        "ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", concat, "-i", mp3,
        "-map", "0:v", "-map", "1:a", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "medium",
        "-tune", "stillimage", "-crf", "24", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out,
    ])
    mb = os.path.getsize(out) / 1e6
    slot = f"youtube-{slug}"
    url = api({"action": "upload", "slot": slot})["url"]
    with open(out, "rb") as f:
        put = requests.put(url, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=600)
    if not put.ok:
        raise RuntimeError(f"envio {put.status_code}: {put.text[:200]}")
    publico = f"{BASE}/f/audio/auto/{slot}.mp4"
    chk = requests.get(publico, headers={"Range": "bytes=0-1023"}, timeout=60)
    if not chk.ok:
        raise RuntimeError(f"link público não abriu ({chk.status_code})")
    print(f"ok {song['title']}: {dur:.0f}s, {mb:.1f} MB, {len(cues)} linhas → {publico}")
    return {"slug": slug, "title": song["title"], "video": publico, "page": song["url"], "seconds": round(dur), "lyrics": song.get("lyrics", "")}


def main():
    lista = requests.get(f"{BASE}/api/status-videos?todas=1", timeout=60).json().get("songs", [])
    com_letra = [s for s in lista if s.get("audio") and isinstance(s.get("cues"), list) and len(s["cues"]) >= 8]
    pedido = os.environ.get("SLUGS", "").strip()
    if pedido and pedido != "todas":
        quero = [x.strip() for x in pedido.split(",") if x.strip()]
        escolhidas = [s for s in com_letra if s["slug"] in quero]
    else:
        escolhidas = com_letra
    print("Músicas com letra sincronizada:", ", ".join(f"{s['title']} ({s['slug']})" for s in com_letra))
    sem = [s["title"] for s in lista if s not in com_letra]
    if sem:
        print("Sem letra sincronizada (fora):", ", ".join(sem))
    logo = None
    try:
        with urllib.request.urlopen(f"{BASE}/icons/icon-512.png", timeout=30) as r:
            open(os.path.join(WORK, "logo.png"), "wb").write(r.read())
        logo = Image.open(os.path.join(WORK, "logo.png")).convert("RGBA")
    except Exception as e:  # noqa: BLE001
        print("sem logo:", e)
    feitos = []
    for s in escolhidas:
        try:
            feitos.append(fazer(s, logo, os.environ.get("PREVIA") == "1"))
        except Exception as e:  # noqa: BLE001
            print(f"ERRO {s['title']}: {e}")
    print("YT_JSON=" + json.dumps(feitos, ensure_ascii=False))
    if not feitos:
        sys.exit(1)


main()
