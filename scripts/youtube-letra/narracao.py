"""Vídeo em pé (TikTok/Reels) com mensagem motivacional NARRADA (voz de homem), frases na tela
acompanhando a fala, fundo de cenários (mar, chuva, cabana, fogueira), logo, site e chamada para seguir.

Variáveis: TEXTO (mensagem; frases separadas por ponto), TITULO (gancho que aparece no começo),
VOZ (padrão pt-BR-AntonioNeural), NOME (slot no site), CENARIOS (lista mixkit:<id> ou "misto")."""
import asyncio
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
os.environ["FORMATO"] = "vertical"
import fazer as F  # noqa: E402
import edge_tts  # noqa: E402
import requests  # noqa: E402
from PIL import Image, ImageDraw, ImageFilter  # noqa: E402

W, H = 1080, 1920
CREME = (244, 240, 232)
LARANJA = (240, 145, 74)


async def falar(texto, voz, mp3):
    """Gera a narração e devolve o tempo (s) de cada frase."""
    com = edge_tts.Communicate(texto, voz, rate="-6%", pitch="-2Hz", boundary="SentenceBoundary")
    frases = []
    with open(mp3, "wb") as f:
        async for c in com.stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] in ("SentenceBoundary", "WordBoundary"):
                frases.append({"t": c["offset"] / 1e7, "d": c["duration"] / 1e7, "texto": c["text"]})
    return frases


def tela(texto, destaque=False):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f = F.fonte("bold", 70 if not destaque else 84)
    linhas = F.quebra(d, texto, f, W - 170)
    lh = f.size * 1.25
    y0 = H / 2 - len(linhas) * lh / 2 - 40
    sombra = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sombra)
    for i, l in enumerate(linhas):
        ds.text((W / 2, y0 + i * lh + lh / 2 + 4), l, font=f, fill=(0, 0, 0, 230), anchor="mm")
    img.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(8)))
    for i, l in enumerate(linhas):
        d.text((W / 2, y0 + i * lh + lh / 2), l, font=f, fill=(LARANJA if destaque else CREME) + (255,), anchor="mm")
    d.text((W / 2, H - 150), "cafemusicaecristo.com.br", font=F.fonte("semi", 40), fill=CREME + (235,), anchor="mm")
    return img


def main():
    texto = os.environ["TEXTO"].strip()
    titulo = os.environ.get("TITULO", "").strip()
    voz = os.environ.get("VOZ", "pt-BR-AntonioNeural")
    nome = os.environ.get("NOME", "narracao-teste")
    pasta = os.path.join(F.WORK, nome)
    os.makedirs(pasta, exist_ok=True)
    mp3 = os.path.join(pasta, "voz.mp3")
    frases = asyncio.run(falar(texto, voz, mp3))
    dur_voz = F.duracao(mp3)
    dur = dur_voz + 5.5  # tempo para a tela final de seguir
    print(f"narração {dur_voz:.1f}s, {len(frases)} frases")
    # camadas: gancho no começo, depois cada frase no tempo da fala
    trechos = []
    if titulo:
        trechos.append((0.0, max(1.2, frases[0]["t"] if frases else 1.5), tela(titulo, True)))
    for i, fr in enumerate(frases):
        fim = frases[i + 1]["t"] if i + 1 < len(frases) else dur_voz + 0.4
        trechos.append((fr["t"], fim, tela(fr["texto"])))
    lst = os.path.join(pasta, "camadas.txt")
    with open(lst, "w") as f:
        ant = 0.0
        vazio = os.path.join(pasta, "vazio.png")
        Image.new("RGBA", (W, H), (0, 0, 0, 0)).save(vazio)
        for k, (a, b, im) in enumerate(trechos):
            if a > ant + 0.01:
                f.write(f"file '{vazio}'\nduration {a - ant:.3f}\n")
            arq = os.path.join(pasta, f"t{k}.png")
            im.save(arq)
            f.write(f"file '{arq}'\nduration {b - a:.3f}\n")
            ant = b
        f.write(f"file '{vazio}'\nduration {max(0.1, dur - ant):.3f}\nfile '{vazio}'\n")
    cen = os.environ.get("CENARIOS", "misto")
    fundo = F.cenario(F.cenario_misto(nome, 8) if cen == "misto" else cen, pasta, seg=7)
    logo = os.path.join(pasta, "logo.png")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", os.path.abspath("scripts/youtube-letra/fundo.mp4"),
                           "-frames:v", "1", "-vf", "crop=300:300:1564:0,scale=300:300", logo])
    out = os.path.join(pasta, "video.mp4")
    filtro = (
        "[0:v]fps=30,scale=1080:1920,format=yuv420p[b];"
        "[4:v]format=rgba[lg];[b][lg]overlay=(W-w)/2:110[b1];"
        "[1:v]fps=30,format=rgba[t];[b1][t]overlay=0:0:format=auto[b2];"
        f"[3:v]format=rgba[fim];[b2][fim]overlay=0:0:enable='gte(t,{dur_voz + 0.3:.2f})',format=yuv420p[v];"
        f"[2:a]apad=pad_dur=6,atrim=0:{dur:.2f},afade=t=out:st={dur - 1.5:.2f}:d=1.5[a]"
    )
    subprocess.check_call([
        "ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-i", fundo, "-f", "concat", "-safe", "0", "-i", lst,
        "-i", mp3, "-loop", "1", "-i", os.path.abspath("scripts/cta/final-1080x1920.png"), "-loop", "1", "-i", logo,
        "-filter_complex", filtro, "-map", "[v]", "-map", "[a]", "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out,
    ], timeout=1200)
    os.makedirs("previa", exist_ok=True)
    subprocess.check_call(["cp", out, f"previa/{nome}.mp4"])
    url = F.api({"action": "upload", "slot": nome})["url"]
    with open(out, "rb") as f:
        ok = requests.put(url, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=600).ok
    info = {"video": f"{F.BASE}/f/audio/auto/{nome}.mp4", "duracao": round(dur, 1), "enviado": ok}
    print("NARRACAO_JSON=" + json.dumps(info, ensure_ascii=False))


if __name__ == "__main__":
    main()
