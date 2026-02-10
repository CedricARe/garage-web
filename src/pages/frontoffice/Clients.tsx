import { useEffect, useState } from 'react';
import { getClients, getVoituresClient } from '../../services/firestore.service';

// Icônes SVG modernes
const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0z" />
    <path d="M5 17H3v-6l2-5h14l2 5v6h-2m-4 0H9" />
  </svg>
);

const EmailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const FilterIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

import ClientHistory from './ClientHistory';

const Clients = () => {
  const [clients, setClients] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredClients, setFilteredClients] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState<any>(null);

  useEffect(() => {
    const fetchClients = async () => {
      const clientsData = await getClients();

      const clientsWithCars = await Promise.all(
        clientsData.map(async (client: any) => {
          const voitures = await getVoituresClient(client.id);
          return { ...client, voitures };
        })
      );

      setClients(clientsWithCars);
      setFilteredClients(clientsWithCars);
    };

    fetchClients();
  }, []);

  useEffect(() => {
    const filtered = clients.filter(client =>
      client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.voitures.some((voiture: any) =>
        voiture.modele.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  if (selectedClient) {
    return <ClientHistory client={selectedClient} onBack={() => setSelectedClient(null)} />;
  }

  return (
    <div className="clients-container">
      <div className="page-header">
        <h1 className="page-title">Gestion des Clients</h1>
        <p className="page-subtitle">
          Consultez et gérez votre base de clients et leurs véhicules
        </p>
      </div>

      {/* Filtres et recherche */}
      <div className="card animate-slide-in">
        <div className="card-header">
          <h2 className="card-title">
            <UsersIcon />
            Liste des Clients
          </h2>
          <div className="header-actions">
            <span className="badge badge-info">{filteredClients.length} clients</span>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Rechercher un client, email ou véhicule..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="filter-actions">
            <button className="btn btn-secondary btn-sm">
              <FilterIcon />
              <span>Filtrer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tableau des clients */}
      <div className="table-container animate-slide-in" style={{ animationDelay: '0.1s' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Contact</th>
              <th>Véhicules</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client, index) => (
              <tr
                key={client.id}
                className="animate-fade-in hover:bg-slate-800 cursor-pointer transition-colors"
                style={{ animationDelay: `${0.2 + index * 0.05}s` }}
                onClick={() => setSelectedClient(client)}
              >
                <td>
                  <div className="client-info">
                    <div className="client-avatar">
                      <UsersIcon />
                    </div>
                    <div className="client-details">
                      <div className="client-name">{client.nom}</div>
                      <div className="client-id">ID: {client.id.substring(0, 8)}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="contact-info">
                    <div className="contact-item">
                      <EmailIcon />
                      <span>{client.email}</span>
                    </div>
                    {client.telephone && (
                      <div className="contact-item">
                        <PhoneIcon />
                        <span>{client.telephone}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <div className="vehicles-info">
                    {client.voitures.length > 0 ? (
                      <div className="vehicles-list">
                        {client.voitures.map((voiture: any, idx: number) => (
                          <div key={idx} className="vehicle-item">
                            <CarIcon />
                            <span>{voiture.modele}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="no-vehicles">Aucun véhicule</span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`badge ${client.voitures.length > 0 ? 'badge-success' : 'badge-secondary'}`}>
                    {client.voitures.length > 0 ? 'Actif' : 'Inactif'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredClients.length === 0 && (
          <div className="empty-state">
            <UsersIcon />
            <h3>Aucun client trouvé</h3>
            <p>Essayez de modifier votre recherche ou ajoutez un nouveau client.</p>
            <button className="btn btn-primary">
              <UsersIcon />
              <span>Ajouter un client</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;