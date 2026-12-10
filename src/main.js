// Le point d'entrée de l'application : il relie les données (api, metier) et l'affichage (ui).
// Chaque membre du groupe complète la partie de sa user story.
// Conseil : faites un « git pull » avant de modifier ce fichier, pour limiter les conflits.

import "./style.css";

// --- TES IMPORTS (US-03, US-04, US-05) ---
import {
    ErreurHttp,
    envoyerJSON,
    obtenirJSON,
    urlApi,
} from "./api/client.js";
import {
    filtrerParCategorie,
    listerCategories,
    trierPlats,
} from "./metier/carte.js";
import { creerPanier } from "./metier/panier.js";
import { chargerPanier, sauvegarderPanier } from "./metier/stockage.js";
import * as uiCarte from "./ui/carte.js";
import * as uiPanier from "./ui/panier.js";

// ---------------------------------------------------------------------------
// L'état de l'application
// ---------------------------------------------------------------------------
let plats = []; // la carte complète, telle que reçue du serveur
const stocks = new Map();
let categorieSelectionnee = "toutes";
let critereTri = "";
let resultatsRecherche = null;
let controleurRecherche;
const panier = creerPanier(chargerPanier());

function afficherPanier() {
    uiPanier.afficherPanier(
        panier.lignes(),
        panier.total(),
        panier.nombreArticles(),
    );
}

function mettreAJourPanier() {
    sauvegarderPanier(panier.lignes());
    afficherPanier();
}

function afficherCarte() {
    const platsAffiches = resultatsRecherche ?? plats;
    const platsFiltres = filtrerParCategorie(platsAffiches, categorieSelectionnee);
    uiCarte.afficherPlats(trierPlats(platsFiltres, critereTri), stocks);
}

async function rechercherPlat(texte) {
    controleurRecherche?.abort();

    const terme = texte.trim();
    if (terme.length < 2) {
        controleurRecherche = undefined;
        resultatsRecherche = null;
        uiCarte.effacerEtat();
        afficherCarte();
        return;
    }

    const controleur = new AbortController();
    controleurRecherche = controleur;
    uiCarte.afficherRecherche();
    try {
        const { resultats } = await obtenirJSON(
            `${urlApi("/recherche")}?q=${encodeURIComponent(terme)}`,
            { signal: controleur.signal },
        );
        const idsTrouves = new Set(resultats.map(({ id }) => id));
        resultatsRecherche = plats.filter(({ id }) => idsTrouves.has(id));
        uiCarte.effacerEtat();
        afficherCarte();
    } catch (erreur) {
        if (erreur.name === "AbortError") {
            return;
        }

        console.error(erreur);
        uiCarte.afficherErreur("Impossible d'effectuer la recherche.", () =>
            rechercherPlat(terme),
        );
    } finally {
        if (controleurRecherche === controleur) {
            controleurRecherche = undefined;
        }
    }
}

async function chargerStocks(platsACharger) {
    const resultats = await Promise.allSettled(
        platsACharger.map(async ({ id }) => {
            const stock = await obtenirJSON(
                urlApi(`/stock/${encodeURIComponent(id)}`),
            );
            return [id, stock.quantite];
        }),
    );

    resultats.forEach((resultat, index) => {
        if (resultat.status === "fulfilled") {
            const [id, quantite] = resultat.value;
            stocks.set(id, quantite);
        } else {
            console.error(
                `Impossible de charger le stock du plat ${platsACharger[index].id}.`,
                resultat.reason,
            );
        }
    });

    afficherCarte();
}

// ---------------------------------------------------------------------------
// US-04 et US-05 : charger la carte
// ---------------------------------------------------------------------------
async function chargerCarte() {
    // US-05 : afficher « Chargement… »
    uiCarte.afficherChargement();

    try {
        // On récupère les plats (US-03)
        plats = await obtenirJSON(urlApi("/plats"));
        uiCarte.remplirCategories(listerCategories(plats));

        // US-05 : on efface le message de chargement
        uiCarte.effacerEtat();

        // US-04 : on affiche les plats
        afficherCarte();
        void chargerStocks(plats);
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

uiCarte.champRecherche.addEventListener("input", (evenement) => {
    void rechercherPlat(evenement.currentTarget.value);
});

uiCarte.liste.addEventListener("click", (evenement) => {
    const bouton = evenement.target.closest("button[data-id]");
    if (!bouton || !uiCarte.liste.contains(bouton)) {
        return;
    }

    const plat = plats.find(({ id }) => id === bouton.dataset.id);
    if (!plat) {
        return;
    }

    panier.ajouter(plat);
    console.log(panier.lignes());
    mettreAJourPanier();
});

uiPanier.listeLignes.addEventListener("click", (evenement) => {
    const bouton = evenement.target.closest("button[data-action]");
    if (!bouton || !uiPanier.listeLignes.contains(bouton)) {
        return;
    }

    const { action, id } = bouton.dataset;
    if (action === "plus") {
        panier.changerQuantite(id, 1);
    } else if (action === "moins") {
        panier.changerQuantite(id, -1);
    } else if (action === "supprimer") {
        panier.retirer(id);
    }

    mettreAJourPanier();
});

uiPanier.formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault();
    uiPanier.boutonCommander.disabled = true;
    uiPanier.zoneMessage.replaceChildren();
    uiPanier.zoneMessage.classList.remove(
        "message--succes",
        "message--erreur",
    );

    try {
        const commande = await envoyerJSON(urlApi("/commandes"), {
            client: uiPanier.champClient.value,
            lignes: panier
                .lignes()
                .map(({ id, quantite }) => ({ platId: id, quantite })),
        });
        uiPanier.afficherMessage(
            `Commande n° ${commande.id} enregistrée`,
            "succes",
        );
        panier.vider();
        mettreAJourPanier();
    } catch (erreur) {
        console.error(erreur);
        if (erreur instanceof ErreurHttp && erreur.statut === 400) {
            uiPanier.afficherMessage(
                "La commande est invalide.",
                "erreur",
                erreur.details,
            );
        } else {
            uiPanier.afficherMessage(
                "Le restaurant ne répond pas, réessayez plus tard.",
                "erreur",
            );
        }
    } finally {
        uiPanier.boutonCommander.disabled = false;
    }
});

afficherPanier();

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------
chargerCarte();