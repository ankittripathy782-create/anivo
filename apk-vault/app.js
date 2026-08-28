const seedApps = [
  { id: 'habit-atlas', name: 'Habit Atlas', version: '2.4.0', category: 'Productivity', color: '#a5f075', description: 'A calm, visual way to build the routines that matter.', notes: 'New weekly view, gentler reminders, and a faster first launch.', date: 'Today', size: '18.7 MB' },
  { id: 'focus-timer', name: 'Focus Timer', version: '1.8.2', category: 'Productivity', color: '#ffbc68', description: 'A minimal pomodoro timer designed to keep you in flow.', notes: 'Improved alarm reliability and added an optional long-break setting.', date: '12 Aug 2026', size: '9.4 MB' },
  { id: 'clear-cache', name: 'Clear Cache', version: '3.1.0', category: 'Other', color: '#75d7f0', description: 'See what is taking space and clear it with confidence.', notes: 'Added storage insights and Android 16 compatibility.', date: '02 Aug 2026', size: '7.8 MB' }
];
const storeKey = 'apk-vault-apps';
const validCategories = ['Productivity', 'Education', 'Games', 'Other'];
let apps = JSON.parse(localStorage.getItem(storeKey) || 'null') || seedApps;
apps = apps.map(app => validCategories.includes(app.category) ? app : { ...app, category: 'Other' });
let selectedFilter = 'All';
let signedIn = sessionStorage.getItem('apk-vault-owner') === 'yes';
const $ = (s) => document.querySelector(s);
const esc = (value) => String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
function save(){ localStorage.setItem(storeKey, JSON.stringify(apps)); }
function icon(name){ return esc(name.split(/\s+/).map(word=>word[0]).join('').slice(0,2)); }
function appIcon(app){ return `<div class="app-icon" style="background:${esc(app.color)}">${app.iconData ? `<img src="${esc(app.iconData)}" alt="${esc(app.name)} app icon" />` : icon(app.name)}</div>`; }
function readImage(file){ return new Promise((resolve,reject)=>{if(!file)return resolve(null);const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);}); }
function renderApps(){
  const query = $('#searchInput').value.trim().toLowerCase();
  const visible = apps.filter(app => (selectedFilter === 'All' || app.category === selectedFilter) && `${app.name} ${app.category} ${app.description}`.toLowerCase().includes(query));
  $('#appGrid').innerHTML = visible.map(app => `<article class="app-card"><div class="app-top">${appIcon(app)}<span class="category">${esc(app.category).toUpperCase()}</span></div><div><h3>${esc(app.name)}</h3><p class="desc">${esc(app.description)}</p></div><div class="app-meta"><span>v${esc(app.version)} · ${esc(app.size)}</span></div><div class="card-actions"><button class="get-link" data-details="${esc(app.id)}">Details</button><button class="card-download" data-download="${esc(app.id)}">Download APK <span>↓</span></button></div></article>`).join('');
  $('#appCount').textContent = `${String(apps.length).padStart(2,'0')} APP${apps.length === 1 ? '' : 'S'} AVAILABLE`;
  $('#emptyState').hidden = visible.length > 0;
}
function renderManage(){
  $('#manageList').innerHTML = apps.map(app => `<div class="manage-item">${appIcon(app)}<div><h4>${esc(app.name)}</h4><p>v${esc(app.version)} · ${esc(app.date)}</p></div><button data-delete="${esc(app.id)}">REMOVE</button></div>`).join('');
}
function openDetails(id){
  const app = apps.find(item => item.id === id); if(!app) return;
  $('#detailsContent').innerHTML = `<div class="details-heading">${appIcon(app)}<div><h2>${esc(app.name)}</h2><p>${esc(app.category).toUpperCase()} · VERSION ${esc(app.version)}</p></div></div><p>${esc(app.description)}</p><div class="notes-box"><strong class="mono" style="color:var(--lime)">WHAT'S NEW IN v${esc(app.version)}</strong><br><br>${esc(app.notes)}</div><p class="mono" style="color:var(--muted)">PUBLISHED ${esc(app.date).toUpperCase()} · ${esc(app.size)}</p><button class="button primary details-download" data-download="${esc(app.id)}">Download APK <span>↓</span></button>`;
  $('#detailsDialog').showModal();
}
function toast(message){ const t=$('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600); }
$('#year').textContent = new Date().getFullYear(); renderApps(); renderManage();
$('#searchInput').addEventListener('input', renderApps);
$('#filters').addEventListener('click', e => { const b=e.target.closest('[data-filter]');if(!b)return;selectedFilter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));renderApps(); });
$('#appGrid').addEventListener('click', e => {const b=e.target.closest('[data-details]');if(b)openDetails(b.dataset.details);});
$('#adminTrigger').addEventListener('click', () => signedIn ? $('#dashboardDialog').showModal() : $('#adminDialog').showModal());
$('#loginForm').addEventListener('submit', e => {e.preventDefault();if($('#password').value === 'Ankit31/08/2005'){signedIn=true;sessionStorage.setItem('apk-vault-owner','yes');$('#adminDialog').close();$('#dashboardDialog').showModal();$('#password').value='';$('#loginMessage').textContent='';}else $('#loginMessage').textContent='That access key is not correct.';});
$('#logoutButton').addEventListener('click',()=>{signedIn=false;sessionStorage.removeItem('apk-vault-owner');$('#dashboardDialog').close();toast('Dashboard locked.');});
document.addEventListener('click', e => {const close=e.target.closest('[data-close]');if(close){const dlg=$('#'+close.dataset.close);dlg.close(); if(close.dataset.close==='aboutDialog') document.querySelector('#catalog').scrollIntoView({behavior:'smooth'});}const detail=e.target.closest('[data-details]');if(detail)openDetails(detail.dataset.details);const del=e.target.closest('[data-delete]');if(del){apps=apps.filter(app=>app.id!==del.dataset.delete);save();renderApps();renderManage();toast('App removed from public catalog.');}const download=e.target.closest('[data-download]');if(download){const app=apps.find(a=>a.id===download.dataset.download);if(app?.fileUrl){const a=document.createElement('a');a.href=app.fileUrl;a.download=app.fileName||`${app.name}.apk`;a.click();}else toast(`Download for ${app.name} would begin here.`);}});
const dz=$('#dropZone');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('drag')}));['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('drag')}));dz.addEventListener('drop',e=>{if(e.dataTransfer.files[0]){$('#apkFile').files=e.dataTransfer.files;setFileName(e.dataTransfer.files[0]);}});$('#apkFile').addEventListener('change',e=>setFileName(e.target.files[0]));function setFileName(file){if(file)$('#fileName').textContent=file.name;}
$('#uploadForm').addEventListener('submit', async e=>{e.preventDefault();const file=$('#apkFile').files[0];if(!file || !file.name.toLowerCase().endsWith('.apk')){toast('Please select an APK file.');return;}const iconFile=$('#appIcon').files[0];if(iconFile && !iconFile.type.startsWith('image/')){toast('Please select a PNG, JPG, WebP, or SVG icon.');return;}const name=$('#appName').value.trim();const version=$('#version').value.trim();const old=apps.find(a=>a.name.toLowerCase()===name.toLowerCase());const iconData=await readImage(iconFile);const item={id:old?.id || `${name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now()}`,name,version,category:$('#category').value,color:old?.color || '#a5f075',iconData:iconData || old?.iconData || null,description:$('#description').value.trim(),notes:$('#notes').value.trim(),date:'Today',size:`${(file.size/1024/1024).toFixed(1)} MB`,fileName:file.name,fileUrl:URL.createObjectURL(file)};if(old)apps=apps.map(a=>a.id===old.id?item:a);else apps.unshift(item);save();renderApps();renderManage();e.target.reset();$('#fileName').textContent='Choose an APK file';toast(old ? 'New version published.' : 'App published to the vault.');});
$('#aboutButton').addEventListener('click',()=>$('#aboutDialog').showModal());
