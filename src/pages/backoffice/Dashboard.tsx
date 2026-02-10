// import { useEffect, useState } from 'react';
// import { getClients, getPaiementsValides } from '../../services/firestore.service';
// import { syncFirebaseToPostgres } from '../../services/sync.service';

// const Dashboard = () => {
//   const [nbClients, setNbClients] = useState(0);
//   const [totalMontant, setTotalMontant] = useState(0);
//   const [isSyncing, setIsSyncing] = useState(false);
//   const [syncMessage, setSyncMessage] = useState<string | null>(null);

//   useEffect(() => {
//     fetchStats();
//   }, []);

//   const fetchStats = async () => {
//     const clients = await getClients();
//     setNbClients(clients.length);

//     const paiementsValides = await getPaiementsValides();
//     const total = paiementsValides.reduce((sum, p) => sum + (p.montant || 0), 0);
//     setTotalMontant(total);
//   };

//   const handleSync = async () => {
//     setIsSyncing(true);
//     setSyncMessage(null);

//     try {
//       const result = await syncFirebaseToPostgres();
//       setSyncMessage('✅ ' + result.message);
//       // Rafraîchir les stats après sync
//       await fetchStats();
//     } catch (error: any) {
//       setSyncMessage('❌ ' + (error.message || 'Erreur de synchronisation'));
//     } finally {
//       setIsSyncing(false);
//     }
//   };

//   return (
//     <div style={{ padding: '20px' }}>
//       <h1>Dashboard</h1>
      
//       <button 
//         onClick={handleSync} 
//         disabled={isSyncing}
//         style={{
//           padding: '10px 20px',
//           backgroundColor: isSyncing ? '#ccc' : '#e63946',
//           color: 'white',
//           border: 'none',
//           borderRadius: '5px',
//           cursor: isSyncing ? 'not-allowed' : 'pointer',
//           marginBottom: '20px',
//           fontWeight: 'bold',
//           fontSize: '16px'
//         }}
//       >
//         {isSyncing ? 'Synchronisation en cours...' : '🔄 Synchroniser Firebase → PostgreSQL'}
//       </button>

//       {syncMessage && (
//         <div style={{
//           padding: '10px',
//           marginBottom: '20px',
//           backgroundColor: syncMessage.startsWith('✅') ? '#d4edda' : '#f8d7da',
//           color: syncMessage.startsWith('✅') ? '#155724' : '#721c24',
//           borderRadius: '5px'
//         }}>
//           {syncMessage}
//         </div>
//       )}

//       <p>Nombre de clients : {nbClients}</p>
//       <p>Total montant des réparations : {totalMontant} Ar</p>
//     </div>
//   );
// };

// export default Dashboard;



// src/pages/backoffice/Dashboard.tsx
import { useEffect, useState } from 'react';
import { getClients, getPaiementsValides } from '../../services/firestore.service';
import { syncFirebaseToPostgres } from '../../services/sync.service';
import './ty.css';
import '../frontoffice/frontoffice.css';

const Dashboard = () => {
  const [nbClients, setNbClients] = useState(0);
  const [totalMontant, setTotalMontant] = useState(0);
  const [nbServices, setNbServices] = useState(10); // Exemple
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const clients = await getClients();
    setNbClients(clients.length);

    const paiementsValides = await getPaiementsValides();
    const total = paiementsValides.reduce((sum, p) => sum + (p.montant || 0), 0);
    setTotalMontant(total);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);

    try {
      const result = await syncFirebaseToPostgres();
      setSyncMessage('✅ ' + result.message);
      await fetchStats();
    } catch (error: any) {
      setSyncMessage('❌ ' + (error.message || 'Erreur de synchronisation'));
    } finally {
      setIsSyncing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' Ar';
  };

  // Services disponibles
  const services = [
    { nom: 'Amortisseurs', prix: 150000, duree: 60 },
    { nom: 'Batterie', prix: 80000, duree: 45 },
    { nom: 'Embrayage', prix: 45000, duree: 45 },
    { nom: 'Filtre', prix: 10000, duree: 15 },
  ];

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="dashboard-header-section">
        <div className="header-text">
          <h1>Tableau de bord</h1>
          <p className="subtitle">Gestion des interventions</p>
        </div>
        
        <button 
          onClick={handleSync} 
          disabled={isSyncing}
          className={`sync-btn ${isSyncing ? 'syncing' : ''}`}
        >
          {isSyncing ? 'Synchronisation en cours...' : 'Synchroniser Firebase → PostgreSQL'}
        </button>
      </div>

      {/* Message de synchronisation */}
      {syncMessage && (
        <div className={`alert-message ${syncMessage.startsWith('✅') ? 'success' : 'error'}`}>
          {syncMessage}
        </div>
      )}

      {/* Statistiques principales */}
      <div className="stats-cards">
        <div className="stat-card revenue">
          <div className="stat-header">
            <span className="stat-icon">💰</span>
            <span className="stat-label">CHIFFRE D'AFFAIRES</span>
          </div>
          <div className="stat-value">{formatCurrency(totalMontant)}</div>
        </div>

        <div className="stat-card clients">
          <div className="stat-header">
            <span className="stat-icon">👥</span>
            <span className="stat-label">CLIENTS</span>
          </div>
          <div className="stat-value">{nbClients}</div>
        </div>

        <div className="stat-card services">
          <div className="stat-header">
            <span className="stat-icon">🔧</span>
            <span className="stat-label">SERVICES</span>
          </div>
          <div className="stat-value">{nbServices}</div>
        </div>
      </div>

      {/* Liste des interventions */}
      <div className="interventions-section">
        <h2>Liste des interventions</h2>
        
        <div className="interventions-grid">
          {services.map((service, index) => (
            <div key={index} className="intervention-card">
              <h3>{service.nom}</h3>
              <div className="intervention-details">
                <div className="detail-item">
                  <span className="detail-label">PRIX</span>
                  <span className="detail-value">{formatCurrency(service.prix)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">DURÉE</span>
                  <span className="detail-value">{service.duree} sec</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
