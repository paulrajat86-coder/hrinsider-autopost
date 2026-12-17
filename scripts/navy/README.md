# Dark-navy reel style (Day 8+)

Matches the Day 1-7 reels: Kokoro TTS voice am_michael, Anton / Archivo Black / DM Sans, perspective grid,
word-by-word captions, ring stats, checklists, compare cards, glitch card exits, HRI outro.

Setup: `pip install kokoro-onnx soundfile`, model files from github.com/thewh1teagle/kokoro-onnx releases
(model-files-v1.0) into /home/user/tts, `npm pack lucide-static` unpacked at ../lucide, fonts in ../fonts.
Uses ../../scripts/music.py and sfx.py (copy them next to build.py).

Run: `python build.py specs/day08.json out/day08`
