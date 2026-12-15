import numpy as np,wave
sr=44100
a=np.zeros(32*sr)
for i,p in enumerate([0,2,4,7,9,7,4,2,0,4,7,12,11,9,7,4,2,4,7,9,11,12,14,12,9,7,4,2,4,7,2,0]):
 for start,n,v in [(i,p,.25),(i+.51,p+12,.05),(i,-12 if i%2 else -5,.09)]:
  t=np.arange(4*sr)/sr
  x=2*np.pi*196*2**(n/12)*(t-.00055*(1-np.exp(-t*30)))
  a[(int(start*sr)+np.arange(len(t)))%len(a)]+=v*(1-np.exp(-100*t))*np.exp(-t*1.65)*(np.sin(x)+.4*np.sin(2*x)+.24*np.sin(3.01*x)+.12*np.sin(5*x))
with wave.open('/tmp/song.wav','w') as w:
 w.setparams((1,2,sr,0,'NONE','NONE'));w.writeframes((a*27000).astype('<i2').tobytes())
