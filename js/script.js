const $ = (s) => document.querySelector(s);
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Guirlande : ampoules placees le long du trace du sapin */
const trace = $("#m-arbre .trace");
const longueur = trace.getTotalLength();
const couleurs = ["#ff4d61", "#7fe3b0", "#8fc7ff", "#ffffff"];
for (let i = 0; i < 34; i++) {
  const p = trace.getPointAtLength((longueur * (i + 0.5)) / 34);
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", p.x);
  c.setAttribute("cy", p.y);
  c.setAttribute("r", 5);
  c.setAttribute("fill", couleurs[i % couleurs.length]);
  c.style.animationDelay = `${(i % 7) * -0.3}s`;
  $("#guirlande").append(c);
}

/* Musique */
const musique = $("#musique");
const son = $("#son");
const etatSon = () => {
  son.textContent = musique.paused ? "Activer la musique" : "Couper la musique";
  son.setAttribute("aria-pressed", String(!musique.paused));
  son.setAttribute("aria-label", son.textContent);
};
musique.addEventListener("play", etatSon);
musique.addEventListener("pause", etatSon);
son.addEventListener("click", () => (musique.paused ? musique.play().catch(etatSon) : musique.pause()));

/* Ouverture du cadeau */
const ouverture = $("#ouverture");
const fond = [$("#page"), $("footer")];
ouverture.hidden = false;
document.body.classList.add("ferme");
fond.forEach((e) => (e.inert = true));
$("#cadeau").addEventListener("click", () => {
  ouverture.classList.add("parti");
  document.body.classList.remove("ferme");
  fond.forEach((e) => (e.inert = false));
  $("#sapin").classList.add("joue");
  musique.play().catch(etatSon);
}, { once: true });

/* Compte a rebours jusqu'au 25 decembre, heure du visiteur */
function compter() {
  const maintenant = new Date();
  if (maintenant.getMonth() === 11 && maintenant.getDate() >= 25) {
    $("#attente-titre").textContent = "C’est Noël ! Belle fête à vous.";
    $("#compteur").hidden = true;
    return;
  }
  const reste = Math.floor((new Date(maintenant.getFullYear(), 11, 25) - maintenant) / 1000);
  const valeurs = { h: Math.floor(reste / 3600), m: Math.floor(reste / 60) % 60, s: reste % 60 };
  for (const [u, v] of Object.entries(valeurs)) $(`[data-u="${u}"]`).textContent = String(v).padStart(2, "0");
}
compter();
setInterval(compter, 1000);

/* Messages de la famille */
const boules = document.querySelectorAll(".boules button");
boules.forEach((b) => {
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    boules.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("#message").textContent = b.dataset.m;
  });
});

/* Envoi des voeux */
function texte() {
  const pour = $("#pour").value.trim();
  const de = $("#de").value.trim();
  const lien = location.protocol.startsWith("http") ? `\n${location.href.split("#")[0]}` : "";
  return `🎄 Joyeux Noël ${pour} ! Paix, joie et santé à toi et aux tiens.${de ? `\n— ${de}` : ""}${lien}`;
}
$("#formulaire").addEventListener("submit", (e) => {
  e.preventDefault();
  window.open(`https://wa.me/?text=${encodeURIComponent(texte())}`, "_blank", "noopener");
});
$("#copier").addEventListener("click", async () => {
  if (!$("#formulaire").reportValidity()) return;
  try {
    await navigator.clipboard.writeText(texte());
    $("#etat").textContent = "Message copié. Collez-le où vous voulez.";
  } catch {
    $("#etat").textContent = texte();
  }
});

/* Neige */
const toile = $("#neige");
const ctx = toile.getContext("2d");
let l, h, flocons;
function tailler() {
  const r = Math.min(devicePixelRatio || 1, 2);
  l = innerWidth; h = innerHeight;
  toile.width = l * r; toile.height = h * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  flocons = Array.from({ length: Math.min(160, Math.round(l / 9)) }, () => ({
    x: Math.random() * l, y: Math.random() * h, r: Math.random() * 2.4 + 0.6, p: Math.random() * 6.3,
  }));
  dessiner(0);
}
function dessiner(t) {
  ctx.clearRect(0, 0, l, h);
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (const f of flocons) {
    if (t) {
      f.y = f.y > h ? -5 : f.y + f.r * 0.35;
      f.x += Math.sin(t / 1400 + f.p) * 0.3;
    }
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, 6.3);
    ctx.fill();
  }
}
addEventListener("resize", tailler);
tailler();
if (!calme) requestAnimationFrame(function boucle(t) { dessiner(t); requestAnimationFrame(boucle); });
