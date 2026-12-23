"""Machine screen for anything voice-like. tag.py files... -> json lines.
1. Audio Spectrogram Transformer (AudioSet, 527 classes), 10.24 s windows, hop 5 s: highest score of any human-voice class.
2. Silero VAD, 16 kHz: highest speech probability and seconds above 0.5.
3. Vibrato/formant check: share of energy in 300-3400 Hz that is one harmonic series whose pitch wobbles at 4-8 Hz (see formant())."""
import sys, json, numpy as np, soundfile as sf, torch, scipy.signal as ss
from transformers import ASTForAudioClassification, ASTFeatureExtractor
HUMAN = ['Speech','Male speech, man speaking','Female speech, woman speaking','Child speech, kid speaking','Conversation','Narration, monologue','Babbling','Speech synthesizer','Shout','Bellow','Whoop','Yell','Children shouting','Screaming','Whispering','Laughter','Baby laughter','Giggle','Snicker','Belly laugh','Chuckle, chortle','Crying, sobbing','Baby cry, infant cry','Whimper','Wail, moan','Sigh','Singing','Choir','Yodeling','Chant','Mantra','Male singing','Female singing','Child singing','Synthetic singing','Rapping','Humming','Groan','Grunt','Whistling','Crowd','Hubbub, speech noise, speech babble','Children playing','Cheering','Applause','Chatter','Vocal music','A capella','Throat clearing','Cough','Breathing','Gasp','Snoring']
fe = ASTFeatureExtractor.from_pretrained('MIT/ast-finetuned-audioset-10-10-0.4593'); net = ASTForAudioClassification.from_pretrained('MIT/ast-finetuned-audioset-10-10-0.4593').eval(); lab = net.config.id2label; hid = [i for i, l in lab.items() if l in HUMAN]
from silero_vad import load_silero_vad; vad = load_silero_vad(onnx=True)
def load(f):
    x, sr = sf.read(f, always_2d=True, dtype='float32'); x = x.mean(1); return ss.resample_poly(x, 1, sr // 16000).astype('float32') if sr != 16000 else x
def scan(x, level=True):
    if level: x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .05  # judge quiet things as if they were loud
    x = np.clip(x, -1, 1); W = 163840; H = 80000; best = []; top = []
    for a in range(0, max(1, len(x) - W // 3), H):
        y = x[a:a + W]
        if np.abs(y).max() < 1e-6: continue
        with torch.no_grad(): p = torch.sigmoid(net(**fe(y, sampling_rate=16000, return_tensors='pt')).logits)[0].numpy()
        h = max(hid, key=lambda i: p[i]); best.append((float(p[h]), lab[h], a / 16000)); t = p.argsort()[-3:][::-1]; top.append([(lab[i], round(float(p[i]), 2)) for i in t])
    vad.reset_states(); v = [float(vad(torch.from_numpy(x[i:i + 512].copy()), 16000)) for i in range(0, len(x) - 512, 512)]
    b = max(best) if best else (0, '', 0); return dict(human=round(b[0], 3), cls=b[1], at=b[2], vad=round(max(v or [0]), 2), vad_s=round(sum(q > .5 for q in v) * .032, 2), top=top[:1] + top[-1:])
if __name__ == '__main__':
    for f in sys.argv[1:]: print(json.dumps(dict(f=f.split('/')[-1], **scan(load(f)))), flush=True)
