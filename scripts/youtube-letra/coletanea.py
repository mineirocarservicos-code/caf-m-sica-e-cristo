"""Vídeo longo do YouTube (16:9): várias músicas inteiras em sequência, com a letra no meio
e cenários misturados no fundo (mar, chuva, cabana, fogueira). Ex.: "30 MINUTOS DE LOUVOR E ADORAÇÃO".

Variáveis: SLUGS (lista separada por vírgula; vazio = escolhe até passar de MINUTOS), MINUTOS (padrão 30),
NOME (slot no site, padrão coletanea-1), TITULO (texto da capa)."""
import json
import os
import subprocess
import sys

os.environ["FORMATO"] = "16:9"
os.environ.setdefault("VFUNDO", "misto")
os.environ["SEM_ENVIO"] = "1"
sys.path.insert(0, os.path.dirname(__file__))
import fazer as F  # noqa: E402

import requests  # noqa: E402
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont  # noqa: E402

# fundo da capa: plateia num show com as luzes do palco (Mixkit, licença livre)
FUNDO_CAPA = os.environ.get("FUNDO_CAPA", "48504")


def capa_coletanea(titulo, arq, fundo_jpg):
    """Capa própria dos vídeos longos ("30 MINUTOS DE ADORAÇÃO"): plateia em adoração no fundo,
    faixa larga no meio com o título bem grande e o logo do Café, Música e Cristo em destaque,
    grande e inclinado, saindo pela borda da tela."""
    W, H = 1280, 720
    bg = Image.open(fundo_jpg).convert("RGB")
    esc = max(W / bg.width, H / bg.height)
    bg = bg.resize((int(bg.width * esc) + 1, int(bg.height * esc) + 1))
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    # tom quente (dourado) e mais escuro para o texto aparecer
    bg = ImageEnhance.Color(bg).enhance(0.8)
    quente = Image.new("RGB", (W, H), (120, 70, 20))
    bg = Image.blend(bg, quente, 0.15)
    bg = ImageEnhance.Contrast(ImageEnhance.Brightness(bg).enhance(1.15)).enhance(1.1)
    img = bg.convert("RGBA")
    # escurece um pouco as bordas
    vin = Image.new("L", (W, H), 0)
    dv = ImageDraw.Draw(vin)
    dv.ellipse((-200, -160, W + 200, H + 160), fill=255)
    vin = vin.filter(ImageFilter.GaussianBlur(120))
    img = Image.composite(img, Image.new("RGBA", (W, H), (0, 0, 0, 255)), vin)

    anton = None
    for c in ["work/fonts/anton.woff", "work/fonts/Anton-Regular.ttf"]:
        if os.path.exists(c):
            anton = c
    fa = (lambda t: ImageFont.truetype(anton, t)) if anton else (lambda t: F.fonte("bold", t))

    # faixa no meio
    fy0, fy1 = 330, 540
    faixa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    df = ImageDraw.Draw(faixa)
    df.polygon([(0, fy0 + 18), (W, fy0 - 18), (W, fy1 - 18), (0, fy1 + 18)], fill=(240, 145, 74, 238))
    sombra = faixa.filter(ImageFilter.GaussianBlur(14))
    img = Image.alpha_composite(img, Image.eval(sombra, lambda v: v // 2) if False else sombra)
    img = Image.alpha_composite(img, faixa)
    d = ImageDraw.Draw(img)
    texto = titulo.upper()
    # quebra em 2 linhas equilibradas ("30 MINUTOS / DE ADORAÇÃO")
    pal = texto.split()
    if len(pal) >= 2:
        k = min(range(1, len(pal)), key=lambda k: abs(len(" ".join(pal[:k])) - len(" ".join(pal[k:]))))
        linhas = [" ".join(pal[:k]), " ".join(pal[k:])]
    else:
        linhas = [texto]
    area_x0, area_x1 = 590, W - 50
    for tam in range(170, 40, -4):
        f = fa(tam)
        bb = [d.textbbox((0, 0), l, font=f) for l in linhas]
        lh = max(b[3] - b[1] for b in bb) * 1.0
        if all(b[2] - b[0] <= area_x1 - area_x0 for b in bb) and lh * len(linhas) <= (fy1 - fy0) - 14:
            break
    cx, cy = (area_x0 + area_x1) / 2, (fy0 + fy1) / 2
    y = cy - lh * len(linhas) / 2
    for l in linhas:
        d.text((cx + 4, y + lh / 2 + 5), l, font=f, fill=(60, 25, 5, 160), anchor="mm")
        d.text((cx, y + lh / 2), l, font=f, fill=(255, 250, 240), anchor="mm")
        y += lh
    # linha de baixo
    sub = "LOUVOR E ADORAÇÃO  •  MÚSICAS AUTORAIS  •  DANI MARTINS"
    fs = F.fonte("bold", 24)
    while d.textlength(sub, font=fs) > area_x1 - area_x0 and fs.size > 12:
        fs = F.fonte("bold", fs.size - 1)
    d.text((cx, fy1 + 44), sub, font=fs, fill=(255, 236, 210), anchor="mm")

    # logo grande, inclinado, saindo pela borda de cima e da esquerda
    logo = Image.open("scripts/youtube-letra/capa-modelo.png").convert("RGBA").crop((0, 0, 652, 720))
    alt = 520
    logo = logo.resize((int(logo.width * alt / logo.height), alt))
    borda = Image.new("RGBA", (logo.width + 24, logo.height + 24), (255, 250, 240, 255))
    borda.paste(logo, (12, 12))
    rot = borda.rotate(8, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", (W + 400, H + 400), (0, 0, 0, 0))
    px, py = -30, -60
    msk = rot.split()[3].point(lambda v: 170 if v else 0)
    sh.paste(Image.new("RGBA", rot.size, (0, 0, 0, 255)), (px + 200 + 16, py + 200 + 22), msk)
    sh = sh.filter(ImageFilter.GaussianBlur(18)).crop((200, 200, 200 + W, 200 + H))
    img = Image.alpha_composite(img, sh)
    img.alpha_composite(rot, (px, py)) if px >= 0 and py >= 0 else img.paste(rot, (px, py), rot)
    img.convert("RGB").save(arq, quality=92)




def hms(t):
    t = int(t)
    return f"{t // 60:02d}:{t % 60:02d}" if t < 3600 else f"{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}"


def main():
    minutos = float(os.environ.get("MINUTOS", "30"))
    nome = os.environ.get("NOME", "coletanea-1")
    titulo_capa = os.environ.get("TITULO", "30 MINUTOS DE LOUVOR E ADORAÇÃO")
    lista = requests.get(f"{F.BASE}/api/status-videos?todas=1", timeout=60).json().get("songs", [])
    com_letra = [s for s in lista if s.get("audio") and isinstance(s.get("cues"), list) and len(s["cues"]) >= 8]
    pedido = [x.strip() for x in os.environ.get("SLUGS", "").split(",") if x.strip()]
    extras = [x.strip() for x in os.environ.get("EXTRAS", "").split(",") if x.strip()]
    por_slug = {s["slug"]: s for s in lista if s.get("audio")}
    if pedido:
        # na ordem pedida; ministrações (sem letra sincronizada) entram quando pedidas pelo nome
        escolhidas = [por_slug[k] for k in pedido if k in por_slug and (por_slug[k] in com_letra or k.startswith("ministracao"))]
        faltam = [k for k in pedido if k not in por_slug]
        if faltam:
            print("Não estão no site:", ", ".join(faltam))
        # depois, completa com as extras até dar o tempo pedido
        escolhidas += [por_slug[k] for k in extras if k in por_slug and por_slug[k] in com_letra and k not in pedido]
    else:
        escolhidas = com_letra
    feitos, total = [], 0.0
    for s in escolhidas:
        if (not pedido or s["slug"] not in pedido) and total >= minutos * 60:
            break
        try:
            r = F.fazer(s, None, False)
        except Exception as e:  # noqa: BLE001
            print(f"ERRO {s['title']}: {e}")
            continue
        r["inicio"] = total
        total += r["seconds"]
        feitos.append(r)
        print(f"  + {s['title']} ({hms(r['seconds'])}) — total {hms(total)}")
    if not feitos:
        raise SystemExit("nenhuma música")
    lst = os.path.join(F.WORK, "coletanea.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{r['arquivo']}'\n" for r in feitos)
    out = os.path.join(F.WORK, "coletanea.mp4")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                           "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out])
    capa = os.path.join(F.WORK, "coletanea-capa.jpg")
    fundo_capa = os.path.join(F.WORK, "fundo-capa.jpg")
    try:
        vid = os.path.join(F.WORK, "fundo-capa.mp4")
        F.baixar(f"https://assets.mixkit.co/videos/{FUNDO_CAPA}/{FUNDO_CAPA}-720.mp4", vid, 120)
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", "8", "-i", vid, "-frames:v", "1", "-q:v", "2", fundo_capa])
        capa_arq = os.environ.get("CAPA_ARQ", "").strip()
        if capa_arq and os.path.exists(capa_arq):
            Image.open(capa_arq).convert("RGB").resize((1280, 720), Image.LANCZOS).save(capa, quality=92)
        else:
            capa_coletanea(titulo_capa, capa, fundo_capa)
    except Exception as e:  # noqa: BLE001
        print("capa com plateia falhou, usando a capa padrão:", e)
        F.capa_youtube(titulo_capa, capa)
    os.makedirs("previa", exist_ok=True)
    Image.open(capa).resize((960, 540)).save("previa/capa.jpg", quality=85)
    # prévia curta (1 min do começo) para o Daniel ver antes de postar
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", out, "-t", "60", "-c", "copy", "previa/previa-1min.mp4"])
    capitulos = "\n".join(f"{hms(r['inicio'])} {r['title']}" for r in feitos)
    desc = (
        "Eu espero que essas músicas levem para você paz, esperança e que o amor de Jesus possa encontrar você. 🙏☕\n\n"
        f"🎶 Músicas deste vídeo:\n{capitulos}\n\n"
        "Músicas autorais e ministrações de Dani.\n\n"
        "🎤 Quer gravar alguma dessas músicas? Faça contato pelo site: https://cafemusicaecristo.com.br\n\n"
        "☕ Café, Música e Cristo: ouça mais músicas, leitura, livro, devocional, jogos e área Kids, tudo num só lugar e de graça.\n"
        "🌐 https://cafemusicaecristo.com.br\n\n"
        "#musicagospel #louvor #adoração #musicacristã #jesus #musicaautoral #louvoreadoração #cafemusicaecristo #danimartins"
    )
    with open("previa/descricao.txt", "w") as f:
        f.write(desc)
    url = F.api({"action": "upload", "slot": nome})["url"]
    with open(out, "rb") as f:
        put = requests.put(url, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=1800)
    if not put.ok:
        raise RuntimeError(f"envio {put.status_code}: {put.text[:200]}")
    cu = F.api({"action": "upload", "slot": f"{nome}-capa", "ext": "jpg"})["url"]
    with open(capa, "rb") as f:
        requests.put(cu, data=f, headers={"content-type": "image/jpeg", "x-upsert": "true"}, timeout=120)
    info = {"video": f"{F.BASE}/f/audio/auto/{nome}.mp4", "capa": f"{F.BASE}/f/audio/auto/{nome}-capa.jpg",
            "duracao": hms(total), "mb": round(os.path.getsize(out) / 1e6, 1), "musicas": [r["title"] for r in feitos], "descricao": desc}
    json.dump(info, open("previa/coletanea.json", "w"), ensure_ascii=False, indent=2)
    print("COLETANEA_JSON=" + json.dumps(info, ensure_ascii=False))


if __name__ == "__main__":
    main()
