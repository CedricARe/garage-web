import { useEffect, useState } from 'react';
import { getClients, getPaiementsValides } from '../../services/firestore.service';
import { syncFirebaseToPostgres } from '../../services/sync.service';

const Dashboard = () => {
  const [nbClients, setNbClients] = useState(0);
  const [totalMontant, setTotalMontant] = useState(0);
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
      // Rafraîchir les stats après sync
      await fetchStats();
    } catch (error: any) {
      setSyncMessage('❌ ' + (error.message || 'Erreur de synchronisation'));
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Dashboard</h1>
      
      <button 
        onClick={handleSync} 
        disabled={isSyncing}
        style={{
          padding: '10px 20px',
          backgroundColor: isSyncing ? '#ccc' : '#e63946',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: isSyncing ? 'not-allowed' : 'pointer',
          marginBottom: '20px',
          fontWeight: 'bold',
          fontSize: '16px'
        }}
      >
        {isSyncing ? 'Synchronisation en cours...' : '🔄 Synchroniser Firebase → PostgreSQL'}
      </button>

      {syncMessage && (
        <div style={{
          padding: '10px',
          marginBottom: '20px',
          backgroundColor: syncMessage.startsWith('✅') ? '#d4edda' : '#f8d7da',
          color: syncMessage.startsWith('✅') ? '#155724' : '#721c24',
          borderRadius: '5px'
        }}>
          {syncMessage}
        </div>
      )}

      <p>Nombre de clients : {nbClients}</p>
      <p>Total montant des réparations : {totalMontant} Ar</p>
    </div>
  );
};

export default Dashboard;