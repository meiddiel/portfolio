// ─────────────────────────────────────────────────────────────
//  Tout le contenu du portfolio est ici.
//  Pour mettre le site à jour, il suffit de modifier ce fichier.
// ─────────────────────────────────────────────────────────────

import stgh from "./assets/projets/stgh.webp";
import stghMobile from "./assets/projets/stgh-m.webp";
import bons from "./assets/projets/bons-m.webp";
import galaxyLinks from "./assets/projets/galaxy-links-m.webp";
import qrStudio from "./assets/projets/qr-shapes.webp";
import badges from "./assets/projets/badge.webp";

export const profil = {
  nom: "Toky Mickael Rarivoarisoa",
  pseudo: "Meiddiel",
  ville: "Antananarivo, Madagascar",
  titre: "Je crée des sites web et le contenu qui fait vivre les marques sur les réseaux.",
  intro:
    "Développeur web et responsable communication, je travaille avec des entreprises malgaches sur tout ce qui les rend visibles en ligne : le site, les outils internes, et les publications de chaque semaine sur Facebook, Instagram, TikTok et LinkedIn.",
  email: "tokymickaelrivo@gmail.com",
  telephone: "+261 34 61 982 03",
  whatsapp: "261346198203", // numéro international sans le +
  // Ajoutez vos liens : ils s'affichent automatiquement quand ils sont remplis.
  liens: {
    linkedin: "",
    facebook: "",
    github: "https://github.com/meiddiel",
  },
};

export const services = [
  {
    titre: "Sites et applications web",
    texte:
      "Sites vitrines, applications installables sur téléphone (PWA) et outils internes reliés à Google Sheets. Rapides, faciles à mettre à jour, pensés d'abord pour le mobile.",
  },
  {
    titre: "Contenu pour les réseaux sociaux",
    texte:
      "Je crée et publie le contenu de trois entreprises sur Facebook, Instagram, TikTok et LinkedIn : visuels, vidéos courtes, textes et suivi des résultats.",
  },
  {
    titre: "Supports imprimés et QR codes",
    texte:
      "Brochures, badges, cartes et QR codes personnalisés qui relient vos supports papier à vos pages en ligne.",
  },
];

// categorie : "web" | "contenu" | "print"  (un projet peut en avoir plusieurs)
export const projets = [
  {
    id: "stgh-site",
    titre: "Site web de STGH",
    client: "STGH, travaux hydrauliques et eau potable",
    categories: ["web"],
    resume:
      "Le site de l'entreprise : services, produits, réalisations et actualités, avec un espace d'administration pour publier les nouvelles sans toucher au code.",
    role: "Conception, design et développement",
    techno: ["Next.js", "React", "Tailwind CSS", "Sanity"],
    image: stgh,
    imageMobile: stghMobile,
    format: "ordinateur",
    lien: "https://stgh-madagascar.com",
  },
  {
    id: "galaxy-bons",
    titre: "Bons de commande en ligne",
    client: "Galaxy Sports Center",
    categories: ["web"],
    resume:
      "Une application installable pour créer, faire valider et imprimer les bons de commande. Elle marche sans connexion et enregistre tout dans Google Sheets.",
    role: "Analyse du besoin, développement, mise en place",
    techno: ["PWA", "JavaScript", "Google Apps Script"],
    image: bons,
    format: "telephone",
    lien: "https://meiddiel.github.io/bons-commande-galaxy/",
  },
  {
    id: "galaxy-qr",
    titre: "Un QR code pour tous les réseaux",
    client: "Galaxy Sports Center (ex-Urban Futsal)",
    categories: ["web", "contenu", "print"],
    resume:
      "Un seul QR code sur les affiches et au complexe. Il ouvre une page où le visiteur choisit Facebook, Instagram ou TikTok, ou appelle pour réserver un terrain.",
    role: "Design, développement, QR code imprimé",
    techno: ["HTML", "CSS"],
    image: galaxyLinks,
    format: "telephone",
    lien: "",
  },
  {
    id: "qr-studio",
    titre: "QR Studio",
    client: "Projet personnel",
    categories: ["web", "print"],
    resume:
      "Un générateur de QR codes stylisés : 22 formes, dégradés, logo au centre, export PNG, JPG ou SVG. Chaque combinaison est testée pour rester lisible. Le QR code en haut de cette page vient de cet outil.",
    role: "Conception et développement",
    techno: ["JavaScript", "SVG"],
    image: qrStudio,
    format: "ordinateur",
    lien: "",
  },
  {
    id: "badges",
    titre: "Badges de membres",
    client: "Association",
    categories: ["web", "print"],
    resume:
      "Import de la liste des membres depuis Excel, badges avec QR code et planches A4 prêtes pour l'imprimeur. Chaque mois, seuls les nouveaux membres sont imprimés.",
    role: "Conception et développement",
    techno: ["PWA", "JavaScript", "PDF"],
    image: badges,
    format: "ordinateur",
    lien: "",
  },
];

// Les entreprises dont vous gérez les réseaux.
// Remplissez "chiffres" et "exemples" : ce sont eux qui convainquent un client.
//   chiffres : [{ valeur: "+4 200", label: "abonnés Facebook en 6 mois" }]
//   exemples : images importées comme en haut du fichier, ex. [visuel1, visuel2]
export const reseaux = [
  {
    entreprise: "STGH",
    secteur: "Eau potable et travaux hydrauliques",
    plateformes: ["Facebook", "LinkedIn"],
    texte:
      "Je présente les chantiers, les solutions de traitement de l'eau et les actualités de l'entreprise à un public de professionnels et d'institutions.",
    chiffres: [],
    exemples: [],
  },
  {
    entreprise: "Galaxy Sports Center",
    secteur: "Complexe de football et de padel",
    plateformes: ["Facebook", "Instagram", "TikTok"],
    texte:
      "Je fais vivre la communauté du complexe : matchs, tournois, offres du moment et vidéos courtes pour donner envie de venir jouer.",
    chiffres: [],
    exemples: [],
  },
  // {
  //   entreprise: "Nom de la 3e entreprise",
  //   secteur: "Son secteur",
  //   plateformes: ["Facebook", "Instagram"],
  //   texte: "Ce que vous faites pour elle.",
  //   chiffres: [],
  //   exemples: [],
  // },
];

export const parcours = [
  {
    titre: "Formation de développeur full-stack",
    texte: "HTML, CSS, JavaScript, Node.js, bases de données et React, avec de nombreux projets pratiques.",
  },
  {
    titre: "Premier site professionnel : STGH",
    texte: "Conception et développement du site, puis des supports de communication de l'entreprise.",
  },
  {
    titre: "Responsable communication chez STGH",
    texte: "Gestion des réseaux sociaux et création de contenu, aujourd'hui pour trois entreprises.",
  },
  {
    titre: "Outils sur mesure",
    texte: "Applications internes pour Galaxy Sports Center et d'autres structures : bons de commande, badges, QR codes.",
  },
];

export const outils = [
  "React", "Next.js", "JavaScript", "TypeScript", "Tailwind CSS", "Node.js",
  "Google Apps Script", "Figma", "Canva", "Photoshop", "Illustrator", "CapCut",
  "Meta Business Suite",
];
