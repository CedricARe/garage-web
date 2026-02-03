// src/types.ts

export interface Client {
    id: string;
    nom: string;
    email: string;
    firebase_uid?: string;
  }
  
  export interface Voiture {
    id: string;
    modele: string;
    immatriculation: string;
    id_client: string;
  }

  export interface Reparation {
    id: string;
    id_client: string;
    id_voiture: string;
    interventions: Intervention[];  // tableau
    montant_total: number;
    status?: string;  // optionnel si tu n’as pas encore le statut
    date_creation: any;
    date_fin?: any;
  }

  
  export interface Intervention {
    id: string;
    nom: string;
    prix: number;
    duree_secondes: number; // en secondes
  }
  