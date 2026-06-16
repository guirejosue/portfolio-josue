const pageLoadTime = Date.now();

    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const href = a.getAttribute('href');
            if (href && href !== '#') {
                const t = document.querySelector(href);
                if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
            }
        });
    });

    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.style.opacity = '1'; });
    }, { threshold: 0.1 });
    document.querySelectorAll('.exp-card, .proj-card, .skill-block').forEach(el => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.5s ease';
        obs.observe(el);
    });

    document.querySelectorAll('.proj-card,.exp-card,.skill-block,.hero-avatar-card').forEach(card=>{
 card.addEventListener('mousemove',(e)=>{
   const rect=card.getBoundingClientRect();
   const x=e.clientX-rect.left;
   const y=e.clientY-rect.top;
   const rotateY=((x/rect.width)-0.5)*12;
   const rotateX=((y/rect.height)-0.5)*-12;
   card.style.transform=`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
 });
 card.addEventListener('mouseleave',()=>{
   card.style.transform='perspective(1000px) rotateX(0) rotateY(0)';
 });
});

if (typeof THREE !== 'undefined') {
 const scene = new THREE.Scene();
 const camera = new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,0.1,1000);
 const renderer = new THREE.WebGLRenderer({canvas:document.getElementById('bg-canvas'),alpha:true});

 renderer.setSize(window.innerWidth,window.innerHeight);

 const geometry=new THREE.BufferGeometry();
 const particles=3000;
 const positions=new Float32Array(particles*3);

 for(let i=0;i<particles*3;i++){
  positions[i]=(Math.random()-0.5)*80;
 }

 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));

 const material=new THREE.PointsMaterial({
  size:0.05,
  color:'#60a5fa'
 });

 const points=new THREE.Points(geometry,material);
 scene.add(points);

 camera.position.z=15;

 function animate(){
  requestAnimationFrame(animate);
  points.rotation.y+=0.0005;
  points.rotation.x+=0.0002;
  renderer.render(scene,camera);
 }

 animate();

 window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
 });
} else {
 console.warn("Three.js n'est pas défini. L'animation d'arrière-plan est désactivée.");
}

// Obfuscation des emails au clic et affichage dynamique
document.querySelectorAll('.email-click-link').forEach(link => {
 link.addEventListener('click', (e) => {
  e.preventDefault();
  const u = link.getAttribute('data-u');
  const d = link.getAttribute('data-d');
  if (u && d) {
   const email = `${u}@${d}`;
   
   // Affiche l'email complet dans le lien si une zone d'affichage existe
   const displaySpan = link.querySelector('.email-display');
   if (displaySpan) {
    displaySpan.textContent = email;
   }
   
   // Ouvre le client mail après un court délai pour laisser l'affichage se mettre à jour
   setTimeout(() => {
    window.location.href = `mailto:${email}`;
   }, 150);
  }
 });
});

// Gestion sécurisée et dynamique du formulaire de contact
const contactSubmit = document.getElementById('contact-submit');
if (contactSubmit) {
 contactSubmit.addEventListener('click', (e) => {
  e.preventDefault();

  // 1. Détection de bot par Honeypot
  const honeypot = document.getElementById('contact-honeypot');
  if (honeypot && honeypot.value !== '') {
   console.warn("Soumission bloquée (Honeypot rempli).");
   alert('Votre message a été envoyé avec succès !');
   return;
  }

  // 2. Détection de bot par temporisation (soumission en moins de 3 secondes après chargement)
  const timeElapsed = (Date.now() - pageLoadTime) / 1000;
  if (timeElapsed < 3.0) {
   console.warn(`Soumission bloquée (Trop rapide: ${timeElapsed}s).`);
   alert('Votre message a été envoyé avec succès !');
   return;
  }

  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  
  if (nameInput && emailInput && messageInput) {
   const name = nameInput.value.trim();
   const email = emailInput.value.trim();
   const message = messageInput.value.trim();
   
   if (!name || !email || !message) {
    alert('Veuillez remplir tous les champs avant d\'envoyer le message.');
    return;
   }
   
   const u = 'guirejosue';
   const d = 'gmail.com';
   const recipient = `${u}@${d}`;
   
   const subject = encodeURIComponent(`Contact depuis le Portfolio - ${name}`);
   const body = encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\nMessage :\n${message}`);
   
   window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  }
 });
}