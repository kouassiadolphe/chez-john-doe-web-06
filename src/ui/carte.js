// L'affichage de la carte : ce fichier construit le HTML des plats.
import { formaterPrix } from "../metier/carte.js";

// Les éléments de la page (voir index.html). (Fournis.)
export const liste = document.querySelector("#liste-plats");
export const zoneEtat = document.querySelector("#etat-carte");
export const champRecherche = document.querySelector("#recherche");
export const selectCategorie = document.querySelector("#filtre-categorie");
export const selectTri = document.querySelector("#tri");

// ---------------------------------------------------------------------------
// US-04 : afficherPlats(plats, stocks = new Map())
//   Vide la liste, puis ajoute un <li> par plat, sur ce modèle :
//
//     <li class="plat">
//       <h3 class="plat__nom">Garba</h3>
//       <span class="plat__categorie">plat</span>
//       <span class="plat__prix">1 000 FCFA</span>
//       <span class="plat__stock">…</span>                          (US-08)
//       <button data-id="P01">Ajouter</button>                     (US-11)
//     </li>
//
//   - Lisez chaque plat par destructuration : const { id, nom, categorie, prix } = plat;
//   - Utilisez formaterPrix (metier/carte.js).
//   - Si plats est vide : affichez « Aucun plat trouvé » (US-09).
//
//   US-08 : stocks est une Map id → quantite (ou undefined si le stock n'a pas pu être chargé).
//     quantite === 0     → texte « Épuisé », classe "plat--epuise" sur le <li>, bouton disabled
//     quantite inconnue  → texte « Stock inconnu »   (pensez à ??)
//     sinon              → texte « 12 disponibles »
//
// export function afficherPlats(plats, stocks = new Map()) { … }
// ---------------------------------------------------------------------------
export function afficherPlats(plats, stocks = new Map()) {
    // On vide la liste avant d'afficher
    liste.innerHTML = "";

    // Si le tableau est vide (ex: recherche sans résultat à l'US-09)
    if (plats.length === 0) {
        liste.innerHTML = "<li>Aucun plat trouvé</li>";
        return;
    }

    // On boucle sur chaque plat
    plats.forEach((plat) => {
        // Destructuration demandée par le prof
        const { id, nom, categorie, prix } = plat;

        // Création de l'élément <li>
        const li = document.createElement("li");
        li.classList.add("plat");

        // Gestion du stock (US-08)
        const quantite = stocks.get(id);
        const estEpuise = quantite === 0;

        let texteStock;
        if (estEpuise) {
            texteStock = "Épuisé";
            li.classList.add("plat--epuise");
        } else if (quantite === undefined) {
            texteStock = "Stock inconnu";
        } else {
            texteStock = `${quantite} disponibles`;
        }

        // On injecte le HTML demandé par le prof
        li.innerHTML = `
      <h3 class="plat__nom">${nom}</h3>
      <span class="plat__categorie">${categorie}</span>
      <span class="plat__prix">${formaterPrix(prix)}</span>
      <span class="plat__stock">${texteStock}</span>
      <button data-id="${id}" ${estEpuise ? "disabled" : ""}>Ajouter</button>
    `;

        // On ajoute l'élément à la liste
        liste.appendChild(li);
    });
}

// ---------------------------------------------------------------------------
// US-05 : afficherChargement() / afficherErreur(message, reessayer) / effacerEtat()
//   - afficherChargement : écrit « Chargement… » dans zoneEtat.
//   - afficherErreur : écrit le message dans zoneEtat (ajoutez la classe "etat--erreur")
//     et un bouton « Réessayer » qui appelle la fonction reessayer au clic.
//   - effacerEtat : vide zoneEtat et retire la classe "etat--erreur".
//
// export function afficherChargement() { … }
// export function afficherErreur(message, reessayer) { … }
// export function effacerEtat() { … }
// ---------------------------------------------------------------------------
export function afficherChargement() {
    zoneEtat.textContent = "Chargement…";
    zoneEtat.classList.remove("etat--erreur");
}

export function afficherErreur(message, reessayer) {
    zoneEtat.textContent = message;
    zoneEtat.classList.add("etat--erreur");

    // Création du bouton "Réessayer"
    const bouton = document.createElement("button");
    bouton.textContent = "Réessayer";

    // Au clic, on exécute la fonction passée en paramètre
    bouton.addEventListener("click", reessayer);

    // On ajoute le bouton dans la zone d'état
    zoneEtat.appendChild(bouton);
}

export function effacerEtat() {
    zoneEtat.textContent = "";
    zoneEtat.classList.remove("etat--erreur");
}

export function afficherRecherche() {
    zoneEtat.classList.remove("etat--erreur");
    zoneEtat.textContent = "Recherche…";
}

// ---------------------------------------------------------------------------
// US-06 : remplirCategories(categories)
//   Ajoute une <option value="…"> par catégorie dans selectCategorie
//   (l'option « Toutes les catégories » est déjà dans le HTML).
export function remplirCategories(categories) {
  while (selectCategorie.options.length > 1) {
    selectCategorie.remove(1);
  }

  categories.forEach((categorie) => {
    const option = document.createElement("option");
    option.value = categorie;
    option.textContent = categorie;
    selectCategorie.appendChild(option);
  });
}
