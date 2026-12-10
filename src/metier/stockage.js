// La sauvegarde du panier dans le navigateur (localStorage).

const CLE = "chez-john-doe:panier";

// ---------------------------------------------------------------------------
// US-13 : sauvegarderPanier(lignes)
//   Enregistre le tableau des lignes : localStorage.setItem(CLE, JSON.stringify(lignes)).
export function sauvegarderPanier(lignes) {
  localStorage.setItem(CLE, JSON.stringify(lignes));
}

// US-13 : chargerPanier()
//   Relit les lignes enregistrées et les renvoie.
//   S'il n'y a rien, ou si le contenu est illisible (JSON.parse lève une erreur),
//   renvoie un tableau vide : utilisez try / catch et ??.
export function chargerPanier() {
  try {
    const contenu = localStorage.getItem(CLE);
    if (!contenu) {
      return [];
    }

    const lignes = JSON.parse(contenu);
    return Array.isArray(lignes) ? lignes : [];
  } catch {
    return [];
  }
}
