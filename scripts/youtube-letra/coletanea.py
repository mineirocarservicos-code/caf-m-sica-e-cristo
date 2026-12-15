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
from PIL import Image  # noqa: E402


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
    if pedido:
        ordem = {k: i for i, k in enumerate(pedido)}
        escolhidas = sorted([s for s in com_letra if s["slug"] in ordem], key=lambda s: ordem[s["slug"]])
    else:
        escolhidas = com_letra
    feitos, total = [], 0.0
    for s in escolhidas:
        if not pedido and total >= minutos * 60:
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
    F.capa_youtube(titulo_capa, capa)
    os.makedirs("previa", exist_ok=True)
    Image.open(capa).resize((960, 540)).save("previa/capa.jpg", quality=85)
    # prévia curta (1 min do começo) para o Daniel ver antes de postar
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", out, "-t", "60", "-c", "copy", "previa/previa-1min.mp4"])
    capitulos = "\n".join(f"{hms(r['inicio'])} {r['title']}" for r in feitos)
    desc = (
        "Eu espero que essas músicas levem para você paz, esperança e que o amor de Jesus possa encontrar você. 🙏☕\n\n"
        f"🎶 Músicas deste vídeo:\n{capitulos}\n\n"
        "Músicas autorais escritas por Dani.\n\n"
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
