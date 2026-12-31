import sys,json,wave
from pathlib import Path
root=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(root/'kokoro-lib'))
import numpy as np,onnxruntime as ort
from kokoro_onnx import Kokoro
so=ort.SessionOptions();so.intra_op_num_threads=8;so.inter_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession(str(root/'voice34'/'kokoro.onnx'),so,providers=['CPUExecutionProvider']),str(root/'voice34'/'voices.bin'))
out=Path(__file__).parent/'audio';only=sys.argv[1:];tot=0;D={}
v=k.get_voice_style('af_heart')*.75+k.get_voice_style('af_bella')*.25
for key,text in json.load(open(out.parent/'script.json',encoding='utf8')):
 if only and key not in only:continue
 d,r=k.create(text.replace('POME','pome'),voice=v,speed=.94,lang='en-us');assert np.all(np.isfinite(d))
 i=np.where(np.abs(d)>.008)[0];d=d[max(0,i[0]-600):i[-1]+2400]
 with wave.open(str(out/(key+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(r);w.writeframes((np.clip(d*(.8/np.abs(d).max()),-1,1)*32767).astype('<i2').tobytes())
 D[key]=round(len(d)/r,2);tot+=D[key]
print(D,round(tot,1),r)
