/*
 Things that make a 3D view start sooner without changing a pixel of it.
*/
// Starting the graphics card takes over a second on a small one, and the page stands still
// for as long. A worker does it while the student is still reading, so the real view finds
// the card awake. If the browser cannot do this, the view simply starts as it did before.
let helper=null,ready=Promise.resolve();
export function wakeGraphics(){
 if(globalThis.pomeWake){helper=pomeWake.worker;ready=pomeWake.ready;globalThis.pomeWake=null;return}
 if(helper||!globalThis.Worker||!globalThis.OffscreenCanvas)return;
 try{
  const url=URL.createObjectURL(new Blob([`let gl;try{gl=new OffscreenCanvas(1,1).getContext('webgl2',{powerPreference:'high-performance',antialias:false});gl&&(gl.clear(gl.COLOR_BUFFER_BIT),gl.finish())}catch{}postMessage(!!gl)`],{type:'text/javascript'}));
  helper=new Worker(url);ready=new Promise(go=>{helper.onmessage=helper.onerror=()=>{URL.revokeObjectURL(url);go()}})
 }catch{helper=null}
}
// Waits for the card without holding the page. A view that does not wait only starts more slowly.
export function awake(){wakeGraphics();return Promise.race([ready,new Promise(go=>setTimeout(go,3000))])}
// The view has its own context now; the worker and its small one can go.
export function graphicsAwake(){helper?.terminate();helper=null}

// Three.js asks for the full error report of every shader, and each question waits for the
// graphics card. Ask once at the end instead, and only when something is being checked.
export function trustShaders(renderer){renderer.debug.checkShaderErrors=false;return renderer}
export function shaderReport(renderer){
 const gl=renderer.getContext(),bad=[];
 for(const p of renderer.info.programs)if(!gl.getProgramParameter(p.program,gl.LINK_STATUS))bad.push(p.name+': '+gl.getProgramInfoLog(p.program));
 for(const line of bad)console.error('Shader not linked',line);
 return bad
}
