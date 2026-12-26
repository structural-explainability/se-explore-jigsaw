const J=FourPieceLogic,A=FourPieceArt,data=DATA;
const R=[["AllPiecesPresent","All the pieces are in the puzzle"],["TouchingSidesFit","The sides that touch fit each other"],["OneJoinedGroup","The pieces are joined in one group"],["PictureMakesSense","The picture makes sense"],["PictureIsUpright","The picture is upright"]];
const parse=(k)=>[0,2,4,6].map(i=>k[i]==="-"?null:{id:"shdt".indexOf(k[i]),turn:+k[i+1]});
const all=Object.entries(data.assemblies);
const st={need:[],name:"MyPuzzleIsComplete",shown:false,kept:[],asked:false};
document.getElementById("defs").innerHTML=A.defs(data.pieces);
function draw(host,key,label){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","-6 -6 212 212");s.setAttribute("class","sk-fig");s.setAttribute("role","img");s.setAttribute("aria-label",label);
 s.innerHTML=[0,1,2,3].map(i=>`<rect class="fj-place" x="${i%2*100}" y="${(i>1)*100}" width="100" height="100"/>`).join("")+parse(key).map((p,i)=>p?`<g transform="translate(${i%2*100+50} ${(i>1)*100+50}) rotate(${p.turn*90})">${A.piece(data.pieces[p.id],p.id)}</g>`:"").join("");host.appendChild(s)}
const accepts=(v)=>st.need.every(i=>v[i]==="1");
// A puzzle the definition accepts, chosen to break as many unrequired sentences as it can.
function next(){const c=all.filter(([k,v])=>accepts(v)&&!st.kept.some(o=>data.assemblies[o]===v));
 const no=(v)=>[0,1,2,3,4].filter(i=>v[i]==="0").length,full=(k)=>k.includes("-")?0:1;
 const e=(k)=>k==="--------"?1:0;c.sort((a,b)=>e(b[0])-e(a[0])||no(b[1])-no(a[1])||full(b[0])-full(a[0])||(a[0]<b[0]?1:-1));return c[0]}
const left=document.getElementById("left"),right=document.getElementById("right");
const nameBox=document.getElementById("name");
nameBox.addEventListener("input",()=>{st.name=nameBox.value;lean()});
function lean(){const ok=/^[A-Za-z][A-Za-z0-9]*$/.test(st.name);document.getElementById("namehint").textContent=ok?"You choose the name. Lean does not read any meaning in it.":"Use letters and digits, starting with a letter.";
 document.getElementById("lean").textContent=st.need.length?`def ${ok?st.name:"…"} (assembly : Assembly) : Prop :=\n`+st.need.map(i=>`  ${R[i][0]} assembly`).join(" ∧\n"):"Choose at least one sentence."}
function toggle(i){st.need=st.need.includes(i)?st.need.filter(x=>x!==i):[...st.need,i].sort();st.kept=[];st.asked=false;render()}
function render(){const p=document.getElementById("pick");p.replaceChildren();R.forEach(([,t],i)=>btn(p,t,()=>toggle(i),st.need.includes(i)));lean();
 right.replaceChildren();const c=el("section",{class:"card"},right);
 if(!st.need.length){el("p",{class:"sk-big"},c,"What must be True?");el("p",{class:"note"},c,"Choose the sentences your definition requires. Then see what it accepts.");return}
 const n=all.filter(([,v])=>accepts(v)).length,w=next();
 if(w&&/0/.test(w[1].slice(0,5))){const empty=w[0]==="--------";
  el("p",{class:"sk-big"},c,"Your definition accepts this puzzle.");draw(c,w[0],"A puzzle your definition accepts");
  if(empty)el("p",{class:"note"},c,"There are no pieces here, so no two sides touch. For all sides that touch, they fit.");
  if(!st.asked){el("p",{},c,"Is that what you meant by complete?");const a=el("div",{class:"fj-actions"},c);btn(a,"Yes, I accept it",()=>{st.kept.push(w[0]);render()});btn(a,"No, not that one",()=>{st.asked=true;render()})}
  else{el("p",{},c,"These sentences are False for this puzzle. Which one will you require?");const a=el("div",{class:"sk-pick fj-actions"},c);[0,1,2,3,4].filter(i=>w[1][i]==="0").forEach(i=>btn(a,R[i][1],()=>toggle(i)))}
 }else{el("p",{class:"sk-big"},c,n===1?"Your definition accepts this puzzle, and no other.":"You have seen every kind of puzzle your definition accepts.");draw(c,"s0h0d0t0","The upright picture");
  if(!accepts("11110")){el("p",{class:"sk-big"},c,"It does not accept this one.");draw(c,"d1s1t1h1","The finished picture, facing right");el("p",{},c,"Is that what you meant by complete?")}}
 const m=el("section",{class:"card"},right);el("h2",{},m,"What your definition accepts");el("p",{},m,`${n.toLocaleString("en-US")} of ${all.length.toLocaleString("en-US")} arrangements, from an empty puzzle to a full one.`);
 const sig=(f)=>all.map(([,v])=>+f(v)).join("");const me=sig(accepts);
 for(const[i,nm]of[[5,"IsCompleteAnyWayUp"],[6,"IsCompleteAndUpright"]])if(me===sig(v=>v[i]==="1")){const ps=el("p",{class:"note"},m);ps.append("It accepts exactly what ");el("code",{},ps,nm);ps.append(` accepts. That definition has ${i===5?"four":"five"} sentences, and yours has ${["","one","two","three","four","five"][st.need.length]}.`)}
}
nameBox.value=st.name;render();
