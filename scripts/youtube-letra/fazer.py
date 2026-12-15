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

import requests
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = os.environ.get("SITE_URL", "https://cafemusicaecristo.com.br")
VERTICAL = os.environ.get("FORMATO", "") == "vertical"
W, H = (1080, 1920) if VERTICAL else (1920, 1080)
CLIPE = float(os.environ.get("CLIPE", "0"))  # vertical: 0 = música inteira, do começo ao fim (pedido do Daniel)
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


def texto_sombra(img, xy, texto, f, cor, anchor="mm"):
    """Texto com sombra suave, para ler bem em cima do vídeo."""
    sombra = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sombra).text((xy[0], xy[1] + 3), texto, font=f, fill=(0, 0, 0, 200), anchor=anchor)
    sombra = sombra.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(sombra)
    ImageDraw.Draw(img).text(xy, texto, font=f, fill=cor, anchor=anchor)


def camada(titulo, atual, proxima, tipo):
    """Camada transparente (PNG) que vai por cima do vídeo de fundo do Daniel.
    O fundo já tem o logo em cima e o "Ouça também" embaixo; aqui vai só a letra e o site."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if tipo == "capa":
        f1 = fonte("bold", 96 if VERTICAL else 110)
        linhas = quebra(d, titulo, f1, 900 if VERTICAL else 1400)
        y = H / 2 - (len(linhas) * 128) / 2 - 40
        for l in linhas:
            texto_sombra(img, (W / 2, y + 64), l, f1, CREME + (255,))
            y += 128
        texto_sombra(img, (W / 2, y + 34), "escrita por dani", fonte("reg", 36), LARANJA + (255,))
    elif tipo == "linha":
        f1 = fonte("bold", 84 if VERTICAL else 92)
        linhas = quebra(d, atual, f1, 940 if VERTICAL else 1500)
        if len(linhas) > (3 if VERTICAL else 2):
            f1 = fonte("bold", 66 if VERTICAL else 72)
            linhas = quebra(d, atual, f1, 960 if VERTICAL else 1550)
        lh = int(f1.size * 1.22)
        y = H / 2 - len(linhas) * lh / 2 - 30
        for l in linhas:
            texto_sombra(img, (W / 2, y + lh / 2), l, f1, CREME + (255,))
            y += lh
        if proxima:
            f2 = fonte("reg", 48)
            y += 30
            for l in quebra(d, proxima, f2, 900 if VERTICAL else 1400)[:2]:
                texto_sombra(img, (W / 2, y + 30), l, f2, (190, 182, 170, 235))
                y += 60
    # site sempre embaixo, no centro
    if VERTICAL or tipo == "capa":
        texto_sombra(img, (W / 2, H - (150 if VERTICAL else 70)), "www.cafemusicaecristo.com.br", fonte("semi", 38), CREME + (230,))
    else:
        # 16:9 estilo telão: nome da música no cantinho do rodapé (esquerda) e o site à direita
        texto_sombra(img, (60, H - 60), titulo, fonte("semi", 36), LARANJA + (240,), anchor="lm")
        texto_sombra(img, (W - 60, H - 60), "cafemusicaecristo.com.br", fonte("semi", 30), CREME + (210,), anchor="rm")
    return img


def capa_youtube(titulo, arq):
    """Capa do YouTube (1280x720): modelo do Daniel com o nome da música no quadro da direita."""
    img = Image.open("scripts/youtube-letra/capa-modelo.png").convert("RGB")
    d = ImageDraw.Draw(img)
    fonte_capa = None
    for c in ["work/fonts/anton.woff", "work/fonts/Anton-Regular.ttf"]:
        if os.path.exists(c):
            fonte_capa = c
    texto = titulo.upper()
    for tam in range(96, 40, -4):
        f = ImageFont.truetype(fonte_capa, tam) if fonte_capa else fonte("bold", tam)
        linhas = quebra(d, texto, f, 440)
        # linhas equilibradas: "ESCUTO / A VOZ" em vez de "ESCUTO A / VOZ"
        palavras = texto.split()
        if len(linhas) == 2 and len(palavras) >= 2:
            melhor = min(range(1, len(palavras)), key=lambda k: abs(d.textlength(" ".join(palavras[:k]), font=f) - d.textlength(" ".join(palavras[k:]), font=f)))
            a, b = " ".join(palavras[:melhor]), " ".join(palavras[melhor:])
            if max(d.textlength(a, font=f), d.textlength(b, font=f)) <= 440:
                linhas = [a, b]
        lh = tam * 1.08
        if len(linhas) * lh <= 430 and all(d.textlength(l, font=f) <= 440 for l in linhas):
            break
    cx, cy = 948, 360
    y = cy - len(linhas) * lh / 2
    for l in linhas:
        d.text((cx, y + lh / 2), l, font=f, fill=(10, 10, 10), anchor="mm")
        y += lh
    img.save(arq, quality=92)


def capa_vertical(titulo, arq):
    """Capa em pé (1080x1920) para TikTok/Shorts: o cartão do Café, Música e Cristo do modelo
    em cima e o nome da música embaixo, no quadro de borda arredondada, como na capa do YouTube."""
    CREME = (245, 241, 232)
    img = Image.new("RGB", (1080, 1920), CREME)
    modelo = Image.open("scripts/youtube-letra/capa-modelo.png").convert("RGB")
    cartao = modelo.crop((0, 0, 652, 720)).resize((978, 1080), Image.LANCZOS)
    img.paste(cartao, (51, 0))
    d = ImageDraw.Draw(img)
    caixa = (90, 1170, 990, 1800)
    d.rounded_rectangle(caixa, radius=36, outline=(10, 10, 10), width=4)
    fonte_capa = None
    for c in ["work/fonts/anton.woff", "work/fonts/Anton-Regular.ttf", "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"]:
        if os.path.exists(c):
            fonte_capa = c
    texto = titulo.upper()
    larg = caixa[2] - caixa[0] - 100
    alt = caixa[3] - caixa[1] - 80
    for tam in range(170, 50, -6):
        f = ImageFont.truetype(fonte_capa, tam) if fonte_capa else fonte("bold", tam)
        linhas = quebra(d, texto, f, larg)
        palavras = texto.split()
        if len(linhas) == 2 and len(palavras) >= 2:
            melhor = min(range(1, len(palavras)), key=lambda k: abs(d.textlength(" ".join(palavras[:k]), font=f) - d.textlength(" ".join(palavras[k:]), font=f)))
            a, b = " ".join(palavras[:melhor]), " ".join(palavras[melhor:])
            if max(d.textlength(a, font=f), d.textlength(b, font=f)) <= larg:
                linhas = [a, b]
        lh = tam * 1.08
        if len(linhas) * lh <= alt and all(d.textlength(l, font=f) <= larg for l in linhas):
            break
    cx, cy = (caixa[0] + caixa[2]) / 2, (caixa[1] + caixa[3]) / 2
    y = cy - len(linhas) * lh / 2
    for l in linhas:
        d.text((cx, y + lh / 2), l, font=f, fill=(10, 10, 10), anchor="mm")
        y += lh
    img.save(arq, quality=92)


def baixar(url, arq, limite=None):
    """Baixa um arquivo; com limite (segundos), desiste se o download se arrastar (evita travar)."""
    import time
    t0 = time.time()
    with requests.get(url, stream=True, timeout=60, headers={"User-Agent": "Mozilla/5.0"}) as r:
        r.raise_for_status()
        with open(arq, "wb") as f:
            for b in r.iter_content(1 << 20):
                f.write(b)
                if limite and time.time() - t0 > limite:
                    raise TimeoutError(f"download lento demais: {url}")


# Cenários gratuitos do Mixkit (licença livre para vídeos), misturados em cada vídeo
CENARIOS = {
    "mar": [7271, 9294, 44370, 15169, 17972, 48525],
    "chuva": [2846, 2716, 22729, 6890, 18312, 2206, 18308, 4331],
    "cabana": [2738, 551, 552, 14218, 11145, 34899, 9753],
    "fogueira": [47818, 47311, 23495, 51633, 31352, 513],
}


def cenario_misto(slug, n=12):
    """Lista "mixkit:<id>" misturando mar, chuva, cabana e fogueira, diferente para cada música."""
    import random
    rnd = random.Random(slug)
    grupos = {k: rnd.sample(v, len(v)) for k, v in CENARIOS.items()}
    ordem = list(grupos)
    rnd.shuffle(ordem)
    out = []
    while len(out) < n:
        for k in ordem:
            if grupos[k]:
                out.append(f"mixkit:{grupos[k].pop()}")
    return ",".join(out[:n])



def encher_cenario(fundo_mp4, pasta, dur, seg):
    """Monta o fundo de cenários com a duração inteira da música e relógio contínuo.
    Sem isso a letra sumia depois do primeiro cenário (o tempo do vídeo pulava na troca de clipe)."""
    lst_c = os.path.join(pasta, "cenarios.txt")
    if not os.path.exists(lst_c):
        return fundo_mp4
    clipes = [l for l in open(lst_c).read().splitlines() if l.strip()]
    vezes = int((dur + 5) // (seg * max(1, len(clipes)))) + 1
    lst_cheio = os.path.join(pasta, "cenarios-cheio.txt")
    with open(lst_cheio, "w") as f:
        f.write("\n".join(clipes * vezes) + "\n")
    cheio = os.path.join(pasta, "cenario-cheio.mp4")
    # todos os clipes já estão em 30 quadros/s: só renumera o tempo, quadro a quadro
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-fflags", "+genpts", "-f", "concat", "-safe", "0", "-i", lst_cheio,
                           "-t", f"{dur + 1:.2f}", "-an", "-vf", "setpts=N/(30*TB),format=yuv420p", "-r", "30",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", cheio], timeout=1200)
    return cheio

def cenario(lista, pasta, seg=9, w=1080, h=1920):
    """Fundo de cenário em pé (1080x1920): vários clipes (mar, chuva, fogueira...) em sequência,
    cada um com ~9 s, um pouco escurecidos para a letra aparecer. Aceita links ou "mixkit:<id>"
    (vídeos gratuitos do Mixkit, licença livre para vídeos)."""
    partes = []
    for k, item in enumerate([x.strip() for x in lista.split(",") if x.strip()]):
        bruto = os.path.join(pasta, f"c{k}.orig")
        if item.startswith("mixkit:"):
            vid = item.split(":", 1)[1]
            for q in ("720", "1080", "360"):
                try:
                    baixar(f"https://assets.mixkit.co/videos/{vid}/{vid}-{q}.mp4", bruto, limite=90)
                    break
                except Exception:  # noqa: BLE001
                    continue
            else:
                print(f"cenário {item} não baixou")
                continue
        elif item.startswith("http"):
            baixar(item, bruto)
        else:
            bruto = os.path.abspath(item)
        saida = os.path.join(pasta, f"c{k}.mp4")
        subprocess.check_call([
            "ffmpeg", "-v", "error", "-y", "-i", bruto, "-t", str(seg), "-an",
            "-vf", f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps=30,"
                   "eq=brightness=-0.12:saturation=1.05,vignette=PI/5,setsar=1,format=yuv420p",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", saida,
        ], timeout=600)
        # clipe vazio ou curto demais travaria o ffmpeg no loop infinito do fundo: fica de fora
        try:
            if duracao(saida) < 2:
                print(f"cenário {item} curto demais, fora")
                continue
        except Exception:  # noqa: BLE001
            print(f"cenário {item} com defeito, fora")
            continue
        partes.append(saida)
    if not partes:
        return os.path.abspath("scripts/youtube-letra/fundo.mp4")
    lst = os.path.join(pasta, "cenarios.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{x}'\n" for x in partes)
    final = os.path.join(pasta, "cenario.mp4")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", final])
    return final


def descricao(song):
    letra = re.sub(r"[ \t]+", " ", song.get("lyrics") or "").strip()
    letra = re.sub(r"\n\s*\n+", "\n\n", letra)
    t = song["title"]
    partes = [
        "Eu espero que essa música leve para você paz, esperança e que o amor de Jesus possa encontrar você. 🙏☕",
        f"🎶 {t} (letra)",
        letra,
        "Música autoral escrita por Dani.",
        "🎤 Quer gravar essa música? Faça contato pelo site: https://cafemusicaecristo.com.br",
        "☕ Café, Música e Cristo: ouça mais músicas, leitura, livro, devocional, jogos e área Kids, tudo num só lugar e de graça.\n🌐 https://cafemusicaecristo.com.br\n"
        + f"🎧 Ouça \"{t}\" no site: {song['url']}",
        "#musicagospel #louvor #adoração #musicacristã #jesus #musicaautoral #cafemusicaecristo #danimartins",
    ]
    return "\n\n".join(p for p in partes if p)[:4900]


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
    inicio_audio = 0.0
    refrao = cues[len(cues) // 3]["text"] if cues else song["title"]
    if VERTICAL and cues:
        # refrão = a linha que mais se repete (vai na legenda); o vídeo é a música inteira
        norm = lambda t: re.sub(r"\s+", " ", re.sub(r"[^\w\s]", "", t.lower())).strip()  # noqa: E731
        conta = {}
        for c in cues:
            conta[norm(c["text"])] = conta.get(norm(c["text"]), 0) + 1
        alvo = max(cues, key=lambda c: (conta[norm(c["text"])], -c["t"]))
        if conta[norm(alvo["text"])] < 2:
            alvo = cues[len(cues) // 3]
        refrao = alvo["text"]
        # música do começo; só corta o fim se CLIPE for dado
        inicio_audio = 0.0
        fim_clipe = min(dur, CLIPE) if CLIPE > 0 else dur
        # a linha que já estava sendo cantada no começo do trecho também entra
        antes = [c for c in cues if c["t"] <= inicio_audio]
        dentro = [c for c in cues if inicio_audio < c["t"] < fim_clipe]
        cues = ([{"t": 2.5, "text": antes[-1]["text"]}] if antes and (not dentro or dentro[0]["t"] - inicio_audio > 2.5) else []) + [
            {"t": c["t"] - inicio_audio, "text": c["text"]} for c in dentro
        ]
        dur = fim_clipe - inicio_audio
    segs = []  # (tipo, linha, proxima, inicio, fim)
    primeiro = cues[0]["t"] if cues else dur
    segs.append(("capa", "", "", 0.0, max(primeiro, 0.1)))
    for i, c in enumerate(cues):
        fim = cues[i + 1]["t"] if i + 1 < len(cues) else dur
        if fim <= c["t"]:
            continue
        prox = cues[i + 1]["text"] if i + 1 < len(cues) else ""
        # a última frase cantada fica na tela até a próxima, mesmo no intervalo
        segs.append(("linha", c["text"], prox, c["t"], fim))
    lista = []
    cache = {}
    for tipo, atual, prox, ini, fim in segs:
        chave = (tipo, atual, prox)
        if chave not in cache:
            arq = os.path.join(pasta, f"q{len(cache):04d}.png")
            camada(song["title"], atual, prox, tipo).save(arq)
            cache[chave] = arq
        lista.append((cache[chave], max(0.04, fim - ini)))
    concat = os.path.join(pasta, "lista.txt")
    with open(concat, "w") as f:
        for arq, d in lista:
            f.write(f"file '{arq}'\nduration {d:.3f}\n")
        f.write(f"file '{lista[-1][0]}'\n")
    out = os.path.join(pasta, "video.mp4")
    fundo_mp4 = os.path.abspath("scripts/youtube-letra/fundo.mp4")
    if VERTICAL:
        # fundo em pé: o vídeo do Daniel preenchendo a tela, com o logo (em cima) recortado do próprio
        # vídeo. Sem o "Ouça também" (Spotify/Deezer), a pedido do Daniel.
        # O primeiro 1,5 s mostra a capa em pé (Café, Música e Cristo + nome da música), que vira a capa do vídeo.
        capa_v = os.path.join(pasta, "capa-vertical.jpg")
        capa_vertical(song["title"], capa_v)
        # VFUNDO: vídeo de cenário (mar, chuva, fogueira...) no lugar do fundo de sempre
        vf = os.environ.get("VFUNDO", "").strip()
        if vf:
            fundo_mp4 = cenario(cenario_misto(slug) if vf == "misto" else vf, pasta)
            fundo_mp4 = encher_cenario(fundo_mp4, pasta, dur, 9)
            logo_png = os.path.join(pasta, "logo.png")
            subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", os.path.abspath("scripts/youtube-letra/fundo.mp4"),
                                   "-frames:v", "1", "-vf", "crop=300:300:1564:0,scale=330:330", logo_png])
            topo = (
                f"[0:v]fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p[b];"
                f"movie={logo_png}[logo];[b][logo]overlay=(W-w)/2:110[b2];"
            )
        else:
            topo = (
                "[0:v]fps=30,split=2[f0][f1];"
                "[f0]scale=-2:1920,crop=1080:1920,format=yuv420p[b];"
                "[f1]crop=300:300:1564:0,scale=390:390[logo];"
                "[b][logo]overlay=(W-w)/2:90[b2];"
            )
        filtro = (
            topo +
            "[1:v]fps=30,setpts=N/(30*TB),format=rgba[t];[b2][t]overlay=0:0:format=auto:eof_action=repeat[b3];"
            # chamada para seguir: botão "+ SEGUIR" algumas vezes no meio e a tela final nos últimos 6 s
            f"[3:v]format=rgba[cta];[b3][cta]overlay=0:1215:enable='between(t,8,14)+between(t,{dur / 2 - 3:.2f},{dur / 2 + 3:.2f})'[b4];"
            f"[4:v]format=rgba[fim];[b4][fim]overlay=0:0:enable='gte(t,{max(0, dur - 6):.2f})'[b5];"
            "[5:v]scale=1080:1920,format=yuv420p[cv];[b5][cv]overlay=0:0:enable='lt(t,1.5)',format=yuv420p[v]"
        )
    elif os.environ.get("VFUNDO", "").strip():
        # 16:9 com cenários (mar, chuva, cabana, fogueira) e o logo no canto, como no fundo de sempre
        vf = os.environ["VFUNDO"].strip()
        fundo_mp4 = cenario(cenario_misto(slug, 16) if vf == "misto" else vf, pasta, seg=10, w=1920, h=1080)
        fundo_mp4 = encher_cenario(fundo_mp4, pasta, dur, 10)
        logo_png = os.path.join(pasta, "logo.png")
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", os.path.abspath("scripts/youtube-letra/fundo.mp4"),
                               "-frames:v", "1", "-vf", "crop=300:300:1564:0,scale=230:230", logo_png])
        filtro = (f"[0:v]scale=1920:1080,fps=30,format=yuv420p[b];movie={logo_png}[lg];[b][lg]overlay=W-w-50:40[b1];"
                  "[1:v]fps=30,setpts=N/(30*TB),format=rgba[t];[b1][t]overlay=0:0:format=auto:eof_action=repeat,format=yuv420p[v]")
    else:
        filtro = "[0:v]scale=1920:1080,fps=30,format=yuv420p[b];[1:v]fps=30,format=rgba[t];[b][t]overlay=0:0:format=auto,format=yuv420p[v]"
    subprocess.check_call([
        "ffmpeg", "-v", "error", "-y",
        "-stream_loop", "-1", "-i", fundo_mp4,
        "-f", "concat", "-safe", "0", "-i", concat,
        "-ss", f"{inicio_audio:.2f}", "-i", mp3,
        *(["-loop", "1", "-i", os.path.abspath("scripts/cta/barra-1080.png"),
            "-loop", "1", "-i", os.path.abspath("scripts/cta/final-1080x1920.png"),
            "-loop", "1", "-i", capa_v] if VERTICAL else []),
        "-filter_complex", filtro,
        "-map", "[v]", "-map", "2:a", "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-maxrate", "1300k" if not VERTICAL else "2500k",
        "-bufsize", "2600k" if not VERTICAL else "5000k",
        "-c:a", "aac", "-b:a", "160k",
        "-af", f"afade=t=out:st={max(0, dur - 1.5):.2f}:d=1.5" if VERTICAL else "anull",
        "-movflags", "+faststart", out,
    ], timeout=2400)
    if previa:
        for k, t in enumerate([max(1, primeiro / 2), cues[len(cues) // 2]["t"] + 0.5 if cues else 30]):
            subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", out, "-frames:v", "1", "-vf", "scale=960:-1", f"previa/{slug}-{k}.jpg"])
    capa = os.path.join(pasta, "capa.jpg")
    if VERTICAL:
        capa = capa_v  # capa em pé para TikTok/Shorts/Reels
    else:
        capa_youtube(song["title"], capa)
    if previa:
        im_c = Image.open(capa)
        im_c.resize((im_c.width // 2, im_c.height // 2)).save(f"previa/{slug}-capa.jpg", quality=85)
    mb = os.path.getsize(out) / 1e6
    if os.environ.get("SEM_ENVIO") == "1":  # usado pela coletânea: só gera o arquivo
        return {"slug": slug, "title": song["title"], "arquivo": out, "seconds": dur}
    slot = f"youtube-short-{slug}" if VERTICAL else f"youtube-{slug}"
    modelo = os.environ.get("MODELO", "").strip()  # teste de modelo: salva em outro nome e não marca no painel
    if modelo:
        slot = f"modelo-{modelo}-{slug}"
    url = api({"action": "upload", "slot": slot})["url"]
    with open(out, "rb") as f:
        put = requests.put(url, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=600)
    if not put.ok:
        raise RuntimeError(f"envio {put.status_code}: {put.text[:200]}")
    publico = f"{BASE}/f/audio/auto/{slot}.mp4"
    chk = requests.get(publico, headers={"Range": "bytes=0-1023"}, timeout=60)
    if not chk.ok:
        raise RuntimeError(f"link público não abriu ({chk.status_code})")
    capa_url = ""
    try:
        cu = api({"action": "upload", "slot": f"{slot}-capa", "ext": "jpg"})["url"]
        with open(capa, "rb") as f:
            if requests.put(cu, data=f, headers={"content-type": "image/jpeg", "x-upsert": "true"}, timeout=120).ok:
                capa_url = f"{BASE}/f/audio/auto/{slot}-capa.jpg"
    except Exception as e:  # noqa: BLE001
        print("capa não enviada:", e)
    try:
        if modelo:
            raise RuntimeError("modelo de teste")
        api({"action": "youtube-marcar", "slug": f"short-{slug}" if VERTICAL else slug, "status": "feito", "video": publico, "capa": capa_url})
    except Exception as e:  # noqa: BLE001
        print("não marquei no painel:", e)
    print(f"ok {song['title']}: {dur:.0f}s, {mb:.1f} MB, {len(cues)} linhas → {publico}")
    return {"slug": slug, "title": song["title"], "video": publico, "capa": capa_url,
            "titulo": f"{song['title'].upper()} | ADORAÇÃO GOSPEL | dani - Café, Música e Cristo"[:100], "descricao": descricao(song),
            "refrao": refrao, "formato": "vertical" if VERTICAL else "16:9", "page": song["url"], "seconds": round(dur), "lyrics": song.get("lyrics", "")}


def main():
    lista = requests.get(f"{BASE}/api/status-videos?todas=1", timeout=60).json().get("songs", [])
    com_letra = [s for s in lista if s.get("audio") and isinstance(s.get("cues"), list) and len(s["cues"]) >= 8]
    pedido = os.environ.get("SLUGS", "").strip()
    if pedido == "proxima":
        # a próxima música (na ordem do site) que ainda não tem vídeo do YouTube
        feitos_antes = api({"action": "youtube-status"}).get("videos", {})
        chave = (lambda x: f"short-{x}") if VERTICAL else (lambda x: x)
        escolhidas = [s for s in com_letra if chave(s["slug"]) not in feitos_antes][:1]
        if not escolhidas:
            print("Todas as músicas com letra já têm vídeo do YouTube.")
            print("YT_JSON=[]")
            return
    elif pedido and pedido != "todas":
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
        logo = Image.open("public/icons/icon-512.png").convert("RGBA")  # ícone da xícara, do próprio repositório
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


if __name__ == "__main__":
    main()
