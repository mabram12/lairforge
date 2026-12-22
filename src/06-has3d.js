// The PS4 browser has no WebGL, so the 3D hub and fights are left out there and the 2D ones stay.
const HAS3D=(()=>{if(ON_PS4)return false;try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}})();
