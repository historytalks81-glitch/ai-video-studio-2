import json
import os
import wave
import numpy as np
from scipy.signal import butter, filtfilt

SYNC_JSON = "src/data/sync.json"
OUT_WAV = "public/audio/sfx_bed.wav"
SR = 44100

def lowpass(sig, cutoff, order=3):
    b, a = butter(order, min(0.99, cutoff / (SR * 0.5)), btype="low")
    return filtfilt(b, a, sig)

def bandpass(sig, lo, hi, order=2):
    b, a = butter(order, [max(0.001, lo / (SR * 0.5)), min(0.99, hi / (SR * 0.5))], btype="band")
    return filtfilt(b, a, sig)

def add_at(buf_l, buf_r, start_sec, sig_l, sig_r=None):
    if sig_r is None:
        sig_r = sig_l
    idx = int(max(0, start_sec) * SR)
    end = min(len(buf_l), idx + len(sig_l))
    if end > idx:
        buf_l[idx:end] += sig_l[:end - idx]
        buf_r[idx:end] += sig_r[:end - idx]

def generate(sync_path=SYNC_JSON, out_path=OUT_WAV):
    with open(sync_path, "r", encoding="utf-8") as f:
        sync = json.load(f)

    dur = float(sync["durationSeconds"])
    beats = sync["beats"]
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(42)

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    # 1. Dark cinematic Hans-Zimmer-style D-minor synth drone & tension pulse (ducked under VO)
    f0 = 36.71  # D1 sub
    drone = (
        0.52 * np.sin(2 * np.pi * f0 * t)
        + 0.30 * np.sin(2 * np.pi * (f0 * 2.0) * t + 0.4 * np.sin(2 * np.pi * 0.25 * t))
        + 0.14 * np.sin(2 * np.pi * (f0 * 3.0) * t)
        + 0.08 * np.sin(2 * np.pi * (f0 * 4.0 * 1.1892) * t)  # minor third tension
    )
    # Slow breathing tension envelope: swells before impact, drops into quiet hollow aftermath
    env = np.ones(n)
    fade_in = np.minimum(1.0, t / 0.45)
    swell = 0.72 + 0.48 * np.exp(-((t - beats["impactTime"]) ** 2) / 1.8)
    calm_drop = np.where(t > beats["aftermathCut"], 0.42 * np.exp(-(t - beats["aftermathCut"]) * 0.45), 1.0)
    fade_out = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.65))
    drone_l = lowpass(drone * fade_in * swell * calm_drop * fade_out, 320) * 0.14
    drone_r = lowpass(np.roll(drone, 140) * fade_in * swell * calm_drop * fade_out, 340) * 0.14
    left += drone_l
    right += drone_r

    # 2. Atmospheric Wakanda wind / smoky battlefield ambience
    wind = bandpass(rng.standard_normal(n), 180, 950) * 0.025 * fade_in * fade_out
    left += wind
    right += np.roll(wind, 310)

    # 3. Sci-fi HUD UI chime on "MINUTE 1" banner
    ch_len = int(0.32 * SR)
    ct = np.arange(ch_len) / SR
    chime = (
        np.sin(2 * np.pi * 880 * ct) * 0.55
        + np.sin(2 * np.pi * 1320 * ct) * 0.35
        + np.sin(2 * np.pi * 1760 * ct) * 0.18
    ) * np.exp(-ct * 11.5) * 0.11
    add_at(left, right, beats["minuteBannerStart"], chime)

    # 4. Stormbreaker electric crackle bed (Shot 1 + intense surge before & during impact)
    crackle_dur = beats["gauntletCut"] - 0.15
    cn = int(max(0.5, crackle_dur) * SR)
    c_raw = rng.standard_normal(cn)
    spikes = (rng.random(cn) > 0.9965).astype(np.float64) * rng.uniform(0.6, 1.4, cn)
    crackle = bandpass(c_raw * 0.12 + spikes * 1.8, 1600, 6800)
    ct_arr = np.arange(cn) / SR
    c_env = 0.045 + 0.11 * np.exp(-((ct_arr - (beats["impactTime"] - 0.15)) ** 2) / 0.55)
    add_at(left, right, 0.15, crackle * c_env * 0.55, np.roll(crackle, 90) * c_env * 0.55)

    # 5. Fast swoosh into Thor's cleave lunge
    sw_len = int(0.42 * SR)
    st = np.arange(sw_len) / SR
    sw_noise = bandpass(rng.standard_normal(sw_len), 260, 2200)
    sw_env = np.sin(np.pi * st / 0.42) ** 1.6
    add_at(left, right, max(0.0, beats["impactTime"] - 0.36), sw_noise * sw_env * 0.18)

    # 6. MASSIVE STORMBREAKER IMPACT BOOM + METALLIC CLEAVE + THUNDER CRACK
    imp_len = int(1.65 * SR)
    it = np.arange(imp_len) / SR
    # Pitch-dropping sub-bass slam (115Hz -> 28Hz)
    freq_sweep = 28.0 + 95.0 * np.exp(-it * 9.0)
    phase = 2 * np.pi * np.cumsum(freq_sweep) / SR
    sub_boom = np.sin(phase) * np.exp(-it * 2.4) * 0.42
    # Crisp metallic steel ring + electric thunder burst
    clang = (
        np.sin(2 * np.pi * 640 * it) * 0.35
        + np.sin(2 * np.pi * 1190 * it) * 0.25
        + np.sin(2 * np.pi * 2410 * it) * 0.18
    ) * np.exp(-it * 9.5) * 0.16
    thunder = bandpass(rng.standard_normal(imp_len), 90, 2600) * np.exp(-it * 3.8) * 0.28
    impact_l = sub_boom + clang + thunder
    impact_r = sub_boom + np.roll(clang, 35) + np.roll(thunder, 120)
    add_at(left, right, beats["impactTime"], impact_l, impact_r)

    # 7. GAUNTLET HITS THE MUD (heavy metallic clank + wet mud splat + low thud)
    g_len = int(0.95 * SR)
    gt = np.arange(g_len) / SR
    mud_thud = np.sin(2 * np.pi * (42 + 65 * np.exp(-gt * 18)) * gt) * np.exp(-gt * 7.5) * 0.30
    gold_ring = (
        np.sin(2 * np.pi * 520 * gt) * 0.4
        + np.sin(2 * np.pi * 980 * gt) * 0.3
        + np.sin(2 * np.pi * 1640 * gt) * 0.2
    ) * np.exp(-gt * 14.0) * 0.14
    mud_splat = bandpass(rng.standard_normal(g_len), 320, 2400) * np.exp(-gt * 16.0) * 0.22
    add_at(left, right, beats["gauntletBounce"], mud_thud + gold_ring + mud_splat)
    # Secondary small bounce 0.24s later
    add_at(left, right, beats["gauntletBounce"] + 0.24, (mud_thud + gold_ring) * 0.35)

    # 8. Soft crystalline shimmer on aftermath ("and nobody turns to dust")
    sh_len = int(1.9 * SR)
    sht = np.arange(sh_len) / SR
    shimmer = (
        np.sin(2 * np.pi * 587.33 * sht) * 0.4  # D5
        + np.sin(2 * np.pi * 880.0 * sht) * 0.35  # A5
        + np.sin(2 * np.pi * 1174.66 * sht) * 0.25  # D6
    ) * np.sin(np.pi * np.minimum(1.0, sht / 1.9)) ** 1.4 * 0.045
    add_at(left, right, beats["aftermathCut"] + 0.2, shimmer)

    # Soft-clip & export stereo 16-bit PCM WAV
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.72:
        stereo = stereo * (0.72 / peak)
    pcm = (np.tanh(stereo * 1.15) * 32767 * 0.82).astype(np.int16)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Generated {out_path}: {dur:.2f}s stereo 44.1kHz ({os.path.getsize(out_path):,} bytes)")

if __name__ == "__main__":
    generate()
