import { useEffect, useState } from 'react';
import { getClients, getInterventions, getPaiementsValides } from '../../services/firestore.service';
import { syncFirebaseToPostgres } from '../../services/sync.service';

// Icônes SVG modernes
const SyncIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
  </svg>
);

const RevenueIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <line x1="12" y1="1" x2="12" y2="23"/>
    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
  </svg>
);

const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const ToolsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);

const WrenchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const ErrorIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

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
    <div className="dashboard-grid">
      {/* Section synchronisation */}
      <div className="card animate-slide-in">
        <div className="card-header">
          <div className="sync-description">
            <p>Synchroniser les données vers postgres</p>
          </div>
          <button 
            className="btn btn-secondary btn-xs"
            onClick={handleSync} 
            disabled={isSyncing}
            style={{padding: '6px 12px', fontSize: '11px', minHeight: '28px', whiteSpace: 'nowrap'}}
          >
            {isSyncing ? (
              <>
                <div className="spinner"></div>
                <span>Sync...</span>
              </>
            ) : (
              <>
                <SyncIcon />
                <span>Synchroniser</span>
              </>
            )}
          </button>
        </div>
        
        {syncMessage && (
          <div className={`alert ${syncMessage.startsWith('✅') ? 'alert-success' : 'alert-danger'} animate-fade-in`}>
            {syncMessage.startsWith('✅') ? <CheckIcon /> : <ErrorIcon />}
            <span>{syncMessage.replace(/[✅❌]/g, '').trim()}</span>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="stats-section">
        <div className="grid grid-cols-3">
          <div className="card stat-card revenue-card animate-slide-in" style={{animationDelay: '0.1s'}}>
            <div className="stat-icon">
              <RevenueIcon />
            </div>
            <div className="stat-content">
              <div className="stat-label">Chiffre d'affaires</div>
              <div className="stat-value">{totalMontant.toLocaleString()} Ar</div>
              <div className="stat-trend positive">
                <span>+12%</span>
              </div>
            </div>
          </div>

          <div className="card stat-card clients-card animate-slide-in" style={{animationDelay: '0.2s'}}>
            <div className="stat-icon">
              <UsersIcon />
            </div>
            <div className="stat-content">
              <div className="stat-label">Clients</div>
              <div className="stat-value">{nombreClients}</div>
              <div className="stat-trend positive">
                <span>+5%</span>
              </div>
            </div>
          </div>

          <div className="card stat-card services-card animate-slide-in" style={{animationDelay: '0.3s'}}>
            <div className="stat-icon">
              <ToolsIcon />
            </div>
            <div className="stat-content">
              <div className="stat-label">Services</div>
              <div className="stat-value">{interventions.length}</div>
              <div className="stat-trend neutral">
                <span>Stable</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des interventions */}
      <div className="interventions-section">
        <div className="card animate-slide-in" style={{animationDelay: '0.4s'}}>
          <div className="card-header">
            <h2 className="card-title">
              <WrenchIcon />
              Services disponibles
            </h2>
            <span className="badge badge-info">{interventions.length} services</span>
          </div>
          
          <div className="interventions-grid">
            {interventions.map((intervention, index) => (
              <div key={intervention.id} className="intervention-card animate-fade-in" style={{animationDelay: `${0.5 + index * 0.1}s`}}>
                <div className="card-stripe"></div>
                <div className="card-content">
                  <h3 className="intervention-title">{intervention.nom}</h3>
                  <div className="intervention-meta">
                    <div className="meta-item">
                      <span className="meta-label">Prix</span>
                      <span className="meta-value">{intervention.prix} Ar</span>
                    </div>
                    <div className="meta-divider"></div>
                    <div className="meta-item">
                      <span className="meta-label">Durée</span>
                      <span className="meta-value">{intervention.duree_secondes} sec</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interventions;