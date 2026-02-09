const API_URL = 'http://localhost:8000/api';

export const syncFirebaseToPostgres = async (): Promise<any> => {
  try {
    const response = await fetch(`${API_URL}/sync/firebase-to-postgres`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Afficher le texte brut de la réponse
    const text = await response.text();
    console.log('📄 Réponse brute:', text);

    // Essayer de parser en JSON
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error('❌ La réponse n\'est pas du JSON:', text.substring(0, 500));
      throw new Error('Le serveur a renvoyé du HTML au lieu de JSON. Vérifiez les logs Laravel.');
    }
    
    if (!response.ok) {
      throw new Error(data.message || 'Erreur de synchronisation');
    }

    return data;
  } catch (error: any) {
    console.error('Erreur sync:', error);
    throw error;
  }
};