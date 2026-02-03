import React, { useEffect, useState } from 'react';
import {
  getClients,
  getReparationsClient,
  getVoitureById
} from '../../services/firestore.service';
import './frontoffice.css';

const Reparations = () => {
  const [reparations, setReparations] = useState<any[]>([]);

  useEffect(() => {
    const fetchReparations = async () => {
      const clients = await getClients();
      let all: any[] = [];

      for (const client of clients) {
        const reps = await getReparationsClient(client.id);

        for (const r of reps) {
          const voiture = await getVoitureById(r.id_voiture);
          all.push({
            ...r,
            clientNom: client.nom,
            voitureNom: voiture
              ? `${voiture.modele} (${voiture.immatriculation})`
              : '—'
          });
        }
      }

      setReparations(all);
    };

    fetchReparations();
  }, []);

return (
  <div className="frontoffice-container">
    <div className="frontoffice-header">
      <h1 className="frontoffice-title">Réparations en cours</h1>
      <p className="frontoffice-subtitle">
        Suivi des interventions clients
      </p>
    </div>

    <div className="interventions-grid">
      {reparations.map(r => (
        <div key={r.id} className="intervention-card">
          <div className="card-stripe"></div>

          <div className="card-content">
            <h3 className="intervention-title">
              {r.voitureNom}
            </h3>

            <div className="reparation-meta">
              <span className="reparation-client">
                👤 {r.clientNom}
              </span>
              <span className="badge badge-warning">
                En cours
              </span>
            </div>

            <div className="intervention-details">
              <div className="detail-item">
                <span className="detail-label">Interventions</span>
                <span className="detail-value">
                  {r.interventions?.length || 0}
                </span>
              </div>

              <div className="detail-divider"></div>

              <div className="detail-item">
                <span className="detail-label">Total</span>
                <span className="detail-value">
                  {r.montant_total} €
                </span>
              </div>
            </div>

            <div className="reparation-services">
              {r.interventions?.map((i: any) => (
                <span key={i.nom} className="service-chip">
                  {i.nom} • {i.prix} €
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
};

export default Reparations;
