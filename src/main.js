// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// --- TES IMPORTS (US-03, US-04, US-05) ---
import { obtenirJSON } from "./api/client.js";
import {
    filtrerParCategorie,
    listerCategories,
    trierPlats,
} from "./metier/carte.js";
import * as uiCarte from "./ui/carte.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
// let stocks = new Map(); // (US-08, plus tard)
let categorieSelectionnee = "toutes";
let critereTri = "";

function afficherCarte() {
    const platsFiltres = filtrerParCategorie(plats, categorieSelectionnee);
    uiCarte.afficherPlats(trierPlats(platsFiltres, critereTri));
}

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
    // US-05 : afficher « Chargement… »
    uiCarte.afficherChargement();

    try {
        // On récupère les plats (US-03)
        plats = await obtenirJSON("/api/plats");
        uiCarte.remplirCategories(listerCategories(plats));

        // US-05 : on efface le message de chargement
        uiCarte.effacerEtat();

        // US-04 : on affiche les plats
        afficherCarte();
    } catch (erreur) {
        console.error(erreur);
        // US-05 : afficher l'erreur avec un bouton « Réessayer » qui rappelle chargerCarte
        uiCarte.afficherErreur("Impossible de charger la carte.", chargerCarte);
    } finally {
        // (Optionnel : le prof demande un finally, on peut y mettre un console.log)
        // console.log("Fin du chargement de la carte.");
    }
}

uiCarte.selectCategorie.addEventListener("change", (evenement) => {
    categorieSelectionnee = evenement.currentTarget.value;
    afficherCarte();
});

uiCarte.selectTri.addEventListener("change", (evenement) => {
    critereTri = evenement.currentTarget.value;
    afficherCarte();
});

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
chargerCarte();