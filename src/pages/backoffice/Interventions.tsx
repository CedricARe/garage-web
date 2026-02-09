import { useEffect, useState } from 'react';
import '../../Interventions.css';
import { getClients, getInterventions, getPaiementsValides } from '../../services/firestore.service';
import { syncFirebaseToPostgres } from '../../services/sync.service';

const Interventions = () => {
  const [interventions, setInterventions] = useState<any[]>([]);
  const [totalMontant, setTotalMontant] = useState(0);
  const [nombreClients, setNombreClients] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const dataInterventions = await getInterventions();
      setInterventions(dataInterventions);

      const clients = await getClients();
      setNombreClients(clients.length);

      // Chiffre d'affaires basé sur les paiements validés
      const paiementsValides = await getPaiementsValides();
      const total = paiementsValides.reduce((sum, p) => sum + (p.montant || 0), 0);
      setTotalMontant(total);

    } catch (err) {
      console.error('Erreur récupération données :', err);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);

    try {
      const result = await syncFirebaseToPostgres();
      setSyncMessage('✅ ' + result.message);
      // Rafraîchir les données après sync
      await fetchData();
    } catch (error: any) {
      setSyncMessage('❌ ' + (error.message || 'Erreur de synchronisation'));
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="interventions-container">
      <div className="header-section">
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">Gestion des interventions</p>
      </div>

      {/* Bouton de synchronisation */}
      <div style={{ marginBottom: '30px', textAlign: 'center' }}>
        <button 
          onClick={handleSync} 
          disabled={isSyncing}
          style={{
            padding: '12px 30px',
            backgroundColor: isSyncing ? '#ccc' : '#e63946',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isSyncing ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            fontSize: '16px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            if (!isSyncing) {
              e.currentTarget.style.backgroundColor = '#d62839';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSyncing) {
              e.currentTarget.style.backgroundColor = '#e63946';
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          {isSyncing ? ' Synchronisation en cours...' : ' Synchroniser Firebase → PostgreSQL'}
        </button>

        {syncMessage && (
          <div style={{
            padding: '12px 20px',
            marginTop: '15px',
            backgroundColor: syncMessage.startsWith('✅') ? '#d4edda' : '#f8d7da',
            color: syncMessage.startsWith('✅') ? '#155724' : '#721c24',
            borderRadius: '8px',
            maxWidth: '500px',
            margin: '15px auto 0',
            fontWeight: '500'
          }}>
            {syncMessage}
          </div>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card card-red">
          <div className="stat-header">
            <span className="stat-icon">💰</span>
            <span className="stat-label">Chiffre d'affaires</span>
          </div>
          <div className="stat-value">{totalMontant.toLocaleString()} Ar</div>
        </div>

        <div className="stat-card card-dark">
          <div className="stat-header">
            <span className="stat-icon">👥</span>
            <span className="stat-label">Clients</span>
          </div>
          <div className="stat-value">{nombreClients}</div>
        </div>

        <div className="stat-card card-dark">
          <div className="stat-header">
            <span className="stat-icon">🔧</span>
            <span className="stat-label">Services</span>
          </div>
          <div className="stat-value">{interventions.length}</div>
        </div>
      </div>

      <div className="section-title">
        <h2>Liste des interventions</h2>
        <div className="title-underline"></div>
      </div>

      <div className="interventions-grid">
        {interventions.map(i => (
          <div key={i.id} className="intervention-card">
            <div className="card-stripe"></div>
            <div className="card-content">
              <h3 className="intervention-title">{i.nom}</h3>
              <div className="intervention-details">
                <div className="detail-item">
                  <span className="detail-label">Prix</span>
                  <span className="detail-value">{i.prix} Ar</span>
                </div>
                <div className="detail-divider"></div>
                <div className="detail-item">
                  <span className="detail-label">Durée</span>
                  <span className="detail-value">{i.duree_secondes} sec</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Interventions;