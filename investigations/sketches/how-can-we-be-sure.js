const J=FourPieceLogic,A=FourPieceArt,data=DATA,P=data.pieces;
document.getElementById("defs").innerHTML=A.defs(P);
const NM=["sun","house","dog","tree"],PL=["top left","top right","bottom left","bottom right"],N=[[[1,1],[2,2]],[[2,3],[3,0]],[[0,0],[1,3]],[[0,1],[3,2]]];
const side=(id,t,s)=>P[id].edges[(s-t+4)%4],fits=(a,b)=>{const[x,m]=a.split(" "),[y,n]=b.split(" ");return x!=="flat"&&y!=="flat"&&x!==y&&m===n};
const st={start:null,board:null,step:0,show:false,done:{}};
const cell=(i,inner)=>`<g transform="translate(${i%2*100+50} ${(i>1)*100+50})">${inner}</g>`;
const pc=(p)=>`<g transform="rotate(${p.turn*90})">${A.piece(P[p.id],p.id)}</g>`;
function svg(host,board,cls,label,click){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","-22 -22 244 244");if(cls)s.setAttribute("class",cls);s.setAttribute("role",click?"group":"img");s.setAttribute("aria-label",label);
 s.innerHTML=[0,1,2,3].map(i=>`<rect class="fj-place" x="${i%2*100}" y="${(i>1)*100}" width="100" height="100"/>`).join("")+board.map((p,i)=>p?cell(i,pc(p)):"").join("");host.appendChild(s);return s}
const order=()=>[st.start,...N[st.start].map(x=>x[1]),3-st.start];
function tries(){const pl=order()[st.step],used=st.board.filter(Boolean).map(p=>p.id),out=[];
 for(const id of st.step?[0,1,2,3].filter(i=>!used.includes(i)):[0])for(let turn=0;turn<4;turn++){
  const ok=N[pl].every(([s,o])=>st.board[o]?fits(side(id,turn,s),side(st.board[o].id,st.board[o].turn,(s+2)%4)):!side(id,turn,s).startsWith("flat"));out.push({id,turn,ok})}return out}
function go(){const w=tries().find(t=>t.ok);st.board[order()[st.step]]={id:w.id,turn:w.turn};st.step++;st.show=false;if(st.step===4)st.done[st.start]=st.board;render()}
const main=document.getElementById("main"),ways=document.getElementById("ways");
function render(){main.replaceChildren();const c=el("section",{class:"card"},main),n=Object.keys(st.done).length;
 if(st.start===null){el("p",{class:"sk-big"},c,n?`${n} of 4 places tried. Put the sun piece somewhere else.`:"The sun piece must go in one of the four places. Choose one.");
  const a=el("div",{class:"fj-actions"},c);PL.forEach((t,i)=>{btn(a,t[0].toUpperCase()+t.slice(1),()=>{Object.assign(st,{start:i,board:[null,null,null,null],step:0,show:false});render()}).disabled=!!st.done[i]});
  if(n===4){c.replaceChildren();el("p",{class:"sk-big"},c,"There cannot be a fifth way.");const u=el("ol",{},c);["The sun piece must go in one of four places.","In each place, only one turn of the sun piece can work.","After that, each empty place has only one piece, turned one way, that fits.","So each place for the sun piece gives exactly one finished puzzle. Four places, four ways."].forEach(t=>el("li",{},u,t));
   el("p",{},c,"That is a proof. We tried 112 possibilities, not 6,144, and we know the answer for all of them.");
   el("p",{class:"note"},c,"A proof gives reasons that leave no case out. Lean checks that every step follows.");
   el("pre",{class:"sk"},c,"theorem complete_any_way_up_iff\n    {a : Assembly} (ha : a ∈ Assembly.all) :\n    IsCompleteAnyWayUp a ↔ a ∈ pictures");
   el("p",{class:"note"},c,"For any arrangement a: a is complete, any way up, if and only if a is one of the four pictures.");
   const b=el("div",{class:"fj-actions"},c);btn(b,"Start over",()=>{Object.assign(st,{start:null,step:0,done:{}});render()})}
 }else if(st.step===4){el("p",{class:"sk-big"},c,"Every step had only one choice.");svg(c,st.board,"sk-fig","A finished puzzle");el("p",{},c,`With the sun piece at the ${PL[st.start]}, there is exactly one way.`);const a=el("div",{class:"fj-actions"},c);btn(a,n===4?"What does this show?":"Try another place for the sun",()=>{st.start=null;render()})}
 else{const pl=order()[st.step],T=tries();
  el("p",{class:"sk-big"},c,st.step?`What can go at the ${PL[pl]}?`:`The sun piece is at the ${PL[pl]}. Which way can it be turned?`);
  el("p",{class:"note"},c,st.step?"It must fit every piece it touches. A flat side cannot fit another piece.":"Two of its sides will touch other pieces. A flat side cannot fit another piece.");
  svg(c,st.board,"sk-fig","The puzzle so far");const a=el("div",{class:"fj-actions"},c);
  if(!st.show)btn(a,st.step?`Try every piece, every way (${T.length})`:"Try all four turns",()=>{st.show=true;render()});
  else{const g=el("div",{class:"sk-tries"},c);T.forEach(t=>{const f=el("figure",{class:t.ok?"yes":"no"},g),b=[...st.board];b[pl]=t;svg(f,b,"",`${NM[t.id]} piece, ${t.ok?"fits":"does not fit"}`);el("figcaption",{},f,t.ok?"Can work":"Cannot fit")});
   el("p",{},c,`${T.length} tries, and only one can work: the ${NM[T.find(t=>t.ok).id]} piece, turned this way.`);btn(el("div",{class:"fj-actions"},c),"Put it there",go)}}
 ways.replaceChildren();for(let i=0;i<4;i++){const f=el("figure",{style:"margin:0;text-align:center;font-size:12.5px"},ways);svg(f,st.done[i]||[null,null,null,null],"",st.done[i]?"One way":"Not tried yet");el("figcaption",{class:"note"},f,"Sun "+PL[i])}}
render();
