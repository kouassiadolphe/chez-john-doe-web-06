// L'affichage du panier et de la commande.
import { formaterPrix } from "../metier/carte.js";

// Les éléments de la page (voir index.html). (Fournis.)
export const listeLignes = document.querySelector("#lignes-panier");
export const zoneTotal = document.querySelector("#total-panier");
export const compteur = document.querySelector("#compteur-panier");
export const formulaire = document.querySelector("#form-commande");
export const boutonCommander = document.querySelector("#bouton-commander");
export const zoneMessage = document.querySelector("#message-commande");
export const champClient = document.querySelector("#client");

// ---------------------------------------------------------------------------
// US-12 : afficherPanier(lignes, total, nombreArticles)
//   - Vide listeLignes, puis ajoute un <li> par ligne, sur ce modèle :
//
//       <li class="ligne">
//         <span class="ligne__nom">Garba</span>
//         <button class="bouton-secondaire" data-action="moins" data-id="P01">−</button>
//         <span class="ligne__quantite">2</span>
//         <button class="bouton-secondaire" data-action="plus" data-id="P01">+</button>
//         <button class="bouton-secondaire" data-action="supprimer" data-id="P01">✕</button>
//       </li>
//
//   - Écrit le total dans zoneTotal (formaterPrix) et nombreArticles dans compteur.
//
export function afficherPanier(lignes, total, nombreArticles) {
  listeLignes.replaceChildren();

  lignes.forEach(({ id, nom, quantite }) => {
    const ligne = document.createElement("li");
    ligne.className = "ligne";

    const nomPlat = document.createElement("span");
    nomPlat.className = "ligne__nom";
    nomPlat.textContent = nom;
    ligne.appendChild(nomPlat);

    const boutonMoins = document.createElement("button");
    boutonMoins.className = "bouton-secondaire";
    boutonMoins.dataset.action = "moins";
    boutonMoins.dataset.id = id;
    boutonMoins.textContent = "−";
    ligne.appendChild(boutonMoins);

    const quantitePlat = document.createElement("span");
    quantitePlat.className = "ligne__quantite";
    quantitePlat.textContent = String(quantite);
    ligne.appendChild(quantitePlat);

    const boutonPlus = document.createElement("button");
    boutonPlus.className = "bouton-secondaire";
    boutonPlus.dataset.action = "plus";
    boutonPlus.dataset.id = id;
    boutonPlus.textContent = "+";
    ligne.appendChild(boutonPlus);

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.className = "bouton-secondaire";
    boutonSupprimer.dataset.action = "supprimer";
    boutonSupprimer.dataset.id = id;
    boutonSupprimer.textContent = "✕";
    ligne.appendChild(boutonSupprimer);

    listeLignes.appendChild(ligne);
  });

  zoneTotal.textContent = formaterPrix(total);
  compteur.textContent = String(nombreArticles);
}

// ---------------------------------------------------------------------------
// US-14 et US-15 : afficherMessage(texte, type, details = [])
//   - type vaut "succes" ou "erreur" : ajoutez la classe "message--succes" ou "message--erreur" ;
//   - si details n'est pas vide, affichez-les dans une liste <ul> (US-15).
//
export function afficherMessage(texte, type, details = []) {
  zoneMessage.replaceChildren();
  zoneMessage.classList.remove("message--succes", "message--erreur");
  zoneMessage.classList.add(
    type === "succes" ? "message--succes" : "message--erreur",
  );
  zoneMessage.append(document.createTextNode(texte));

  if (details.length > 0) {
    const listeDetails = document.createElement("ul");
    details.forEach((detail) => {
      const element = document.createElement("li");
      element.textContent = detail;
      listeDetails.appendChild(element);
    });
    zoneMessage.appendChild(listeDetails);
  }
}
