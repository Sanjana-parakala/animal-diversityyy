// Load species data, render search results, show detail modal
let species = [];
const resultsEl = document.getElementById('results');
const searchInput = document.getElementById('searchInput');
const filterClass = document.getElementById('filterClass');
const detailModal = document.getElementById('detailModal');
const detailBody = document.getElementById('detailBody');
const closeBtn = document.getElementById('closeBtn');

async function loadData(){
  try{
    const res = await fetch('data/species.json');
    species = await res.json();
    populateClassFilter();
    renderList(species);
  }catch(e){
    resultsEl.innerHTML = '<p style="padding:20px;color:#a33">Failed to load data: '+e.message+'</p>';
  }
}

function populateClassFilter(){
  const classes = Array.from(new Set(species.map(s=>s.taxonomy.class))).sort();
  for(const c of classes){
    const opt = document.createElement('option'); opt.value=c; opt.textContent=c; filterClass.appendChild(opt);
  }
}

function renderList(items){
  resultsEl.innerHTML='';
  if(items.length===0){ resultsEl.innerHTML='<p style="padding:18px">No species match your search.</p>'; return; }
  for(const s of items){
    const card = document.createElement('article'); card.className='card';
    const thumb = document.createElement('div'); thumb.className='thumb';
    const img = document.createElement('img'); img.src = s.images?.[0]||'images/placeholder.svg'; img.alt = s.common_name;
    thumb.appendChild(img);
    const h = document.createElement('h3'); h.textContent = s.common_name;
    const meta = document.createElement('div'); meta.className='meta'; meta.textContent = `${s.scientific_name} • ${s.taxonomy.class}`;
    const btn = document.createElement('button'); btn.className='btn'; btn.textContent='View details';
    btn.onclick = ()=>openDetail(s.id);
    card.appendChild(thumb); card.appendChild(h); card.appendChild(meta); card.appendChild(btn);
    resultsEl.appendChild(card);
  }
}

function openDetail(id){
  const s = species.find(x=>x.id===id);
  if(!s) return;
  detailBody.innerHTML = `
    <div class="detail-grid">
      <div class="left">
        <div style="height:220px;margin-bottom:12px;overflow:hidden;border-radius:8px"><img src="${s.images?.[0]||'images/placeholder.svg'}" style="width:100%;height:100%;object-fit:cover"/></div>
        <h3 style="margin:6px 0">${s.common_name}</h3>
        <div class="meta">${s.scientific_name}</div>
        <dl style="margin-top:10px;font-size:14px">
          <dt><strong>Class</strong></dt><dd>${s.taxonomy.class}</dd>
          <dt><strong>Order</strong></dt><dd>${s.taxonomy.order}</dd>
          <dt><strong>Family</strong></dt><dd>${s.taxonomy.family}</dd>
          <dt><strong>Conservation</strong></dt><dd>${s.conservation_status||'—'}</dd>
        </dl>
      </div>
      <div>
        <h2>Description</h2>
        <p>${s.description}</p>
        <h3>Key facts</h3>
        <ul>
          <li><strong>Average lifespan:</strong> ${s.avg_lifespan||'—'}</li>
          <li><strong>Diet:</strong> ${s.diet||'—'}</li>
          <li><strong>Range:</strong> ${s.range||'—'}</li>
        </ul>
        <h3>Related articles</h3>
        ${s.articles && s.articles.length ? s.articles.map(a=>`<div class="article"><a href="${a.url}" target="_blank" rel="noopener">${a.title}</a><div class="meta">${a.source||''}</div><p>${a.summary||''}</p></div>`).join('') : '<p>No articles in dataset.'}
      </div>
    </div>
  `;
  detailModal.classList.remove('hidden');
}

closeBtn.addEventListener('click', ()=> detailModal.classList.add('hidden'));
detailModal.addEventListener('click', (e)=>{ if(e.target===detailModal) detailModal.classList.add('hidden'); });

// Simple search: tokenized contains search on several fields
function matchesQuery(item, q){
  if(!q) return true;
  q = q.toLowerCase();
  if(item.common_name.toLowerCase().includes(q)) return true;
  if(item.scientific_name.toLowerCase().includes(q)) return true;
  if(item.description && item.description.toLowerCase().includes(q)) return true;
  if(item.taxonomy){ if(item.taxonomy.class.toLowerCase().includes(q)) return true; if(item.taxonomy.order.toLowerCase().includes(q)) return true; if(item.taxonomy.family.toLowerCase().includes(q)) return true; }
  if(item.articles){ for(const a of item.articles){ if(a.title && a.title.toLowerCase().includes(q)) return true; if(a.summary && a.summary.toLowerCase().includes(q)) return true; } }
  return false;
}

let debounceTimer = null;
function doFilter(){
  const q = searchInput.value.trim();
  const cls = filterClass.value;
  let filtered = species.filter(s=>matchesQuery(s,q));
  if(cls) filtered = filtered.filter(s=>s.taxonomy.class===cls);
  renderList(filtered);
}
searchInput.addEventListener('input', ()=>{ clearTimeout(debounceTimer); debounceTimer=setTimeout(doFilter,200); });
filterClass.addEventListener('change', doFilter);

// Load
loadData();
