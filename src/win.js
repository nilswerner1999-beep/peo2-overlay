// Windows-Anbindung: nur aktives Fenster abfragen und EINEN Tastendruck (Strg+Alt+C) senden.
// Kein Zugriff auf Speicher oder Dateien des Spiels.
const koffi=require('koffi');const u=koffi.load('user32.dll');
const GetForegroundWindow=u.func('intptr_t __stdcall GetForegroundWindow()');
const SetForegroundWindow=u.func('bool __stdcall SetForegroundWindow(intptr_t h)');
const GetWindowTextW=u.func('int __stdcall GetWindowTextW(intptr_t h, void* p, int n)');
const SendInput=u.func('uint32_t __stdcall SendInput(uint32_t n, void* p, int size)');
const Seq=u.func('uint32_t __stdcall GetClipboardSequenceNumber()');
const SC={0x11:0x1D,0x12:0x38,0x43:0x2E,0x72:0x3D,0x73:0x3E,0x75:0x40,0x0D:0x1C,0x56:0x2F,0x76:0x41};
const FindWindowExW=u.func('intptr_t __stdcall FindWindowExW(intptr_t p, intptr_t nach, void* klasse, str16 titel)'),IsWindow=u.func('bool __stdcall IsWindow(intptr_t h)'),IsIconic=u.func('bool __stdcall IsIconic(intptr_t h)'),ShowWindow=u.func('bool __stdcall ShowWindow(intptr_t h, int n)'),GetClassNameW=u.func('int __stdcall GetClassNameW(intptr_t h, void* p, int n)');
const klasse=h=>{const b=Buffer.alloc(512);return b.toString('utf16le',0,GetClassNameW(h,b,256)*2)};
exports.lebt=h=>!!h&&IsWindow(h);
// Sucht ein Fenster mit genau diesem Titel, auch wenn es nicht vorne ist. Ein Explorer-Ordner kann genauso heissen und zaehlt nicht
exports.finde=t=>{let h=0;for(let i=0;i<20;i++){h=FindWindowExW(0,h,null,t);if(!h)return 0;if(!/^(CabinetW|Explore)Class$/i.test(klasse(h)))return h}return 0};
exports.vorne=()=>GetForegroundWindow();
exports.titel=h=>{const b=Buffer.alloc(512);const n=GetWindowTextW(h,b,256);return b.toString('utf16le',0,n*2)};
exports.nachVorne=h=>{if(IsIconic(h))ShowWindow(h,9);return SetForegroundWindow(h)};
const GetWindowRect=u.func('bool __stdcall GetWindowRect(intptr_t h, void* r)');
// Wo liegt das Spielfenster? In echten Pixeln
exports.rechteck=h=>{const b=Buffer.alloc(16);if(!h||!GetWindowRect(h,b))return null;const[x,y,r,d]=[0,4,8,12].map(i=>b.readInt32LE(i));return r-x>300&&d-y>200&&x>-30000?{x,y,width:r-x,height:d-y}:null};
// Ist die linke Maustaste gerade unten? Nur gefragt, solange man ein Fenster des Overlays verschiebt
const GetAsyncKeyState=u.func('int16_t __stdcall GetAsyncKeyState(int k)');exports.links=()=>(GetAsyncKeyState(1)&0x8000)!==0;
exports.ablageNr=()=>Seq();
exports.tasten=vks=>{const n=vks.length*2,b=Buffer.alloc(40*n);[...vks.map(v=>[v,0]),...[...vks].reverse().map(v=>[v,2])].forEach(([v,f],i)=>{const o=i*40;b.writeUInt32LE(1,o);b.writeUInt16LE(v,o+8);b.writeUInt16LE(SC[v]||0,o+10);b.writeUInt32LE(f,o+12)});return SendInput(n,b,40)===n};
// Die Maus bewegt das Overlay nie. Nur der Selbsttest auf GitHub darf das
if(process.argv.includes('--selbsttest')){const SetCursorPos=u.func('bool __stdcall SetCursorPos(int x, int y)');exports.maus=(x,y)=>SetCursorPos(x,y);const mouse_event=u.func('void __stdcall mouse_event(uint32_t f, uint32_t x, uint32_t y, uint32_t d, uintptr_t e)');exports.knopf=an=>mouse_event(an?2:4,0,0,0,0)}
exports.kopiere=()=>exports.tasten([0x11,0x12,0x43]);
// Ganz am Ende hart beenden: Der Abbau von Electron bleibt unter Windows gelegentlich haengen. Betrifft nur unseren eigenen Prozess
const k32=koffi.load('kernel32.dll');const Selbst=k32.func('intptr_t __stdcall GetCurrentProcess()'),Ende=k32.func('bool __stdcall TerminateProcess(intptr_t h, uint32_t code)');
exports.schluss=(code=0)=>{Ende(Selbst(),code)};
// Laeuft in einem eigenen Faden und greift deshalb auch, wenn der Hauptteil blockiert
exports.waechter=ms=>{try{const {Worker}=require('worker_threads');new Worker(`setTimeout(()=>process.kill(process.pid),${+ms})`,{eval:true}).unref()}catch{}};
