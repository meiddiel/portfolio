import { useEffect, useRef, useState } from "react";
import { profil, services, projets, reseaux, parcours, outils } from "./data";

const FILTRES = [
  { id: "tout", label: "Tout" },
  { id: "web", label: "Web" },
  { id: "contenu", label: "Réseaux sociaux" },
  { id: "print", label: "Print et QR codes" },
];

const STYLES_QR = [
  { body: "liquid", eyeFrame: "squircle", eyeBall: "squircle" },
  { body: "dots", eyeFrame: "circle", eyeBall: "circle" },
  { body: "classy", eyeFrame: "leaf", eyeBall: "leaf" },
  { body: "diamond", eyeFrame: "octagon", eyeBall: "octagon" },
  { body: "rounded", eyeFrame: "rounded", eyeBall: "clover" },
  { body: "h-bars", eyeFrame: "bubble", eyeBall: "h-pills" },
];

const lienWhatsApp = `https://wa.me/${profil.whatsapp}?text=${encodeURIComponent(
  "Bonjour Toky, j'ai vu votre portfolio et j'aimerais parler d'un projet."
)}`;

function QrWhatsApp() {
  const ref = useRef(null);
  const [style, setStyle] = useState(0);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    let essais = 0;
    const dessiner = () => {
      if (!window.QRShapes) {
        if (essais++ < 40) setTimeout(dessiner, 100);
        return;
      }
      const s = STYLES_QR[style];
      ref.current.innerHTML = window.QRShapes.render(lienWhatsApp, {
        ...s,
        color: "#16233F",
        background: null,
        margin: 0,
      });
      setPret(true);
    };
    dessiner();
  }, [style]);

  return (
    <figure className="qr">
      <a href={lienWhatsApp} className="qr-code" ref={ref} aria-label="Écrire sur WhatsApp" />
      <figcaption>
        <p>Scannez pour m'écrire sur WhatsApp.</p>
        <p className="qr-note">
          Ce QR code est dessiné en direct par QR Studio, un outil que j'ai codé.
        </p>
        {pret && (
          <button className="qr-bouton" onClick={() => setStyle((style + 1) % STYLES_QR.length)}>
            Changer de style
          </button>
        )}
      </figcaption>
    </figure>
  );
}

function Capture({ projet }) {
  if (projet.format === "telephone") {
    return (
      <div className="capture capture-tel">
        <img src={projet.image} alt={`Capture d'écran : ${projet.titre}`} />
      </div>
    );
  }
  return (
    <div className="capture capture-pc">
      <div className="capture-barre" aria-hidden="true"><span /><span /><span /></div>
      <img src={projet.image} alt={`Capture d'écran : ${projet.titre}`} />
    </div>
  );
}

function Projet({ projet }) {
  return (
    <article className="projet">
      <Capture projet={projet} />
      <div className="projet-texte">
        <p className="projet-client">{projet.client}</p>
        <h3>{projet.titre}</h3>
        <p>{projet.resume}</p>
        <dl>
          <dt>Mon rôle</dt>
          <dd>{projet.role}</dd>
          <dt>Outils</dt>
          <dd>{projet.techno.join(", ")}</dd>
        </dl>
        {projet.lien && (
          <a className="lien" href={projet.lien} target="_blank" rel="noreferrer">
            Voir le projet en ligne
          </a>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [filtre, setFiltre] = useState("tout");
  const visibles = projets.filter((p) => filtre === "tout" || p.categories.includes(filtre));
  const liensSociaux = Object.entries(profil.liens).filter(([, url]) => url);

  return (
    <>
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <header className="entete">
        <a href="#haut" className="logo">{profil.pseudo}</a>
        <nav aria-label="Navigation principale">
          <a href="#realisations">Réalisations</a>
          <a href="#reseaux">Réseaux sociaux</a>
          <a href="#parcours">Parcours</a>
          <a href={lienWhatsApp} className="bouton bouton-petit">Me contacter</a>
        </nav>
      </header>

      <main id="contenu">
        <section className="hero" id="haut">
          <div className="hero-texte">
            <p className="hero-qui">{profil.nom}, {profil.ville}</p>
            <h1>{profil.titre}</h1>
            <p className="hero-intro">{profil.intro}</p>
            <div className="actions">
              <a href="#realisations" className="bouton">Voir mes réalisations</a>
              <a href={`mailto:${profil.email}`} className="bouton bouton-ligne">M'envoyer un e-mail</a>
            </div>
          </div>
          <QrWhatsApp />
        </section>

        <section className="services" aria-labelledby="titre-services">
          <h2 id="titre-services" className="visuellement-cache">Ce que je fais</h2>
          {services.map((s) => (
            <div key={s.titre} className="service">
              <h3>{s.titre}</h3>
              <p>{s.texte}</p>
            </div>
          ))}
        </section>

        <section className="section" id="realisations" aria-labelledby="titre-real">
          <div className="section-tete">
            <h2 id="titre-real">Réalisations</h2>
            <div className="filtres" role="group" aria-label="Filtrer les réalisations">
              {FILTRES.map((f) => (
                <button
                  key={f.id}
                  aria-pressed={filtre === f.id}
                  onClick={() => setFiltre(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="projets">
            {visibles.map((p) => <Projet key={p.id} projet={p} />)}
          </div>
        </section>

        <section className="section reseaux" id="reseaux" aria-labelledby="titre-reseaux">
          <div className="section-tete">
            <h2 id="titre-reseaux">Réseaux sociaux</h2>
            <p className="section-intro">
              Chaque semaine, je crée et publie le contenu de trois entreprises. Pour chacune, le ton
              et le public sont différents.
            </p>
          </div>
          <div className="marques">
            {reseaux.map((r) => (
              <article key={r.entreprise} className="marque">
                <h3>{r.entreprise}</h3>
                <p className="marque-secteur">{r.secteur}</p>
                <ul className="plateformes" aria-label="Plateformes gérées">
                  {r.plateformes.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p>{r.texte}</p>
                {r.chiffres.length > 0 && (
                  <dl className="chiffres">
                    {r.chiffres.map((c) => (
                      <div key={c.label}>
                        <dt>{c.label}</dt>
                        <dd>{c.valeur}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {r.exemples.length > 0 && (
                  <div className="exemples">
                    {r.exemples.map((src, i) => (
                      <img key={i} src={src} alt={`Publication ${i + 1} pour ${r.entreprise}`} />
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="section parcours" id="parcours" aria-labelledby="titre-parcours">
          <div className="section-tete">
            <h2 id="titre-parcours">Parcours</h2>
            <p className="section-intro">
              J'ai appris le code avant la communication. Aujourd'hui, je fais les deux : je sais ce
              qu'une entreprise veut dire, et je sais construire l'outil pour le dire.
            </p>
          </div>
          <ol className="etapes">
            {parcours.map((e) => (
              <li key={e.titre}>
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
              </li>
            ))}
          </ol>
          <div className="outils">
            <h3>Outils que j'utilise</h3>
            <ul>{outils.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="titre-contact">
          <h2 id="titre-contact">Un site, une page à animer, un outil à créer ?</h2>
          <p>Décrivez-moi votre projet. Je vous réponds rapidement avec une première idée et un devis.</p>
          <div className="actions">
            <a href={lienWhatsApp} className="bouton bouton-jaune">Écrire sur WhatsApp</a>
            <a href={`mailto:${profil.email}`} className="bouton bouton-ligne-clair">{profil.email}</a>
          </div>
          <p className="contact-tel">
            Ou appelez le <a href={`tel:${profil.telephone.replace(/\s/g, "")}`}>{profil.telephone}</a>
          </p>
        </section>
      </main>

      <footer className="pied">
        <p>{profil.nom} ({profil.pseudo}), {profil.ville}</p>
        {liensSociaux.length > 0 && (
          <ul>
            {liensSociaux.map(([nom, url]) => (
              <li key={nom}>
                <a href={url} target="_blank" rel="noreferrer">
                  {nom === "linkedin" ? "LinkedIn" : nom === "github" ? "GitHub" : "Facebook"}
                </a>
              </li>
            ))}
          </ul>
        )}
      </footer>
    </>
  );
}
