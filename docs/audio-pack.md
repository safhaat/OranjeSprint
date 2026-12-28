# Offline audio pack with edge-tts (no Gemini key)

The app works without an audio pack: it uses a cached clip, the device Dutch voice, or
Gemini TTS (only when you add a Gemini key). The optional `edge-tts` helper gives you
studio-style Dutch audio with word timings for karaoke, fully offline on your phone.

## Steps

1. Open the app → **Insights** → **Audio & pronunciation** → **Optional: offline audio pack from your PC**.
2. Tap **Request file**. The app downloads `oranje-request-dag<N>.json` with the sentences for 7 days.
3. On your PC (Python 3.9+):

   ```bash
   pip install -r pc-helper/requirements.txt
   python pc-helper/sync.py --request oranje-request-dag<N>.json
   ```

   This writes `oranje-pack.json` in the same folder. Voices: `nl-NL-ColetteNeural` (A) and
   `nl-NL-MaartenNeural` (B). Without `--request`, the script uses its built-in Days 1–7 seed.
4. Send `oranje-pack.json` to your phone and tap **Import pack** in the same section.
5. The app stores the clips in IndexedDB and uses them first, before Gemini TTS and the device voice.

## Notes

- The pack file contains base64 MP3 audio and word timestamps. Keep it small (7 days per file).
- Import replaces nothing: existing clips with the same key are updated, others stay.
- Clearing the audio cache in Insights removes both stored Gemini clips and imported pack clips.
- `python pc-helper/sync.py --serve --port 8765` starts an optional local web page that does
  the same conversion in the browser on your own PC.
