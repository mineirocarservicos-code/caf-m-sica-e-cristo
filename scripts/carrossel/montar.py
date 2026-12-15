"""Carrossel de 5 imagens (1080x1350) para o feed do Instagram divulgando o site Café, Música e Cristo.
Usa prints reais do site (work/carrossel/*.png) dentro de um celular, o logo e as cores do site."""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "youtube-letra"))
os.environ.setdefault("FORMATO", "16:9")
import fazer as F  # noqa: E402

W, H = 1080, 1350
CREME = (244, 240, 232)
ESCURO = (22, 17, 14)
LARANJA = (240, 145, 74)
MARROM = (92, 58, 36)
PASTA = "work/carrossel"


def anton(t):
    for c in ["work/fonts/anton.woff", "work/fonts/Anton-Regular.ttf"]:
        if os.path.exists(c):
            return ImageFont.truetype(c, t)
    return F.fonte("bold", t)


def logo_card(alt):
    lg = Image.open("scripts/youtube-letra/capa-modelo.png").convert("RGBA").crop((0, 0, 652, 720))
    return lg.resize((int(lg.width * alt / lg.height), alt))


def sombra(img, caixa, raio=40, blur=30, alfa=150, desl=(0, 18)):
    s = Image.new("RGBA", img.size, (0, 0, 0, 0))
    x0, y0, x1, y1 = caixa
    ImageDraw.Draw(s).rounded_rectangle((x0 + desl[0], y0 + desl[1], x1 + desl[0], y1 + desl[1]), raio, fill=(0, 0, 0, alfa))
    img.alpha_composite(s.filter(ImageFilter.GaussianBlur(blur)))


def celular(img, print_png, cx, top, largura=520, inclina=0, alt_max=None):
    """Desenha um celular com o print do site dentro (só a parte de cima, se não couber)."""
    tela = Image.open(print_png).convert("RGB")
    alt_tela = int(largura * tela.height / tela.width)
    tela = tela.resize((largura, alt_tela))
    if alt_max and alt_tela > alt_max - 44:
        alt_tela = int(alt_max - 44)
        tela = tela.crop((0, 0, largura, alt_tela))
    borda = 22
    cw, ch = largura + borda * 2, alt_tela + borda * 2
    cel = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(cel)
    d.rounded_rectangle((0, 0, cw - 1, ch - 1), 70, fill=(18, 18, 20, 255))
    m = Image.new("L", tela.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, tela.width - 1, tela.height - 1), 52, fill=255)
    cel.paste(tela, (borda, borda), m)
    if inclina:
        cel = cel.rotate(inclina, expand=True, resample=Image.BICUBIC)
    x = int(cx - cel.width / 2)
    sombra(img, (x + 20, top + 20, x + cel.width - 20, top + cel.height), raio=70, blur=34, alfa=170)
    img.alpha_composite(cel, (x, top))


def textos(img, linhas, y, tam, cor, centro=W / 2, fonte=None, entre=1.2, largura=960):
    d = ImageDraw.Draw(img)
    f = fonte or anton(tam)
    out = []
    for l in linhas:
        out += F.quebra(d, l, f, largura)
    for l in out:
        d.text((centro, y), l, font=f, fill=cor, anchor="mt")
        y += int(tam * entre)
    return y


def selo(img, texto, cx, cy, cor_fundo=LARANJA, cor_txt=(255, 255, 255), tam=34):
    d = ImageDraw.Draw(img)
    f = F.fonte("bold", tam)
    w = d.textlength(texto, font=f)
    d.rounded_rectangle((cx - w / 2 - 34, cy - tam * 0.9, cx + w / 2 + 34, cy + tam * 0.9), tam, fill=cor_fundo)
    d.text((cx, cy), texto, font=f, fill=cor_txt, anchor="mm")


def numero(img, n, escuro):
    d = ImageDraw.Draw(img)
    f = F.fonte("bold", 26)
    d.text((W - 60, 60), f"{n}/5", font=f, fill=(CREME if escuro else MARROM), anchor="rm")


def rodape(img, escuro):
    d = ImageDraw.Draw(img)
    d.rectangle((0, H - 110, W, H), fill=(ESCURO if escuro else CREME) + (255,))
    f = F.fonte("semi", 30)
    d.text((W / 2, H - 60), "cafemusicaecristo.com.br", font=f, fill=(CREME if escuro else MARROM), anchor="mm")


def fundo(escuro):
    img = Image.new("RGBA", (W, H), ESCURO if escuro else CREME)
    # brilho suave laranja
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((W * 0.15, H * 0.35, W * 0.85, H * 1.05), fill=LARANJA + ((70,) if escuro else (55,)))
    img.alpha_composite(g.filter(ImageFilter.GaussianBlur(160)))
    return img


def s1():
    img = fundo(True)
    lg = logo_card(560)
    borda = Image.new("RGBA", (lg.width + 24, lg.height + 24), CREME + (255,))
    borda.paste(lg, (12, 12))
    rot = borda.rotate(-4, expand=True, resample=Image.BICUBIC)
    x = (W - rot.width) // 2
    sombra(img, (x + 30, 90, x + rot.width - 30, 90 + rot.height - 20), raio=20, blur=30, alfa=190)
    img.alpha_composite(rot, (x, 90))
    y = 90 + rot.height + 40
    y = textos(img, ["SEU MOMENTO A SÓS", "COM DEUS, TODO DIA"], y, 92, CREME)
    textos(img, ["Músicas de adoração, versículo do dia, devocional, jogos e muito mais."], y + 18, 36, (230, 220, 205),
           fonte=F.fonte("reg", 36), entre=1.3, largura=900)
    selo(img, "100% GRÁTIS  •  ARRASTA PRO LADO 👉".replace(" 👉", " →"), W / 2, H - 140)
    numero(img, 1, True)
    rodape(img, True)
    return img


def slide_tela(n, escuro, titulo, sub, print_png, chamada):
    img = fundo(escuro)
    cor = CREME if escuro else ESCURO
    y = textos(img, titulo, 90, 84, cor)
    y = textos(img, [sub], y + 6, 34, (225, 214, 198) if escuro else MARROM, fonte=F.fonte("reg", 34), entre=1.3, largura=900)
    topo = y + 30
    celular(img, print_png, W / 2, topo, largura=470, alt_max=(H - 120) - topo)
    # faixa de chamada por cima do celular, embaixo
    d = ImageDraw.Draw(img)
    f = F.fonte("bold", 34)
    w = d.textlength(chamada, font=f)
    yy = H - 190
    sombra(img, (W / 2 - w / 2 - 40, yy - 40, W / 2 + w / 2 + 40, yy + 40), raio=40, blur=16, alfa=140, desl=(0, 8))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((W / 2 - w / 2 - 40, yy - 40, W / 2 + w / 2 + 40, yy + 40), 40, fill=LARANJA)
    d.text((W / 2, yy), chamada, font=f, fill=(255, 255, 255), anchor="mm")
    numero(img, n, escuro)
    rodape(img, escuro)
    return img


def s5():
    img = fundo(True)
    y = textos(img, ["TUDO ISSO", "NUM SÓ LUGAR"], 110, 110, CREME)
    itens = ["🎧  Músicas autorais de adoração", "📖  Bíblia online e versículo do dia", "☕  Devocional com quiz",
             "🎬  Crie seu vídeo para os Stories", "🎮  Jogos bíblicos e área Kids"]
    f = F.fonte("bold", 40)
    d = ImageDraw.Draw(img)
    y += 40
    for it in itens:
        txt = it.split("  ", 1)[1]
        d.rounded_rectangle((120, y, W - 120, y + 92), 46, fill=(48, 38, 32, 255), outline=LARANJA + (255,), width=3)
        d.ellipse((150, y + 24, 194, y + 68), fill=LARANJA)
        d.text((230, y + 46), txt, font=f, fill=CREME, anchor="lm")
        y += 118
    y += 30
    y = textos(img, ["ACESSE AGORA"], y, 70, LARANJA)
    selo(img, "cafemusicaecristo.com.br", W / 2, y + 60, cor_fundo=CREME, cor_txt=ESCURO, tam=44)
    d = ImageDraw.Draw(img)
    d.text((W / 2, y + 150), "Link na bio  •  É de graça e sempre será", font=F.fonte("semi", 32), fill=(230, 220, 205), anchor="mm")
    numero(img, 5, True)
    return img


def main():
    p = lambda n: os.path.join(PASTA, f"{n}.png")  # noqa: E731
    slides = [
        s1(),
        slide_tela(2, False, ["OUÇA LOUVORES", "QUE ABRAÇAM"], "Músicas autorais que falam do amor de Jesus, com a letra pra cantar junto.",
                   p("musicas"), "🎧 Ouça de graça".replace("🎧 ", "")),
        slide_tela(3, True, ["UMA PALAVRA", "PRA CADA DIA"], "Versículo do dia e devocional com quiz para começar o dia com Deus.",
                   p("devocional") if os.path.exists(p("devocional")) else p("versiculo"), "Comece o dia com Deus"),
        slide_tela(4, False, ["CRIE SEU VÍDEO", "PRO STORIES"], "Escolha um versículo, uma frase ou um trecho de música e poste no Instagram e no WhatsApp.",
                   p("versiculo"), "Crie e compartilhe"),
        s5(),
    ]
    os.makedirs("previa", exist_ok=True)
    for i, s in enumerate(slides, 1):
        s.convert("RGB").save(os.path.join(PASTA, f"slide-{i}.jpg"), quality=92)
        s.convert("RGB").resize((540, 675)).save(f"previa/slide-{i}.jpg", quality=85)
    print("ok", len(slides))


if __name__ == "__main__":
    main()
