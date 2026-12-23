"""Local fallback voice. Reads {"parts":[...], "voice":..., "speed":...} jobs, writes wav + word timings."""
import json, sys, re, warnings
warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from kokoro import KPipeline

SR = 24000
jobs = json.load(open(sys.argv[1]))
pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
for job in jobs:
    audio, words, t = [], [], 0.0
    def silence(sec):
        global t
        audio.append(np.zeros(int(sec * SR), dtype=np.float32)); t += int(sec * SR) / SR
    silence(0.15)
    for i, part in enumerate(job["parts"]):
        if i: silence(job["pause"])
        for r in pipe(part, voice=job["voice"], speed=job["speed"]):
            a = r.audio.numpy()
            glue = False
            for tk in r.tokens:
                s, e = tk.start_ts, tk.end_ts
                if re.search(r"\w", tk.text) and s is not None:
                    if glue and words: words[-1]["w"] += tk.text; words[-1]["e"] = t + (e or s)
                    else: words.append({"w": tk.text, "s": t + s, "e": t + (e or s)})
                elif words and not re.fullmatch(r"[“\"(]+", tk.text): words[-1]["w"] += tk.text
                glue = tk.whitespace == "" and not re.search(r"[.!?:;]$", tk.text)
            audio.append(a); t += len(a) / SR
    silence(0.3)
    y = np.concatenate(audio)
    sf.write(job["wav"], y, SR)
    json.dump({"engine": "kokoro", "voice": job["voice"], "duration": len(y) / SR, "words": words}, open(job["json"], "w"), ensure_ascii=False)
    print(job["wav"], round(len(y) / SR, 1), "s", len(words), "words", flush=True)
