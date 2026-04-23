// Inicializar EmailJS — substitua "YOUR_PUBLIC_KEY" pela sua chave pública do EmailJS
  // Cadastre-se em https://www.emailjs.com para obter as credenciais gratuitas
  // (emailjs.init("YOUR_PUBLIC_KEY"));

// ─── CURSOR MAGNÉTICO ─────────────────────────────────────────────
const cursor     = document.getElementById("cursor");
const ambientOrb = document.getElementById("ambient-orb");
let mx=0,my=0,rx=0,ry=0;

// Esconde o cursor personalizado em dispositivos touch
const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
if (isTouchDevice && cursor) cursor.style.display = "none";

document.addEventListener("mousemove", e => {
  if (isTouchDevice) return;
  mx = e.clientX; my = e.clientY;
  cursor.style.left = mx+"px"; cursor.style.top = my+"px";
  const px = (mx/window.innerWidth*100).toFixed(1);
  const py = (my/window.innerHeight*100).toFixed(1);
  ambientOrb.style.background =
    `radial-gradient(700px circle at ${px}% ${py}%,rgba(93,221,162,.10) 0%,rgba(93,221,162,.045) 35%,transparent 68%)`;
});

// ─── REVEAL ON SCROLL (IntersectionObserver) ──────────────────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -48px 0px" });

function initReveal() {
  document.querySelectorAll(".page.active .reveal, .page.active .reveal-group").forEach(el => {
    revealObs.observe(el);
  });
}

// ─── PARTNER CARDS — 3D tilt ──────────────────────────────────────
document.addEventListener("mousemove", e => {
  document.querySelectorAll(".partner-card").forEach(card => {
    const r = card.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width/2))  / (r.width/2);
    const dy = (e.clientY - (r.top  + r.height/2)) / (r.height/2);
    const inner = card.querySelector(".card-inner");
    if (inner) inner.style.transform =
      `perspective(900px) rotateY(${dx*4}deg) rotateX(${-dy*4}deg) scale(1.008)`;
  });
});
document.addEventListener("mouseleave", () => {
  document.querySelectorAll(".partner-card .card-inner").forEach(el => {
    el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)";
  });
});

// ─── ROUTER ───────────────────────────────────────────────────────
function navigate(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active","page-enter"));
  const target = document.getElementById("page-"+page);
  if (!target) return;
  target.classList.add("active");
  requestAnimationFrame(() => { target.classList.add("page-enter"); setTimeout(initReveal,80); });
  document.querySelectorAll(".nav-link").forEach(l=>l.classList.remove("active"));
  const n = document.getElementById("nav-"+page);
  if (n) n.classList.add("active");
  window.scrollTo({top:0,behavior:"instant"});
  const t = {
    home:"Saving Agency — Fazemos de tudo para contar boas histórias",
    cultura:"Nossa Cultura | Saving Agency",clientes:"Clientes | Saving Agency",
    trabalhos:"Trabalhos | Saving Agency",audiovisual:"Studios | Saving Agency",
    "nosso-time":"Nosso Time | Saving Agency","faca-parte":"Faça Parte | Saving Agency",
    contato:"Contato | Saving Agency"
  };
  document.title = t[page]||"Saving Agency";
}

// ─── MOBILE MENU ──────────────────────────────────────────────────
function toggleMenu(){ document.getElementById("mobile-menu").classList.toggle("open"); }

// ─── CASE CAROUSEL ────────────────────────────────────────────────
let currentCase=0;
const totalCases=4;
const caseNames=["DIOR","Época Cosméticos","FQM","Vast Infraestrutura"];

function showCase(n){
  document.querySelectorAll(".case-slide").forEach((s,i)=>s.classList.toggle("active",i===n));
  document.getElementById("case-label").textContent =
    (n+1).toString().padStart(2,"0")+" / "+totalCases.toString().padStart(2,"0")+" — "+caseNames[n];
  updateDots();
}
function nextCase(){ currentCase=(currentCase+1)%totalCases; showCase(currentCase); }
function prevCase(){ currentCase=(currentCase-1+totalCases)%totalCases; showCase(currentCase); }
function updateDots(){
  const c=document.getElementById("case-dots"); c.innerHTML="";
  for(let i=0;i<totalCases;i++){
    const d=document.createElement("div");
    d.style.cssText=`width:${i===currentCase?"24px":"6px"};height:6px;background:${i===currentCase?"#5ddda2":"rgba(255,255,255,.18)"};border-radius:3px;transition:all .4s cubic-bezier(.22,1,.36,1);cursor:pointer`;
    d.onclick=()=>{currentCase=i;showCase(i);clearInterval(carouselTimer);carouselTimer=setInterval(nextCase,5000);};
    c.appendChild(d);
  }
}
let carouselTimer=setInterval(nextCase,5000);

// ─── WORK FILTER ──────────────────────────────────────────────────
function filterWork(btn,cat){
  document.querySelectorAll(".filter-btn").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".work-item").forEach(item=>{
    const show=cat==="all"||item.dataset.wcat===cat;
    item.style.display=show?"":"none";
    if(show) item.style.animation="pageEnter .45s cubic-bezier(.22,1,.36,1) forwards";
  });
}

// ─── FORMS ────────────────────────────────────────────────────────
function handleNewsletter(e){
  e.preventDefault();
  const btn=e.target.querySelector("button");
  const orig=btn.textContent;
  btn.textContent="✓"; btn.style.background="#111"; btn.style.color="#5ddda2";
  e.target.reset();
  setTimeout(()=>{btn.textContent=orig;btn.style.background="";btn.style.color="";},3000);
}
function handleContactSubmit(e){
  e.preventDefault();
  const btn=e.target.querySelector("button[type=submit]");
  const originalText = btn.textContent;
  btn.textContent="Enviando..."; btn.disabled=true;

  // Para ativar envio real via EmailJS:
  // 1. Cadastre-se em https://www.emailjs.com
  // 2. Configure um serviço de email e template
  // 3. Descomente e preencha as linhas abaixo com seus IDs:
  //
  // emailjs.sendForm("SERVICE_ID", "TEMPLATE_ID", e.target)
  //   .then(() => {
  //     btn.style.display="none";
  //     document.getElementById("contact-success").classList.remove("hidden");
  //     e.target.reset();
  //   })
  //   .catch(() => {
  //     btn.textContent = "Erro — tente novamente";
  //     btn.disabled = false;
  //   });

  // Simulação (remova após configurar EmailJS):
  setTimeout(()=>{btn.style.display="none";document.getElementById("contact-success").classList.remove("hidden");e.target.reset();},1200);
}

// ─── STAT COUNTER ANIMATION ──────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const displayFinal = el.dataset.display || null;
  const duration = 1800;
  const startTime = performance.now();
  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(eased * target);
    if (progress >= 1 && displayFinal) {
      el.textContent = displayFinal;
    } else {
      el.textContent = value + '+';
    }
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Observe stat numbers
const statObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
      statObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

const proofHero = document.getElementById('proof-hero');
if (proofHero) statObs.observe(proofHero);

// ─── NAV SCROLL ───────────────────────────────────────────────────
window.addEventListener("scroll",()=>{
  document.getElementById("main-nav").className=window.scrollY>60?"nav-solid":"nav-transparent";
});

// ─── INIT ─────────────────────────────────────────────────────────
showCase(0);
document.getElementById("page-home").classList.add("page-enter");
setTimeout(initReveal,120);