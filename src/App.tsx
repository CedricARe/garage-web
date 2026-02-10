import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from './config/firebase';
import Interventions from './pages/backoffice/Interventions';
import Login from './pages/backoffice/Login';
import ClientsFront from './pages/frontoffice/Clients';
import ReparationsFront from './pages/frontoffice/Reparations';
import './styles/global.css';

// Icônes SVG modernes
const GarageIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path d="M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"/>
    <path d="M5 17H3v-6l2-5h14l2 5v6h-2m-4 0H9"/>
  </svg>
);

const DashboardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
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

const ArrowLeftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <line x1="19" y1="12" x2="5" y2="12"/>
    <polyline points="12 19 5 12 12 5"/>
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <circle cx="12" cy="12" r="3"/>
    <path d="M12 1v6m0 6v6m4.22-13.22l4.24 4.24M1.54 9.54l4.24 4.24M12 23v-6m0-6V5m-4.22 13.22l-4.24-4.24M22.46 14.46l-4.24-4.24"/>
  </svg>
);

function App() {
  const [user, setUser] = useState<any>(null);
  const [frontOffice, setFrontOffice] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setUser(null);
      setFrontOffice(false);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  // Navbar principale
  const Navbar = () => (
    <nav className="app-navbar">
      <div className="navbar-brand">
        <GarageIcon />
        <span>Garage Naka</span>
      </div>
      
      <div className="navbar-actions">
        {user && (
          <>
            {!frontOffice ? (
              <button 
                className="btn btn-secondary"
                onClick={() => setFrontOffice(true)}
              >
                <UsersIcon />
                <span>Front Office</span>
              </button>
            ) : (
              <button 
                className="btn btn-secondary"
                onClick={() => setFrontOffice(false)}
              >
                <DashboardIcon />
                <span>Back Office</span>
              </button>
            )}
            
            <button 
              className="btn btn-danger btn-sm"
              onClick={handleLogout}
              title="Déconnexion"
            >
              <ArrowLeftIcon />
              <span>Déconnexion</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );

  // Page de login
  if (!user) {
    return (
      <div className="app-container">
        <Login onLoginSuccess={() => setUser(auth.currentUser)} />
      </div>
    );
  }

  // Interface principale
  return (
    <div className="app-container">
      <Navbar />
      
      <main className="main-content">
        {frontOffice ? (
          <div className="frontoffice-wrapper animate-fade-in">
            <div className="page-header">
              <h1 className="page-title">Espace Client</h1>
              <p className="page-subtitle">
                Consultez les réparations et gérez les clients
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <div className="card animate-slide-in">
                <div className="card-header">
                  <h2 className="card-title">
                    <UsersIcon />
                    Liste des Clients
                  </h2>
                </div>
                <ClientsFront />
              </div>
              
              <div className="card animate-slide-in" style={{animationDelay: '0.1s'}}>
                <div className="card-header">
                  <h2 className="card-title">
                    <DashboardIcon />
                    Réparations en Cours
                  </h2>
                </div>
                <ReparationsFront />
              </div>
            </div>
          </div>
        ) : (
          <div className="backoffice-wrapper animate-fade-in">
            <div className="page-header">
              <h1 className="page-title">Tableau de Bord</h1>
              <p className="page-subtitle">
                Gérez votre garage et suivez vos interventions
              </p>
            </div>
            
            <Interventions />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
