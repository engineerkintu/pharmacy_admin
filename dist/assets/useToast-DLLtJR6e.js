import{J as u}from"./vendor-aENl5Ik9.js";const t=u([]);let d=0;function a(){function o(e){const s=t.findIndex(i=>i.id===e);s>=0&&t.splice(s,1)}function c(e,s="success",i=4200){const n={id:++d,message:e,tone:s};return t.push(n),window.setTimeout(()=>o(n.id),i),n.id}return{toasts:t,toast:c,dismiss:o}}export{a as u};
//# sourceMappingURL=useToast-DLLtJR6e.js.map
