# Portfolio de Toky Mickael (Meiddiel)

Développeur web et créateur de contenu pour les réseaux sociaux, à Antananarivo.

Site d'une seule page en React + Vite : réalisations filtrables, réseaux sociaux gérés, parcours et contact. Le QR code de l'accueil est dessiné en direct par [QR Studio](https://github.com/meiddiel/qr-shapes) et ouvre une conversation WhatsApp.

## Modifier le contenu

Tout le texte est dans **`src/data.js`** : profil, services, projets, entreprises gérées sur les réseaux, parcours et outils.

- **Ajouter un projet** : placez une capture dans `src/assets/projets/`, importez-la en haut de `data.js`, puis ajoutez une entrée dans `projets`. `format` vaut `"ordinateur"` ou `"telephone"`.
- **Réseaux sociaux** : remplissez `chiffres` (abonnés, portée…) et `exemples` (images de publications). Ils ne s'affichent que s'ils sont remplis.
- **Liens LinkedIn / Facebook** : remplissez `profil.liens`. Un lien vide n'est pas affiché.

## Lancer en local

```bash
npm install
npm run dev
```

## Mettre en ligne

À chaque push sur `main`, le workflow `.github/workflows/pages.yml` publie le site sur GitHub Pages (https://meiddiel.github.io/portfolio/).
La première fois : **Settings > Pages > Source : GitHub Actions**.
