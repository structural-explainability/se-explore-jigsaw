const el=(t,a={},p,c)=>{const n=document.createElement(t);for(const[k,v]of Object.entries(a))n.setAttribute(k,v);if(c!==undefined)n.textContent=c;if(p)p.appendChild(n);return n};
const btn=(p,l,f,pressed)=>{const b=el("button",{type:"button"},p,l);b.addEventListener("click",f);if(pressed!==undefined)b.setAttribute("aria-pressed",String(pressed));return b};
const chip=(v)=>el("span",{class:`value ${v?"value-true":"value-false"}`},null,v?"True":"False");
