import { useEffect, useState } from 'react';
import {
  getClients,
  getReparationStatus,
  getReparationsClient,
  getVoitureById
} from '../../services/firestore.service';

// Icônes SVG modernes
const WrenchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

const CarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0z" />
    <path d="M5 17H3v-6l2-5h14l2 5v6h-2m-4 0H9" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const XCircleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const DollarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
  </svg>
);

const FilterIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

interface ReparationsAvecStatut {
  id: string;
  clientNom: string;
  voitureNom: string;
  interventions?: any[];
  montant_total?: number;
  status: string | null;
}

const Reparations = () => {
  const [reparations, setReparations] = useState<ReparationsAvecStatut[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredReparations, setFilteredReparations] = useState<ReparationsAvecStatut[]>([]);

  useEffect(() => {
    const fetchReparations = async () => {
      const clients = await getClients();
      let all: ReparationsAvecStatut[] = [];

      for (const client of clients) {
        const reps = await getReparationsClient(client.id);

        for (const r of reps) {
          const voiture = await getVoitureById(r.id_voiture);
          const status = await getReparationStatus(r.id); // <-- Récupère le vrai statut

          all.push({
            ...r,
            clientNom: client.nom,
            voitureNom: voiture
              ? `${voiture.modele} (${voiture.immatriculation})`
              : '—',
            status: status || 'en_cours' // valeur par défaut si aucun statut
          });
        }
      }

      setReparations(all);
      setFilteredReparations(all);
    };

    fetchReparations();
  }, []);

  useEffect(() => {
    let filtered = reparations;

    if (searchTerm) {
      filtered = filtered.filter(r =>
        r.clientNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.voitureNom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Toujours filtrer par 'en_cours' pour le suivi client
    filtered = filtered.filter(r => r.status === 'en_cours');

    setFilteredReparations(filtered);
  }, [filterStatus, searchTerm, reparations]);

  const getBadge = (status: string | null) => {
    switch (status) {
      case 'terminee':
        return (
          <span className="badge badge-success">
            <CheckCircleIcon />
            Terminée
          </span>
        );
      case 'annulee':
        return (
          <span className="badge badge-danger">
            <XCircleIcon />
            Annulée
          </span>
        );
      case 'en_attente':
        return (
          <span className="badge badge-secondary">
            <ClockIcon />
            En attente
          </span>
        );
      case 'payee':
        return (
          <span className="badge badge-primary">
            <DollarIcon />
            Payée
          </span>
        );
      default:
        return (
          <span className="badge badge-warning">
            <WrenchIcon />
            En cours
          </span>
        );
    }
  };

  return (
    <div className="reparations-container">
      <div className="page-header">
        <h1 className="page-title">Suivi des Réparations</h1>
        <p className="page-subtitle">
          Gérez et suivez l'état des interventions en cours
        </p>
      </div>

      {/* Filtres et statistiques */}
      <div className="card animate-slide-in">
        <div className="card-header">
          <h2 className="card-title">
            <WrenchIcon />
            Liste des Réparations en cours
          </h2>
          <div className="header-actions">
            <span className="badge badge-info">{filteredReparations.length} réparations</span>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <UserIcon />
            <input
              type="text"
              placeholder="Rechercher client ou véhicule..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="filter-actions">
            {/* Statut filtré automatiquement sur 'En cours' */}
            <div className="badge badge-warning">
              <WrenchIcon />
              <span>Uniquement en cours</span>
            </div>

            <button className="btn btn-secondary btn-sm">
              <FilterIcon />
              <span>Filtrer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid des réparations */}
      <div className="interventions-grid">
        {filteredReparations.map((reparation, index) => (
          <div key={reparation.id} className="intervention-card animate-fade-in" style={{ animationDelay: `${0.2 + index * 0.1}s` }}>
            <div className="card-stripe"></div>

            <div className="card-content">
              <div className="intervention-header">
                <h3 className="intervention-title">
                  <CarIcon />
                  {reparation.voitureNom}
                </h3>
                {getBadge(reparation.status)}
              </div>

              <div className="reparation-meta">
                <div className="client-info">
                  <UserIcon />
                  <span>{reparation.clientNom}</span>
                </div>
              </div>

              <div className="intervention-details">
                <div className="detail-item">
                  <span className="detail-label">Interventions</span>
                  <span className="detail-value">{reparation.interventions?.length || 0}</span>
                </div>

                <div className="detail-divider"></div>

                <div className="detail-item">
                  <span className="detail-label">Total</span>
                  <span className="detail-value">{reparation.montant_total || 0} Ar</span>
                </div>
              </div>

              {reparation.interventions && reparation.interventions.length > 0 && (
                <div className="reparation-services">
                  <div className="services-label">Services:</div>
                  <div className="services-list">
                    {reparation.interventions.map((intervention: any) => (
                      <div key={intervention.id} className="service-chip">
                        <WrenchIcon />
                        <span>{intervention.nom}</span>
                        <span className="service-price">{intervention.prix} Ar</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredReparations.length === 0 && (
        <div className="empty-state">
          <WrenchIcon />
          <h3>Aucune réparation trouvée</h3>
          <p>Essayez de modifier vos filtres ou ajoutez une nouvelle réparation.</p>
          <button className="btn btn-primary">
            <WrenchIcon />
            <span>Nouvelle réparation</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default Reparations;
