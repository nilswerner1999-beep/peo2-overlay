const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('api',{ruf:(k,...a)=>ipcRenderer.invoke('ruf',k,...a),auf:(k,f)=>ipcRenderer.on(k,(_,d)=>f(d))});
