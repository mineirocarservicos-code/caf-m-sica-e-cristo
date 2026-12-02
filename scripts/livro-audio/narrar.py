"""Narra o livro com voz neural (Microsoft, via edge-tts) e guarda no site.

Para cada livro que mudou: baixa o texto das páginas, gera um MP3 por página
com a voz masculina pt-BR-AntonioNeural e envia. Roda no GitHub Actions.
"""
import asyncio
import json
import os
import re
import sys
import tempfile
import time
import urllib.request

import edge_tts

BASE = os.environ.get("SITE_URL", "https://cafemusicaecristo.com.br")
ALL = os.environ.get("TODOS") == "true"
RATE = os.environ.get("VOZ_VELOCIDADE", "-4%")


def http(url, data=None, headers=None, method=None):
    h = {"User-Agent": "Mozilla/5.0 (CafeMusicaECristo narracao; GitHub Actions)", **(headers or {})}
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def oidc():
    u = os.environ["ACTIONS_ID_TOKEN_REQUEST_URL"] + "&audience=cafemusicaecristo"
    t = os.environ["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]
    return json.loads(http(u, headers={"Authorization": f"bearer {t}"}))["value"]


def api(body):
    raw = http(
        f"{BASE}/api/livro-audio",
        data=json.dumps(body).encode(),
        headers={"content-type": "application/json", "authorization": f"Bearer {oidc()}"},
        method="POST",
    )
    return json.loads(raw)


def to_speech(text: str) -> str:
    """Texto da página → texto corrido para a voz (junta linhas quebradas, tira números de página)."""
    lines = [l.strip() for l in text.replace("\r", "").split("\n")]
    out = []
    for i, line in enumerate(lines):
        if not line:
            if out and not out[-1].endswith(("\n",)):
                out.append("\n")
            continue
        if re.fullmatch(r"\d{1,4}", line) or re.match(r"https?://", line, re.I):
            continue
        out.append(line)
        nxt = next((l for l in lines[i + 1 :] if l), "")
        if line.endswith("-") and nxt[:1].islower():
            out[-1] = line[:-1]
            out.append("")  # cola com a próxima
            continue
        if not nxt:
            continue
        if re.search(r"[.!?…:;,]$", line):
            out.append(" ")
        elif nxt[:1].islower():
            out.append(" ")  # mesma frase quebrada pela diagramação
        else:
            out.append(", ")  # linha de letra/verso: pausa curta
    s = "".join(out)
    s = re.sub(r"\s*\n\s*", ". ", s)
    s = re.sub(r"\s{2,}", " ", s)
    s = re.sub(r",\s*\.", ".", s)
    s = re.sub(r"([.!?…])\s*[.,]\s*", r"\1 ", s)
    s = s.strip(" ,")
    if s and not re.search(r"[.!?…]$", s):
        s += "."
    return s


async def synth(text: str, voice: str, path: str):
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice, rate=RATE).save(path)
            if os.path.getsize(path) > 1000:
                return
        except Exception as e:  # serviço às vezes recusa; tenta de novo
            print(f"    tentativa {attempt + 1} falhou: {e}", flush=True)
        await asyncio.sleep(2 + attempt * 3)
    raise RuntimeError("não consegui gerar a voz")


async def narrate(book):
    t0 = time.time()
    texts = json.loads(http(book["text"]))
    speech = [to_speech(t or "") for t in texts]
    pages = [i + 1 for i, s in enumerate(speech) if len(re.sub(r"\W", "", s)) >= 3]
    print(f"▶ {book['title']}: {len(texts)} páginas, {len(pages)} com texto", flush=True)
    tmp = tempfile.mkdtemp()
    sem = asyncio.Semaphore(4)

    async def one(n):
        async with sem:
            await synth(speech[n - 1], book["voice"], f"{tmp}/{n}.mp3")

    await asyncio.gather(*(one(n) for n in pages))
    print(f"  voz pronta em {time.time() - t0:.0f} s", flush=True)

    for i in range(0, len(pages), 40):
        part = pages[i : i + 40]
        urls = api({"action": "upload", "bookId": book["id"], "key": book["key"], "pages": part})["urls"]
        for n in part:
            with open(f"{tmp}/{n}.mp3", "rb") as f:
                http(urls[str(n)], data=f.read(), headers={"content-type": "audio/mpeg", "x-upsert": "true"}, method="PUT")
    flags = [1 if (i + 1) in set(pages) else 0 for i in range(len(texts))]
    api({"action": "done", "bookId": book["id"], "key": book["key"], "pages": flags})
    print(f"  ✓ pronto em {time.time() - t0:.0f} s", flush=True)


async def main():
    data = json.loads(http(f"{BASE}/api/livro-audio" + ("?todos=1" if ALL else "")))
    books = data.get("books", [])
    print(f"{len(books)} livro(s) para narrar", flush=True)
    fails = 0
    for b in books:
        try:
            await narrate(b)
        except Exception as e:
            fails += 1
            print(f"  ✗ erro: {e}", flush=True)
    if fails:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
