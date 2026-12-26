#!/usr/bin/env python3
"""OranjeSprint PC-helper: zet een audio-verzoekbestand om in een offline pack.

Input : oranje-request.json  (gedownload uit de app: Inzichten -> 7-daagse audiopack)
Output: oranje-pack.json     (base64-mp3 + woord-timings + WebVTT per zin)
Importeer daarna oranje-pack.json in de app (Inzichten -> Importeer pack).

Gebruik:
    pip install -r pc-helper/requirements.txt
    python pc-helper/sync.py --request oranje-request-dag1.json
    python pc-helper/sync.py                     # gebruikt de ingebouwde Days 1-7 seed
    python pc-helper/sync.py --serve --port 8765 # optionele lokale web-helper

Stemmen (edge-tts): A = nl-NL-ColetteNeural (vrouw), B = nl-NL-MaartenNeural (man).
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import datetime as _dt
import json
import sys
import time as _time
from pathlib import Path

DEFAULT_VOICES = {"A": "nl-NL-ColetteNeural", "B": "nl-NL-MaartenNeural"}
DEFAULT_RATE = "+0%"

# ---------------------------------------------------------------------------
# Ingebouwde seed voor dagen 1-7 (als er geen --request bestand is)
# ---------------------------------------------------------------------------

SEED_DAYS = {
    1: {
        "theme": "Kennismaken",
        "read": "Hallo! Ik ben je nieuwe Nederlandse coach. Vandaag leer je de eerste klanken en drie gouden zinnen.",
        "listen": ["Hoi, ik ben Noor.", "Aangenaam, ik heet Tom."],
        "dict": "Goedemorgen, hoe gaat het?",
        "shadow": ["Hoi, ik ben Sam.", "Aangenaam, hoe heet jij?"],
    },
    2: {
        "theme": "Getallen en tijd",
        "read": "Het is half negen. Ik drink koffie en fiets naar mijn werk.",
        "listen": ["Hoe laat is het?", "Het is kwart over drie."],
        "dict": "De trein vertrekt om vijf over acht.",
        "shadow": ["Hoe laat is het nu?", "Het is half acht."],
    },
    3: {
        "theme": "De en het",
        "read": "De man leest het boek en drinkt de koffie in het café.",
        "listen": ["Waar is het station?", "Het station is daar links."],
        "dict": "De fiets staat bij het huis.",
        "shadow": ["Het huis is groot.", "De fiets is nieuw."],
    },
    4: {
        "theme": "Eten en drinken",
        "read": "Ik eet graag brood met kaas en een kopje thee bij het ontbijt.",
        "listen": ["Wat wil je drinken?", "Ik wil graag een glas water."],
        "dict": "Mag ik de rekening, alstublieft?",
        "shadow": ["Ik wil graag koffie.", "De rekening, alstublieft."],
    },
    5: {
        "theme": "Familie",
        "read": "Mijn moeder en mijn broer wonen in een klein dorp bij de zee.",
        "listen": ["Heb je broers of zussen?", "Ja, ik heb een zus en een broer."],
        "dict": "Mijn ouders zijn vandaag thuis.",
        "shadow": ["Ik heb een zus.", "Mijn broer woont in Utrecht."],
    },
    6: {
        "theme": "Wonen",
        "read": "Ons appartement heeft twee kamers en een balkon met uitzicht op het park.",
        "listen": ["Hoeveel kamers heeft je huis?", "Het heeft drie kamers en een keuken."],
        "dict": "De sleutel ligt op de tafel.",
        "shadow": ["Het huis heeft een tuin.", "De keuken is klein."],
    },
    7: {
        "theme": "Werk en school",
        "read": "Ik werk vier dagen per week en op maandag ga ik naar de Nederlandse les.",
        "listen": ["Wat doe je voor werk?", "Ik werk als leraar op een school."],
        "dict": "De vergadering begint om tien uur.",
        "shadow": ["Ik werk in een kantoortuin.", "Morgen heb ik les."],
    },
}


def build_seed_request(start_day: int = 1, days: int = 7) -> dict:
    """Bouw een verzoek dat lijkt op wat de app downloadt (dagen 1-7)."""
    items = []
    day_list = []
    for day in range(start_day, start_day + min(days, 7)):
        seed = SEED_DAYS.get(day)
        if not seed:
            continue
        day_list.append(day)
        items.append({"key": f"d{day}:read", "text": seed["read"], "voice": "A"})
        for i, line in enumerate(seed["listen"]):
            items.append({"key": f"d{day}:listen:{i}", "text": line, "voice": "B" if i % 2 == 0 else "A"})
        items.append({"key": f"d{day}:dict", "text": seed["dict"], "voice": "A"})
        for i, line in enumerate(seed["shadow"]):
            items.append({"key": f"d{day}:shadow:{i}", "text": line, "voice": "A"})
    return {
        "version": 1,
        "createdAt": _dt.datetime.now(_dt.timezone.utc).isoformat(),
        "startDay": start_day,
        "days": day_list,
        "voices": dict(DEFAULT_VOICES),
        "items": items,
    }


# ---------------------------------------------------------------------------
# edge-tts -> mp3 + woord-timings
# ---------------------------------------------------------------------------


def _fmt_vtt(seconds: float) -> str:
    if seconds < 0:
        seconds = 0.0
    ms_total = int(round(seconds * 1000))
    h, rem = divmod(ms_total, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def _build_vtt(words: list[dict], max_words: int = 4, max_span: float = 2.2) -> str:
    lines = ["WEBVTT", ""]
    cue_idx = 1
    i = 0
    n = len(words)
    while i < n:
        start = words[i]["start"]
        j = i
        while j < n and (j - i) < max_words and (words[j]["end"] - start) <= max_span:
            j += 1
        if j == i:
            j = i + 1
        group = words[i:j]
        end = group[-1]["end"]
        text = " ".join(w["word"] for w in group)
        lines.append(str(cue_idx))
        lines.append(f"{_fmt_vtt(group[0]['start'])} --> {_fmt_vtt(max(end, group[0]['start'] + 0.05))}")
        lines.append(text)
        lines.append("")
        cue_idx += 1
        i = j
    return "\n".join(lines)


async def synth_item(text: str, voice: str, rate: str = DEFAULT_RATE, retries: int = 3) -> tuple[bytes, list[dict]]:
    """Roep edge-tts aan en geef (mp3-bytes, woorden[{word,start,end}]) terug."""
    try:
        import edge_tts  # type: ignore
    except ImportError as exc:  # pragma: no cover
        raise RuntimeError("edge-tts ontbreekt. Run: pip install -r pc-helper/requirements.txt") from exc

    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        audio = bytearray()
        words: list[dict] = []
        try:
            communicate = edge_tts.Communicate(text, voice, rate=rate)
            async for chunk in communicate.stream():
                ctype = chunk.get("type")
                if ctype == "audio":
                    audio.extend(chunk.get("data", b""))
                elif ctype == "WordBoundary":
                    offset = chunk.get("offset", 0) / 1e7
                    duration = chunk.get("duration", 0) / 1e7
                    word = str(chunk.get("text", "")).strip()
                    if word:
                        words.append({"word": word, "start": round(offset, 3), "end": round(offset + duration, 3)})
            if not audio:
                raise RuntimeError("geen audio ontvangen (lege respons)")
            return bytes(audio), words
        except Exception as exc:  # netwerk / servicefout
            last_err = exc
            if attempt < retries:
                await asyncio.sleep(1.2 * attempt)
    raise RuntimeError(f"edge-tts faalde na {retries} pogingen: {last_err}")


def _voice_for(item: dict, voices: dict) -> str:
    v = item.get("voice", "A")
    if isinstance(v, str) and len(v) > 3 and "-" in v and "Neural" in v:
        return v  # al een volledige stemnaam
    return voices.get(v, voices.get("A", DEFAULT_VOICES["A"]))


async def build_pack(request: dict, verbose: bool = True) -> dict:
    """Zet elk item uit het verzoek om naar een pack-item met base64-mp3 + VTT."""
    voices = {**DEFAULT_VOICES, **(request.get("voices") or {})}
    items_in = request.get("items") or []
    out_items: list[dict] = []
    failed: list[str] = []
    total = len(items_in)
    for idx, item in enumerate(items_in, 1):
        key = str(item.get("key", "")).strip()
        text = str(item.get("text", "")).strip()
        if not key or not text:
            failed.append(key or f"#{idx}")
            continue
        voice = _voice_for(item, voices)
        if verbose:
            print(f"[{idx}/{total}] {key} ({voice}) ...", flush=True)
        try:
            audio, words = await synth_item(text, voice)
        except Exception as exc:
            failed.append(key)
            print(f"  ! overgeslagen: {key}: {exc}", file=sys.stderr)
            continue
        out_items.append(
            {
                "key": key,
                "text": text,
                "voice": "B" if voice == voices.get("B") else "A",
                "mime": "audio/mpeg",
                "audioBase64": base64.b64encode(audio).decode("ascii"),
                "words": words,
                "vtt": _build_vtt(words),
            }
        )
    pack = {
        "version": 1,
        "createdAt": _dt.datetime.now(_dt.timezone.utc).isoformat(),
        "voices": voices,
        "items": out_items,
    }
    if verbose:
        print(f"Klaar: {len(out_items)} clips, {len(failed)} mislukt.")
    return pack, failed


def run_cli(request_path: str | None, out_path: str, start_day: int, days: int) -> int:
    if request_path:
        p = Path(request_path)
        if not p.exists():
            print(f"Verzoekbestand niet gevonden: {p}", file=sys.stderr)
            return 2
        request = json.loads(p.read_text(encoding="utf-8"))
        if not isinstance(request, dict) or "items" not in request:
            print("Ongeldig verzoekbestand: 'items' ontbreekt.", file=sys.stderr)
            return 2
    else:
        request = build_seed_request(start_day, days)
        print(f"Geen --request opgegeven: gebruik ingebouwde seed voor dagen {request['days']}.")
    print(f"Verzoek: {len(request['items'])} items, stemmen {request.get('voices', DEFAULT_VOICES)}")
    t0 = _time.time()
    pack, failed = asyncio.run(build_pack(request))
    out = Path(out_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(pack, ensure_ascii=False), encoding="utf-8")
    size_mb = out.stat().st_size / (1024 * 1024)
    print(f"Pack geschreven: {out} ({len(pack['items'])} clips, {size_mb:.1f} MB, {_time.time() - t0:.0f}s)")
    if failed:
        print(f"Let op: {len(failed)} items mislukt: {', '.join(failed[:10])}{'...' if len(failed) > 10 else ''}")
    print("Importeer dit bestand in de app: Inzichten -> 7-daagse audiopack -> Importeer pack.")
    return 0


# ---------------------------------------------------------------------------
# Optionele lokale web-helper (FastAPI)
# ---------------------------------------------------------------------------


def _index_html() -> str:
    return """<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OranjeSprint audio-helper</title>
<style>
 body{font-family:system-ui,Segoe UI,Arial,sans-serif;background:#131F24;color:#fff;margin:0;padding:32px}
 .card{max-width:640px;margin:0 auto;background:#1f2c33;border:2px solid #2f3d45;border-radius:20px;padding:24px}
 h1{margin:0 0 6px;font-size:22px} p{color:#a8b9c1;font-size:14px;line-height:1.5}
 button{background:#FF9600;color:#fff;border:0;border-bottom:5px solid #cc7400;border-radius:14px;padding:12px 18px;font-weight:800;font-size:15px;cursor:pointer}
 button:disabled{opacity:.5} code{background:#131F24;padding:2px 6px;border-radius:6px}
 #log{white-space:pre-wrap;margin-top:16px;font-size:13px;color:#a8b9c1}
</style></head><body><div class="card">
<h1>OranjeSprint audio-helper</h1>
<p>Kies het <code>oranje-request-*.json</code> bestand dat je in de app hebt gedownload. Deze pc-helper maakt mp3's met
<code>nl-NL-ColetteNeural</code> / <code>nl-NL-MaartenNeural</code> en woord-timings, en geeft je daarna een
<code>oranje-pack.json</code> terug om in de app te importeren.</p>
<p><input id="file" type="file" accept=".json,application/json"> <button id="go" disabled>Genereer pack</button></p>
<div id="log"></div>
<script>
 const fileEl=document.getElementById('file'), goEl=document.getElementById('go'), logEl=document.getElementById('log');
 fileEl.addEventListener('change',()=>{goEl.disabled=!fileEl.files[0];});
 goEl.addEventListener('click',async()=>{
   const f=fileEl.files[0]; if(!f) return;
   goEl.disabled=true; logEl.textContent='Bezig... dit kan een paar minuten duren.';
   try{
     const req=await f.text();
     const res=await fetch('/api/pack',{method:'POST',headers:{'Content-Type':'application/json'},body:req});
     if(!res.ok){ logEl.textContent='Fout: '+res.status+' '+await res.text(); return; }
     const pack=await res.json();
     const blob=new Blob([JSON.stringify(pack)],{type:'application/json'});
     const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='oranje-pack.json'; a.click();
     logEl.textContent='Klaar! '+pack.items.length+' clips. oranje-pack.json is gedownload. Importeer dit bestand in de app.';
   }catch(e){ logEl.textContent='Fout: '+e; }
   finally{ goEl.disabled=false; }
 });
</script></div></body></html>"""


def run_server(host: str, port: int) -> int:
    try:
        import uvicorn  # type: ignore
        from fastapi import FastAPI, HTTPException  # type: ignore
        from fastapi.middleware.cors import CORSMiddleware  # type: ignore
        from fastapi.responses import HTMLResponse  # type: ignore
    except ImportError:
        print("FastAPI/uvicorn ontbreekt. Run: pip install -r pc-helper/requirements.txt", file=sys.stderr)
        return 2

    app = FastAPI(title="OranjeSprint audio-helper")
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

    @app.get("/", response_class=HTMLResponse)
    def index() -> str:
        return _index_html()

    @app.get("/api/health")
    def health() -> dict:
        return {"ok": True, "voices": DEFAULT_VOICES}

    @app.post("/api/pack")
    async def pack(body: dict) -> dict:
        if not isinstance(body, dict) or not isinstance(body.get("items"), list):
            raise HTTPException(status_code=400, detail="Ongeldig verzoek: 'items' ontbreekt.")
        # cap voor veiligheid: maximaal 400 clips per call
        body = {**body, "items": body["items"][:400]}
        result, _failed = await build_pack(body, verbose=True)
        return result

    print(f"OranjeSprint audio-helper draait op http://127.0.0.1:{port}")
    uvicorn.run(app, host=host, port=port, log_level="info")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="OranjeSprint audio-pack generator (edge-tts)")
    parser.add_argument("--request", "-r", help="Pad naar oranje-request-*.json uit de app")
    parser.add_argument("--out", "-o", default="oranje-pack.json", help="Pad voor het pack (standaard: oranje-pack.json)")
    parser.add_argument("--start-day", type=int, default=1, help="Startdag voor de ingebouwde seed (1-7)")
    parser.add_argument("--days", type=int, default=7, help="Aantal dagen voor de ingebouwde seed (max 7)")
    parser.add_argument("--serve", action="store_true", help="Start de optionele lokale web-helper")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args(argv)

    if args.serve:
        return run_server(args.host, args.port)
    return run_cli(args.request, args.out, args.start_day, args.days)


if __name__ == "__main__":
    sys.exit(main())
