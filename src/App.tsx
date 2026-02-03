import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from './config/firebase';
import Interventions from './pages/backoffice/Interventions';
import Login from './pages/backoffice/Login';
import ClientsFront from './pages/frontoffice/Clients';
import ReparationsFront from './pages/frontoffice/Reparations';

function App() {
  const [user, setUser] = useState<any>(null);
  const [frontOffice, setFrontOffice] = useState(false); // nouvel état pour FrontOffice

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // Bouton pour basculer entre BackOffice et FrontOffice
  if (frontOffice) {
    return (
      <div className="App">
        <button onClick={() => setFrontOffice(false)}>← Retour BackOffice</button>
        <ClientsFront />
        <ReparationsFront />
      </div>
    );
  }

  return (
    <div className="App">
      <button onClick={() => setFrontOffice(true)}>Accéder au FrontOffice</button>

      {user ? (
        <Interventions />
      ) : (
        <Login onLoginSuccess={() => setUser(auth.currentUser)} />
      )}
    </div>
  );
}

export default App;
