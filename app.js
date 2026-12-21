function card(x,kind){return `<article class="card" data-kind="${kind}"><div class="meta">${kind} ${x.source? " • "+x.source:""}</div><h3>${x.title||x[0]}</h3>${x.text?`<div class="verse">${x.text}</div>`:""}<p>${x.meaning||x[2]||""}</p>${x.words?`<details><summary>पदच्छेद / शब्दार्थ / उच्चारण</summary><div class="detail"><p><b>शब्दार्थ:</b> ${x.words}</p>${x.pron?`<p><b>उच्चारण-सहायता:</b> ${x.pron}</p>`:""}</div></details>`:""}${x.bhav?`<details><summary>भावार्थ एवं टिप्पणी</summary><p class="detail">${x.bhav}</p>${x.note?`<p class="small">${x.note}</p>`:""}</details>`:""}</article>`}
function simple(x,k){return `<article class="card" data-kind="${k}"><div class="meta">${k}</div><h3>${x[0]}</h3><p>${x[2]}</p><p class="small">अगले विस्तार में मूल पाठ, संदर्भ, अर्थ और अध्ययन-सामग्री जोड़ी जाएगी।</p></article>`}
document.getElementById("mantras").innerHTML=MANTRAS.map(x=>card(x,"मंत्र")).join("");
document.getElementById("books").innerHTML=BOOKS.map(x=>simple(x,"शास्त्र")).join("");
document.getElementById("gods").innerHTML=GODS.map(x=>simple(x,"देवता")).join("");
document.getElementById("saints").innerHTML=SAINTS.map(x=>simple(x,"भक्त")).join("");
document.getElementById("skills").innerHTML=SKILLS.map(x=>simple(x,x[1])).join("");
function filter(){let q=document.getElementById("q").value.toLowerCase(),k=document.getElementById("filter").value;document.querySelectorAll(".card").forEach(c=>{let ok=c.innerText.toLowerCase().includes(q)&&(k==="all"||c.dataset.kind===k);c.classList.toggle("hidden",!ok)})}
document.getElementById("q").addEventListener("input",filter);document.getElementById("filter").addEventListener("change",filter);
