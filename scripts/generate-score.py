"""Generate the original synthetic acoustic-style guitar score (Python + numpy + ffmpeg)."""
import numpy as np, subprocess, wave, tempfile, pathlib
sr=22050; beat=.78; bars=24; duration=bars*4*beat; rng=np.random.default_rng(1201)
y=np.zeros((int((duration+4)*sr),2),dtype=np.float32)
chords=[[48,55,60,64,67],[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62],[48,55,60,64,67],[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62]]
def pluck(note,at,amp,pan):
 f=440*2**((note-69)/12); t=np.arange(int(3.1*sr))/sr; phase=rng.uniform(0,6.28,8)
 a=sum(np.sin(2*np.pi*f*k*t+phase[k-1])*np.exp(-t*(1.55+.31*k))/k**1.25 for k in range(1,9) if f*k<sr*.45)
 a=(a+.12*rng.normal(size=len(t))*np.exp(-t*48))*np.minimum(t/.009,1)*amp
 start=int(at*sr); end=min(len(y),start+len(a)); a=a[:end-start]; y[start:end,0]+=a*(1-pan)**.5; y[start:end,1]+=a*pan**.5
for bar in range(bars):
 chord=chords[bar%len(chords)]
 for j,k in enumerate([0,2,3,1,4,3,2,1]):pluck(chord[k],(bar*4+j*.5)*beat,.105 if j==0 else .065,.25+.5*(k/4))
 if bar%2==0:pluck(chord[3]+12,(bar*4+1.5)*beat,.033,.65)
 if bar%4==3:pluck(chord[2]+12,(bar*4+3)*beat,.035,.35)
for delay,gain in [(0.091,.13),(.174,.09),(.31,.055)]:
 n=int(delay*sr); y[n:]+=y[:-n,::-1]*gain
# gentle head/tail to avoid clicks, quiet enough for text
n=int(.3*sr);y[:n]*=np.linspace(0,1,n)[:,None];n=int(3*sr);y[-n:]*=np.linspace(1,0,n)[:,None]
y*=.69/max(np.max(np.abs(y)),.01)
out=pathlib.Path(__file__).resolve().parents[1]/'public/assets/sound/acoustic-original.mp3'
with tempfile.NamedTemporaryFile(suffix='.wav') as f:
 with wave.open(f.name,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f.name,'-codec:a','libmp3lame','-b:a','96k',str(out)],check=True)
