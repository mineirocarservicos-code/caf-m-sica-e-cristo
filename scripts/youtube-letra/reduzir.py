"""Faz uma versão mais leve de um vídeo do site (para o Metricool conseguir baixar vídeos longos).
ENTRADA = nome no site (ex.: coletanea-1), SAIDA = novo nome (ex.: coletanea-1-leve), ALTURA (720), CRF (28)."""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
import fazer as F  # noqa: E402
import requests  # noqa: E402

ent, sai = os.environ["ENTRADA"], os.environ["SAIDA"]
alt, crf = os.environ.get("ALTURA", "720"), os.environ.get("CRF", "28")
os.makedirs(F.WORK, exist_ok=True)
orig, leve = os.path.join(F.WORK, "orig.mp4"), os.path.join(F.WORK, "leve.mp4")
F.baixar(f"{F.BASE}/f/audio/auto/{ent}.mp4", orig)
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", orig, "-vf", f"scale=-2:{alt}", "-c:v", "libx264", "-preset", "veryfast",
                       "-crf", crf, "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", leve])
print(f"{os.path.getsize(orig)/1e6:.0f} MB → {os.path.getsize(leve)/1e6:.0f} MB")
url = F.api({"action": "upload", "slot": sai})["url"]
with open(leve, "rb") as f:
    r = requests.put(url, data=f, headers={"content-type": "video/mp4", "x-upsert": "true"}, timeout=1800)
print("ENVIADO" if r.ok else f"ERRO {r.status_code} {r.text[:200]}")
print(f"LINK={F.BASE}/f/audio/auto/{sai}.mp4")
