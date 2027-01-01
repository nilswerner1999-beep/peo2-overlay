const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('api',{ruf:(k,...a)=>ipcRenderer.invoke('ruf',k,...a),sprache:()=>ipcRenderer.sendSync('sprache'),auf:(k,f)=>ipcRenderer.on(k,(_,d)=>f(d))});
