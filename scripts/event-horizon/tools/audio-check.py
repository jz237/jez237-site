"""Measure the pulsar in the recorded browser mix without access to its buses."""
from pathlib import Path
import json
import os
import subprocess
import sys

import numpy as np
from scipy import signal
from scipy.interpolate import CubicHermiteSpline

project = Path(__file__).resolve().parents[1]
out = Path(os.environ.get("EVIDENCE", project / "../../../evidence")).resolve()
source = out / (sys.argv[1] if len(sys.argv) > 1 else "cold")
run = json.loads((source / "run.json").read_text(encoding="utf-8"))
assert run["start"] == 0 and run["stop"] == 720 and run["config"]["audio"]
sample_rate = 6000
samples = np.frombuffer(subprocess.check_output([
    "ffmpeg", "-v", "error", "-i", str(source / "mix.webm"),
    "-ac", "1", "-ar", str(sample_rate), "-f", "f32le", "-"
]), dtype="<f4")
assert samples.size >= 719 * sample_rate and np.all(np.isfinite(samples))

# Detect the attack in a fixed band of the mixed signal. Onsets rise much
# faster than the accompaniment. Subtract the envelope 50 ms earlier so
# a slowly swelling chord cannot mask a strike during its decaying tail.
# No timing or pitch predictions are used to find the candidate peaks.
band = signal.butter(6, [808, 1250], fs=sample_rate, btype="bandpass", output="sos")
high = signal.sosfiltfilt(band, samples)
power = signal.fftconvolve(high ** 2, signal.windows.hann(384), mode="same")[::12]
level = np.sqrt(np.maximum(0, power))
rise = np.maximum(0., level - np.pad(level, (25, 0))[:len(level)])
envelope = np.sqrt(rise * level)
# Suppress duplicate peaks within one note for half a second. A longer
# exclusion can let an intervening string attack suppress both of the
# neighbouring pulsar beats. Verify pitch independently after matching.
peaks, _ = signal.find_peaks(envelope, distance=250, height=1.24 * np.median(envelope[envelope > 0]))
observed = peaks * 12 / sample_rate

# Locate expected integral cycle crossings in the ray table. The two clear
# listening spans avoid the deliberate musical rests at 420 and 660 seconds.
table = np.fromfile(project / "assets/geodesics.f64", dtype="<f8").reshape(-1, 52)
time = table[:, 0] * 366.30 + 420
beat = table[:, 2] * 366.30 * 1.125 + .18
g = table[:, 1]
when = CubicHermiteSpline(beat, time, 1 / (g * 1.125))
first, last = np.interp([360, 655], time, beat)
ticks = when(np.arange(np.ceil(first), np.floor(last) + 1))
ticks = ticks[(ticks < 402) | (ticks > 439)]
expected = np.interp(ticks, time, g)
seen = observed[np.abs(observed[:, None] - ticks[None, :]).argmin(axis=0)]
assert len(np.unique(seen)) == len(ticks)

# Recover pitch from the largest new component in a fixed band per attack.
# Subtract the preceding spectrum to suppress sustained notes in the score.
bins = 65536
hz = np.fft.rfftfreq(bins, 1 / sample_rate)
sel = (hz > 850) & (hz < 1240)
tones = []
for centre in seen:
    start = round(sample_rate * (centre - .023))
    block = high[start:round(sample_rate * (centre + .240))]
    window = signal.windows.tukey(len(block), .14)
    before = high[start - len(block):start]
    background = np.abs(np.fft.rfft(before * window, bins))
    spectrum = np.abs(np.fft.rfft(block * window, bins)) - background
    tones.append(hz[sel][np.argmax(spectrum[sel])] / (6.3 * 395))
tones = np.asarray(tones)
offset = seen - ticks
err = abs(tones - expected)
normal = np.diff(ticks) < 3
interval_err = abs(np.diff(ticks)[normal] - np.diff(seen)[normal])
summary = dict(build=run["build"], count=len(ticks),
               peakLagMs=float(1000 * np.median(offset)),
               worstLagMs=float(1000 * np.max(np.abs(offset))),
               firstSpacing=float(np.median(np.diff(seen[:6]))),
               lastSpacing=float(np.median(np.diff(seen[-6:]))),
               p95SpacingErrorMs=float(1000 * np.percentile(interval_err, 95)),
               worstSpacingErrorMs=float(1000 * np.max(interval_err)),
               firstG=float(tones[0]), lastG=float(tones[-1]),
               p95Error=float(np.percentile(err, 95)), maxError=float(err.max()))
print(json.dumps(summary, indent=2))
pulses = [dict(t=float(t), peak=float(p), predictedG=float(pred),
               measuredG=float(meas)) for t, p, pred, meas in zip(ticks, seen, expected, tones)]
(out / "audio.json").write_text(json.dumps(dict(**summary, pulses=pulses), indent=2), encoding="utf-8")
assert summary["worstLagMs"] < 160 and summary["p95Error"] < .002
assert summary["maxError"] < .002, "An attack may be from another instrument"
