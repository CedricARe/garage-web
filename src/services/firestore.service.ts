import { db } from '../config/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { Client, Reparation, Voiture, Intervention } from '../types';

// --- Clients ---
export const getClients = async (): Promise<Client[]> => {
  const querySnapshot = await getDocs(collection(db, 'clients'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
};

export const getClient = async (firebaseUid: string): Promise<Client | null> => {
  const docRef = doc(db, 'clients', firebaseUid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Client) : null;
};

export const saveClient = async (firebaseUid: string, clientData: Partial<Client>) => {
  const docRef = doc(db, 'clients', firebaseUid);
  await setDoc(docRef, clientData, { merge: true });
};

// --- Réparations ---
export const getReparationsClient = async (clientId: string): Promise<Reparation[]> => {
  const q = query(
    collection(db, 'reparations'),
    where('id_client', '==', clientId),
    orderBy('date_creation', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reparation));
};

// --- Montant total des réparations ---
export const getMontantTotalReparations = async (): Promise<number> => {
  const querySnapshot = await getDocs(collection(db, 'reparations'));
  let total = 0;

  querySnapshot.forEach(doc => {
    const data = doc.data();
    // somme du champ 'montant_total' s'il existe
    total += data.montant_total ?? 0;
  });

  return total;
};


// --- Voitures ---
export const getVoituresClient = async (clientId: string): Promise<Voiture[]> => {
  const q = query(collection(db, 'voitures'), where('id_client', '==', clientId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voiture));
};

export const getVoitureById = async (
  voitureId: string
): Promise<Voiture | null> => {
  const docRef = doc(db, 'voitures', voitureId);
  const docSnap = await getDoc(docRef);

  return docSnap.exists()
    ? ({ id: docSnap.id, ...docSnap.data() } as Voiture)
    : null;
};
// --- Interventions ---
export const getInterventions = async (): Promise<Intervention[]> => {
  const querySnapshot = await getDocs(collection(db, 'interventions'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Intervention));
};

// --- Paiements validés ---
export const getPaiementsValides = async (): Promise<any[]> => {
  const q = query(
    collection(db, 'paiements'),
    where('status', '==', 'validee')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// --- Statut d'une réparation ---
export const getReparationStatus = async (reparationId: string): Promise<string | null> => {
  const q = query(
    collection(db, 'reparation_status'),
    where('id_reparation', '==', reparationId)
  );
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return doc.data().status || null;
  }
  
  return null;
};

// --- Réparations payées uniquement ---
export const getReparationsPayees = async (): Promise<any[]> => {
  // 1. Récupérer tous les statuts "payee"
  const q = query(
    collection(db, 'reparation_status'),
    where('status', '==', 'payee')
  );
  const querySnapshot = await getDocs(q);
  
  // 2. Extraire les IDs des réparations payées
  const reparationIds = querySnapshot.docs.map(doc => doc.data().id_reparation);
  
  // 3. Récupérer les réparations correspondantes
  const reparationsPayees = [];
  for (const repId of reparationIds) {
    const docRef = doc(db, 'reparations', repId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      reparationsPayees.push({ id: docSnap.id, ...docSnap.data() });
    }
  }
  
  
  return reparationsPayees;
};

// --- Paiements par réparation ---
export const getPaiementsByReparation = async (reparationId: string): Promise<any[]> => {
  const q = query(
    collection(db, 'paiements'),
    where('id_reparation', '==', reparationId)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
