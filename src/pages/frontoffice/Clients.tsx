import { useEffect, useState } from 'react';
import { getClients, getVoituresClient } from '../../services/firestore.service';
import './frontoffice.css';

const Clients = () => {
  const [clients, setClients] = useState<any[]>([]);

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
    };

    fetchClients();
  }, []);

  return (
    <div className="frontoffice-container">
      <div className="frontoffice-header">
        <h1 className="frontoffice-title">Clients</h1>
        <p className="frontoffice-subtitle">
          Liste des clients et de leurs véhicules
        </p>
      </div>

      <table className="frontoffice-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Voitures</th>
          </tr>
        </thead>
        <tbody>
          {clients.map(client => (
            <tr key={client.id}>
              <td>{client.nom}</td>
              <td>{client.email}</td>
              <td>
                {client.voitures.length > 0
                  ? client.voitures.map((v: any) => v.modele).join(', ')
                  : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Clients;