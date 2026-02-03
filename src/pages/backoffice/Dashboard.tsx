import { useEffect, useState } from 'react';
import { getClients, getReparationsClient } from '../../services/firestore.service';



const Dashboard = () => {
  const [nbClients, setNbClients] = useState(0);
  const [totalMontant, setTotalMontant] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      const clients = await getClients(); // récupère tous les clients
      setNbClients(clients.length);

      let total = 0;
        for (const client of clients) {
          const reparations = await getReparationsClient(client.id);
          total += reparations.reduce((sum, r) => sum + (r.montant_total || 0), 0);
        }
        setTotalMontant(total);

    };

    fetchStats();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Nombre de clients : {nbClients}</p>
      <p>Total montant des réparations : {totalMontant} €</p>
    </div>
  );
};

export default Dashboard;
