"""Sincroniza a letra com a música automaticamente.

Ouve a música com o Whisper (reconhecimento de voz), pega o segundo de cada palavra
cantada e encaixa as frases da letra escrita nesses tempos. Refrões repetidos são
encaixados de novo a cada vez que são cantados.

Uso: python3 align.py musica.mp3 letra.txt  → imprime JSON [{"t": 12.3, "text": "..."}]
"""
import json
import re
import sys
import unicodedata
from difflib import SequenceMatcher

from faster_whisper import WhisperModel

SECTION = re.compile(
    r"^[\[(]?\s*(verso|refr[aã]o|pr[eé][- ]?refr[aã]o|ponte|fala|intro|introdu[cç][aã]o|final|coro|solo|outro|ministra[cç][aã]o)\b[^\])]*[\])]?\s*:?\s*$",
    re.I,
)


def tokens(s: str) -> list[str]:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()


def main():
    audio, lyrics_file = sys.argv[1], sys.argv[2]
    raw = open(lyrics_file, encoding="utf-8").read()
    lines = [l.strip() for l in raw.splitlines()]
    lines = [l for l in lines if l and not SECTION.match(l) and not re.match(r"^\[.*\]$", l)]
    if not lines:
        print("[]")
        return
    # frases únicas (a letra pode repetir linhas)
    uniq = list(dict.fromkeys(lines))
    toks = [tokens(l) for l in uniq]

    model = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "small", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(
        audio,
        language="pt",
        word_timestamps=True,
        condition_on_previous_text=False,
        initial_prompt=" ".join(uniq)[:600],
        beam_size=5,
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            for t in tokens(w.word):
                words.append((t, w.start))
    print(f"palavras reconhecidas: {len(words)}", file=sys.stderr)

    cues = []
    i = 0
    while i < len(words):
        best = (0.0, -1, 0)
        for li, lt in enumerate(toks):
            n = len(lt)
            if not n:
                continue
            target = " ".join(lt)
            for m in range(max(1, n - 2), n + 3):
                if i + m > len(words):
                    break
                cand = " ".join(w for w, _ in words[i : i + m])
                sc = SequenceMatcher(None, target, cand).ratio()
                # frases curtas precisam bater mais
                if n <= 2:
                    sc -= 0.1
                if sc > best[0]:
                    best = (sc, li, m)
        score, li, m = best
        if score >= 0.62:
            t = round(max(0.0, words[i][1] - 0.15), 2)
            text = uniq[li]
            if not (cues and cues[-1]["text"] == text and t - cues[-1]["t"] < 2.5):
                cues.append({"t": t, "text": text})
            i += m
        else:
            i += 1
    print(f"frases encaixadas: {len(cues)}", file=sys.stderr)
    print(json.dumps(cues, ensure_ascii=False))


if __name__ == "__main__":
    main()
