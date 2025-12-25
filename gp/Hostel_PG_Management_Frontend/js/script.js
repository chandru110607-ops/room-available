// UI interactions: mobile menu, modal behavior, accessibility
function toggleMenu(){
  const nav = document.getElementById('primary-navigation');
  const btn = document.querySelector('.menu-toggle');
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', !expanded);
  nav.classList.toggle('show');
}

// close menu when clicking a link (mobile)
document.addEventListener('click', (e)=>{
  if(e.target.matches('.nav-links a')){
    const nav = document.getElementById('primary-navigation');
    if(nav.classList.contains('show')){nav.classList.remove('show'); document.querySelector('.menu-toggle').setAttribute('aria-expanded','false')}
  }
});

// close on resize if larger screen
window.addEventListener('resize', ()=>{
  if(window.innerWidth>820){
    const nav = document.getElementById('primary-navigation');
    nav.classList.remove('show');
    const btn = document.querySelector('.menu-toggle'); if(btn) btn.setAttribute('aria-expanded','false');
  }
});

function openLogin(){
  const modal = document.getElementById('login-modal');
  if(modal){
    modal.style.display = 'flex';
    return;
  }
  // If there is no modal on this page, navigate to the standalone login page (unless already there)
  if(window.location.href.indexOf('login.html') === -1){
    window.location.href = 'login.html';
  }
}
function closeLogin(){
  const modal = document.getElementById('login-modal');
  if(modal) modal.style.display = 'none';
}

// Demo credentials / user storage
const USER_KEY = 'hostel_pg_user_v1';
const DEMO_USER = {username:'user',password:'pass',name:'Demo User'};

function getCurrentUser(){
  try{ const raw = localStorage.getItem(USER_KEY); return raw?JSON.parse(raw):null }catch(e){return null}
}

function setCurrentUser(u){ if(u) localStorage.setItem(USER_KEY, JSON.stringify(u)); else localStorage.removeItem(USER_KEY); updateAuthUI(); }

function login(){ handleLogin(true); }

function handleLogin(fromModal=true){
  // find username/password from modal or page form
  const uIn = document.getElementById(fromModal? 'login-username':'username');
  const pIn = document.getElementById(fromModal? 'login-password':'password');
  const err = document.getElementById('login-error');
  if(err) err.textContent = '';
  const username = uIn?uIn.value.trim():'';
  const password = pIn?pIn.value:'';

  if(!username || !password){
    if(err) err.textContent = 'Please enter username and password.';
    else showToast('Please enter username and password.');
    return;
  }

  // Demo authentication (replace with real backend call when available)
  // For demo/testing: accept any username/password and consider the user signed in
  setCurrentUser({username:username, name: username});
  if(err) err.textContent = '';
  if(fromModal){ closeLogin(); showToast(`Welcome back, ${username}`); }
  else { showToast(`Welcome, ${username}`); window.location.href = 'index.html'; }
  if(uIn) uIn.value = '';
  if(pIn) pIn.value = '';
  return;
}

function logout(){
  const ok = confirm('Log out?');
  if(!ok) return;
  setCurrentUser(null);
  showToast('Logged out');
}

function updateAuthUI(){
  const user = getCurrentUser();
  const btn = document.querySelector('.login-btn') || document.getElementById('auth-btn');
  if(!btn) return;
  if(user){
    btn.textContent = user.name || user.username || 'Account';
    btn.onclick = () => { logout(); };
    btn.classList.add('auth-user');
  } else {
    btn.textContent = 'Login';
    btn.onclick = () => openLogin();
    btn.classList.remove('auth-user');
  }
}


// close modal when clicking outside or pressing Esc
document.addEventListener('click', (e)=>{
  const modal = document.getElementById('login-modal');
  if(modal && modal.style.display==='flex' && e.target === modal){ closeLogin(); }
});
window.addEventListener('keydown', (e)=>{ if(e.key==='Escape') { closeLogin(); const nav=document.getElementById('primary-navigation'); if(nav) nav.classList.remove('show'); } });

// Local storage key for saved rooms
const STORAGE_KEY = 'hostel_pg_rooms_v1';

// Default rooms data
const defaultRooms = [
  {id:101,type:'Single',price:4500,available:true},
  {id:102,type:'Double',price:3200,available:false},
  {id:103,type:'Single',price:4000,available:true},
  {id:104,type:'Double',price:3500,available:true}
];

function loadRooms(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) { localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRooms)); return JSON.parse(JSON.stringify(defaultRooms)); }
    return JSON.parse(raw);
  }catch(e){ console.warn('Failed to load rooms, using default', e); return JSON.parse(JSON.stringify(defaultRooms)); }
}
function saveRooms(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

let rooms = loadRooms();

// Toast helper (creates container if missing)
function showToast(message, duration=3000){
  let container = document.getElementById('toast-container');
  if(!container){
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live','polite');
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = message;
  container.appendChild(t);
  // animate in
  window.requestAnimationFrame(()=> t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=> t.remove(), 300); }, duration);
}

function renderRooms(){
  const list = document.getElementById('rooms-list');
  if(!list) return;
  list.innerHTML='';
  let avail = 0;
  rooms.forEach(r=>{
    const div = document.createElement('div');
    div.className='card';
    let actionHtml = '';
    if(r.available){
      actionHtml = `<button class="btn" onclick="bookRoom(${r.id})">Book</button>`;
      avail++;
    } else {
      actionHtml = `<button class="table-action" onclick="unbookRoom(${r.id})">Cancel</button>`;
    }
    div.innerHTML = `<h4>Room ${r.id} - ${r.type}</h4><p class="meta">Rent: ₹${r.price}/mo</p><p class="meta">Status: <span class="${r.available?'available':'occupied'}">${r.available?'Available':'Booked'}</span></p>${actionHtml}`;
    list.appendChild(div);
  })
  const availNode = document.getElementById('avail-count'); if(availNode) availNode.textContent = avail;
  const dueNode = document.getElementById('due-count'); if(dueNode) dueNode.textContent = 2; // demo stub
  const compNode = document.getElementById('open-complaints'); if(compNode) compNode.textContent = 1; // demo stub
}

// render table in rooms page
function renderRoomsTable(){
  const tbody = document.getElementById('rooms-table-body');
  if(!tbody) return;
  tbody.innerHTML='';
  rooms.forEach(r=>{
    const tr = document.createElement('tr');
    const status = r.available?'<span class="available">Available</span>':'<span class="occupied">Booked</span>';
    const action = r.available?`<button class="table-action" onclick="bookRoom(${r.id})">Book</button>`:`<button class="table-action" onclick="unbookRoom(${r.id})">Cancel</button>`;
    tr.innerHTML = `<td>${r.id}</td><td>${r.type}</td><td>₹${r.price}</td><td>${status}</td><td>${action}</td>`;
    tbody.appendChild(tr);
  })
}

function bookRoom(id){
  const idx = rooms.findIndex(r=>r.id===id);
  if(idx===-1) { showToast('Room not found'); return; }
  if(!rooms[idx].available) { showToast('Room already booked'); return; }
  const ok = confirm(`Confirm booking for Room ${id}?`);
  if(!ok) return;
  rooms[idx].available = false;
  saveRooms(rooms);
  // update UI
  renderRooms();
  renderRoomsTable();
  showToast(`Room ${id} booked successfully.`);
}

function unbookRoom(id){
  const idx = rooms.findIndex(r=>r.id===id);
  if(idx===-1) { showToast('Room not found'); return; }
  if(rooms[idx].available) { showToast('Room is not booked'); return; }
  const ok = confirm(`Cancel booking for Room ${id}?`);
  if(!ok) return;
  rooms[idx].available = true;
  saveRooms(rooms);
  renderRooms();
  renderRoomsTable();
  showToast(`Booking for Room ${id} canceled.`);
} 

// Notices
const notices = [ 'Water supply will be shut on Dec 31 for maintenance', 'Monthly meeting on Jan 5 at 6 PM' ];
function renderNotices(){
  const node = document.getElementById('notices-list');
  if(!node) return;
  node.innerHTML='';
  notices.forEach(n=>{
    const li = document.createElement('li');
    li.textContent = n;
    node.appendChild(li);
  })
}

// initialize UI
document.addEventListener('DOMContentLoaded', ()=>{
  rooms = loadRooms();
  renderRooms();
  renderRoomsTable();
  renderNotices();
  updateAuthUI();
});