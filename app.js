const groups = [
 ["scriptures","शास्त्र"],["mantras","मंत्र"],["deities","देवता"],["devotees","भक्त"],["arts","कला"]
];
function card(item,kind){
 const [title,tag,desc,extra,source] = item;
 const d=document.createElement("article"); d.className="card"; d.dataset.kind=kind;
 d.innerHTML=`<div class="tag">${tag}</div><h3>${title}</h3><p>${desc}</p>${extra?`<details><summary>अर्थ / विवरण देखें</summary><p>${extra}</p>${source?`<p class="muted">स्रोत / टिप्पणी: ${source}</p>`:""}</details>`:""}${source&&!extra?`<p class="muted">${source}</p>`:""}`;
 return d;
}
for(const [key,kind] of groups){
 const target=document.getElementById(key);
 DATA[key].forEach(x=>target.appendChild(card(x,kind)));
}
function filterCards(){
 const q=document.getElementById("search").value.trim().toLowerCase();
 const f=document.getElementById("filter").value;
 document.querySelectorAll(".card").forEach(c=>{
   c.classList.toggle("hidden",!(c.innerText.toLowerCase().includes(q)&&(f==="all"||c.dataset.kind===f)));
 });
}
document.getElementById("search").addEventListener("input",filterCards);
document.getElementById("filter").addEventListener("change",filterCards);
