
// ── LOADER ──
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hide');
  }, 2800);
});

// ── CURSOR ──
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx=0, my=0, rx=0, ry=0;
document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
(function animCursor(){
  rx += (mx-rx)*0.12; ry += (my-ry)*0.12;
  cursor.style.left = mx+'px'; cursor.style.top = my+'px';
  ring.style.left = rx+'px'; ring.style.top = ry+'px';
  requestAnimationFrame(animCursor);
})();
document.querySelectorAll('a,button,.menu-card,.gallery-item').forEach(el=>{
  el.addEventListener('mouseenter',()=>{
    cursor.style.width='18px'; cursor.style.height='18px';
    ring.style.width='52px'; ring.style.height='52px';
  });
  el.addEventListener('mouseleave',()=>{
    cursor.style.width='10px'; cursor.style.height='10px';
    ring.style.width='36px'; ring.style.height='36px';
  });
});

// ── NAVBAR SCROLL ──
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ── THREE.JS HERO PARTICLES ──
(function initThree(){
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 100);
  camera.position.z = 5;

  // Particles
  const count = 180;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for(let i=0;i<count;i++){
    pos[i*3]   = (Math.random()-0.5)*14;
    pos[i*3+1] = (Math.random()-0.5)*8;
    pos[i*3+2] = (Math.random()-0.5)*6;
    sizes[i]   = Math.random()*2+0.5;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes,1));

  const mat = new THREE.PointsMaterial({
    color: 0xC87941, size: 0.04, transparent: true, opacity: 0.45,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let t=0;
  (function animate(){
    requestAnimationFrame(animate);
    t += 0.003;
    particles.rotation.y = t * 0.08;
    particles.rotation.x = Math.sin(t*0.3)*0.05;
    renderer.render(scene,camera);
  })();
})();

// ── SCROLL REVEAL ──
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach((e,i) => {
    if(e.isIntersecting){
      setTimeout(()=>e.target.classList.add('visible'), i*80);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(el => observer.observe(el));

// ── CART LOGIC ──
let cart = [];
function formatN(n){ return '₦'+n.toLocaleString(); }

function renderCart(){
  const body = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');
  const count = document.getElementById('cart-count');
  count.textContent = cart.reduce((s,i)=>s+i.qty,0);

  if(cart.length===0){
    body.innerHTML='<p style="color:rgba(245,237,216,0.4);font-size:0.9rem;text-align:center;padding:2rem 0;">Your bag is empty. Add something delicious!</p>';
    footer.style.display='none';
    return;
  }
  footer.style.display='';
  let html='';
  let total=0;
  cart.forEach((item,idx)=>{
    const sub=item.price*item.qty;
    total+=sub;
    html+=`<div class="cart-item">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div style="font-size:0.78rem;color:rgba(245,237,216,0.4);">x${item.qty} × ${formatN(item.price)}</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="cart-item-price">${formatN(sub)}</span>
        <button onclick="removeFromCart(${idx})" style="background:none;border:none;color:rgba(245,237,216,0.4);font-size:1rem;cursor:pointer;">✕</button>
      </div>
    </div>`;
  });
  body.innerHTML=html;
  document.getElementById('cartTotal').textContent=formatN(total);
}

function removeFromCart(idx){
  cart.splice(idx,1);
  renderCart();
}

function showToast(msg){
  const t=document.getElementById('toast');
  document.getElementById('toast-msg').textContent=msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2800);
}

// Qty controls
document.querySelectorAll('.menu-card').forEach(card=>{
  const minus=card.querySelector('.qty-btn.minus');
  const plus=card.querySelector('.qty-btn.plus');
  const val=card.querySelector('.qty-val');
  const addBtn=card.querySelector('.add-cart-btn');
  const name=card.dataset.name;
  const price=parseInt(card.dataset.price);

  minus.addEventListener('click',()=>{ if(+val.textContent>1) val.textContent=+val.textContent-1; });
  plus.addEventListener('click',()=>{ val.textContent=+val.textContent+1; });

  addBtn.addEventListener('click',()=>{
    const qty=+val.textContent;
    const existing=cart.find(i=>i.name===name);
    if(existing) existing.qty+=qty;
    else cart.push({name,price,qty});
    showToast(`${name} added to bag!`);
    renderCart();
  });
});

// Payment tabs (booking)
document.getElementById('payTabs').addEventListener('click',e=>{
  const btn=e.target.closest('.pay-tab');
  if(!btn) return;
  document.querySelectorAll('#payTabs .pay-tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#booking .pay-panel').forEach(p=>p.classList.add('d-none'));
  document.getElementById('pay-'+btn.dataset.pay).classList.remove('d-none');
});

// Payment tabs (cart)
document.getElementById('cartPayTabs').addEventListener('click',e=>{
  const btn=e.target.closest('.pay-tab');
  if(!btn) return;
  document.querySelectorAll('#cartPayTabs .pay-tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#cartModal .pay-panel').forEach(p=>p.classList.add('d-none'));
  document.getElementById('pay-'+btn.dataset.pay).classList.remove('d-none');
});

// Place Order
document.getElementById('placeOrder').addEventListener('click',()=>{
  if(cart.length===0) return;
  cart=[];
  renderCart();
  bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();
  showToast('Order placed! We\'ll confirm via WhatsApp.');
});

// Booking submit
document.getElementById('bookingSubmit').addEventListener('click',()=>{
  new bootstrap.Modal(document.getElementById('successModal')).show();
});

renderCart();
