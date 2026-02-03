import { useEffect, useState } from 'react';
import { getClients, getInterventions, getMontantTotalReparations } from '../../services/firestore.service';
import '../../Interventions.css';

const Interventions = () => {
  const [interventions, setInterventions] = useState<any[]>([]);
  const [totalMontant, setTotalMontant] = useState(0);
  const [nombreClients, setNombreClients] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dataInterventions = await getInterventions();
        setInterventions(dataInterventions);

        const clients = await getClients();
        setNombreClients(clients.length);

        const total = await getMontantTotalReparations();
        setTotalMontant(total);

      } catch (err) {
        console.error('Erreur récupération données :', err);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="interventions-container">
      <div className="header-section">
        <h1 className="page-title">Tableau de bord</h1>
        <p className="page-subtitle">Gestion des interventions</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card card-red">
          <div className="stat-header">
            <span className="stat-icon">💰</span>
            <span className="stat-label">Chiffre d'affaires</span>
          </div>
          <div className="stat-value">{totalMontant.toLocaleString()} €</div>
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
                  <span className="detail-value">{i.prix} €</span>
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