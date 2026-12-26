import json
import os
import re
import subprocess
import sys

VO_PATH = "public/audio/vo.mp3"
OUT_JSON = "src/data/sync.json"

def get_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ], text=True).strip()
    return float(out)

def main():
    if not os.path.exists(VO_PATH):
        print(f"Missing {VO_PATH}", file=sys.stderr)
        sys.exit(1)

    vo_dur = get_duration(VO_PATH)
    total_dur = round(vo_dur + 0.57, 2)

    os.makedirs("/tmp/whisper_out", exist_ok=True)
    subprocess.run([
        "whisper", VO_PATH,
        "--model", "base.en",
        "--output_format", "json",
        "--word_timestamps", "True",
        "--output_dir", "/tmp/whisper_out"
    ], check=True)

    with open("/tmp/whisper_out/vo.json", "r", encoding="utf-8") as f:
        raw = json.load(f)

    words = []
    for seg in raw.get("segments", []):
        for w in seg.get("words", []):
            txt = w["word"].strip()
            if txt:
                words.append({
                    "word": txt.lower(),
                    "clean": re.sub(r"[^a-z0-9']+", "", txt.lower()),
                    "start": round(float(w["start"]), 3),
                    "end": round(float(w["end"]), 3),
                })

    if not words:
        print("No words detected, keeping existing sync.json")
        return

    # Group words into crisp 2-3 word lowercase chunks (matching reference Shorts cadence)
    chunks = []
    buf = []
    for w in words:
        buf.append(w)
        ends_punct = bool(re.search(r"[?.!,;:]$", w["word"]))
        if len(buf) >= 3 or (ends_punct and len(buf) >= 2):
            chunks.append({
                "start": buf[0]["start"],
                "end": buf[-1]["end"],
                "text": " ".join(x["word"] for x in buf)
            })
            buf = []
    if buf:
        chunks.append({
            "start": buf[0]["start"],
            "end": buf[-1]["end"],
            "text": " ".join(x["word"] for x in buf)
        })

    def find_word(targets, default_val):
        for w in words:
            if w["clean"] in targets:
                return w
        return None

    w_minute = find_word({"minute"}, None)
    w_buries = find_word({"buries", "bury", "berries", "hits"}, None)
    w_neck = find_word({"neck"}, None)
    w_gauntlet = find_word({"gauntlet", "glove"}, None)
    w_mud = find_word({"mud"}, None)
    w_nobody = find_word({"nobody"}, None)

    action_cut = round(max(1.2, (w_minute["start"] - 0.08) if w_minute else 1.85), 3)
    impact_time = round((w_buries["start"] + 0.12) if w_buries else (w_neck["start"] - 0.35 if w_neck else 3.85), 3)
    gauntlet_cut = round((w_gauntlet["start"] - 0.15) if w_gauntlet else 5.35, 3)
    gauntlet_bounce = round((w_mud["start"] - 0.08) if w_mud else (gauntlet_cut + 0.45), 3)
    aftermath_cut = round((w_nobody["start"] - 0.18) if w_nobody else 7.05, 3)

    manifest = {
        "fps": 60,
        "voDurationSeconds": round(vo_dur, 3),
        "durationSeconds": total_dur,
        "beats": {
            "hookEnd": action_cut,
            "minuteBannerStart": round(action_cut + 0.05, 3),
            "minuteBannerEnd": round(min(gauntlet_cut - 0.25, action_cut + 2.35), 3),
            "actionCut": action_cut,
            "impactTime": impact_time,
            "gauntletCut": gauntlet_cut,
            "gauntletBounce": gauntlet_bounce,
            "aftermathCut": aftermath_cut,
        },
        "subtitles": chunks,
    }

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print("Updated", OUT_JSON, "beats:", manifest["beats"])

if __name__ == "__main__":
    main()
