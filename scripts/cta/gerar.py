"""Gera as artes da chamada para seguir (CTA) que vão por cima dos vídeos verticais.

barra-<W>.png   faixa com o botão "+ SEGUIR", aparece algumas vezes durante o vídeo
final-<W>x<H>.png  tela final escurecida com o convite para seguir (últimos segundos)

Rodar: python3 scripts/cta/gerar.py (as imagens ficam em scripts/cta/)."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
CREME = (244, 240, 232)
LARANJA = (240, 145, 74)
INTER = "/usr/share/fonts/opentype/inter/Inter-{}.otf"
ANTON = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"


def f(peso, tam):
    return ImageFont.truetype(ANTON if peso == "anton" else INTER.format(peso), tam)


def sombra_texto(img, xy, txt, fonte, cor, anchor="mm"):
    s = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).text((xy[0], xy[1] + 3), txt, font=fonte, fill=(0, 0, 0, 210), anchor=anchor)
    img.alpha_composite(s.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(img).text(xy, txt, font=fonte, fill=cor, anchor=anchor)


def botao(img, cx, cy, w, h, texto, tam):
    """Botão laranja arredondado com "+ SEGUIR" e um toque de dedo (círculos) no canto."""
    s = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).rounded_rectangle((cx - w / 2, cy - h / 2 + 8, cx + w / 2, cy + h / 2 + 8), h / 2, fill=(0, 0, 0, 150))
    img.alpha_composite(s.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), h / 2, fill=LARANJA + (255,))
    d.text((cx, cy - 2), texto, font=f("Bold", tam), fill=(255, 255, 255, 255), anchor="mm")
    # toque: dois anéis e um ponto, como se o dedo estivesse apertando o botão
    tx, ty = cx + w / 2 - h * 0.35, cy + h * 0.42
    for r, a in [(h * 0.42, 110), (h * 0.27, 180)]:
        d.ellipse((tx - r, ty - r, tx + r, ty + r), outline=(255, 255, 255, a), width=max(3, int(h * 0.05)))
    r = h * 0.12
    d.ellipse((tx - r, ty - r, tx + r, ty + r), fill=(255, 255, 255, 235))


def barra(W):
    k = W / 1080
    img = Image.new("RGBA", (W, int(300 * k)), (0, 0, 0, 0))
    sombra_texto(img, (W / 2, 40 * k), "Gostou? Segue a gente!", f("Bold", int(46 * k)), CREME + (255,))
    botao(img, W / 2, 140 * k, 470 * k, 104 * k, "+ SEGUIR", int(54 * k))
    sombra_texto(img, (W / 2, 250 * k), "louvor e palavra de Deus todo dia", f("Medium", int(34 * k)), CREME + (235,))
    return img


def final(W, H):
    k = W / 1080
    img = Image.new("RGBA", (W, H), (12, 9, 7, 190))
    cy = H / 2 - 120 * k
    sombra_texto(img, (W / 2, cy - 230 * k), "GOSTOU?", f("anton", int(150 * k)), CREME + (255,))
    sombra_texto(img, (W / 2, cy - 90 * k), "Toca em seguir e não perde", f("SemiBold", int(54 * k)), CREME + (255,))
    sombra_texto(img, (W / 2, cy - 20 * k), "nenhum louvor.", f("SemiBold", int(54 * k)), CREME + (255,))
    botao(img, W / 2, cy + 130 * k, 620 * k, 140 * k, "+ SEGUIR", int(72 * k))
    sombra_texto(img, (W / 2, cy + 290 * k), "@cafemusicaecristo", f("Bold", int(48 * k)), LARANJA + (255,))
    sombra_texto(img, (W / 2, cy + 360 * k), "música, palavra e uma pausa com Deus, todo dia", f("Regular", int(34 * k)), CREME + (230,))
    return img


if __name__ == "__main__":
    for W, H in [(1080, 1920), (720, 1280)]:
        barra(W).save(os.path.join(AQUI, f"barra-{W}.png"))
        final(W, H).save(os.path.join(AQUI, f"final-{W}x{H}.png"))
    print("ok")
