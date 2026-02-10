import { useEffect, useState } from 'react';
import {
    getPaiementsByReparation,
    getReparationsClient,
    getReparationStatus,
    getVoitureById
} from '../../services/firestore.service';

interface PaymentHistoryProps {
    client: any;
    onBack: () => void;
}

const ClientHistory = ({ client, onBack }: PaymentHistoryProps) => {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalReparations: 0,
        totalPaye: 0,
        resteAPayer: 0
    });

    useEffect(() => {
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const reparations = await getReparationsClient(client.id);

                let totalPayeGlobal = 0;
                let totalMontantGlobal = 0;
                let totalResteGlobal = 0; // Calculer le reste global correctement

                const detailedReparations = await Promise.all(
                    reparations.map(async (rep) => {
                        const voiture = await getVoitureById(rep.id_voiture);
                        const status = await getReparationStatus(rep.id);
                        const paiements = await getPaiementsByReparation(rep.id);

                        const montantPaiements = paiements.reduce((sum: number, p: any) => sum + (p.montant || 0), 0);
                        const montantTotal = rep.montant_total || 0;
                        const reste = Math.max(0, montantTotal - montantPaiements);

                        totalPayeGlobal += montantPaiements;
                        totalMontantGlobal += montantTotal;
                        totalResteGlobal += reste;

                        // Date formatting
                        let datePaiement = null;
                        if (paiements.length > 0) {
                            // Get the latest payment date using date_paiement or fallback to date_creation/date
                            const lastPayment = paiements.sort((a: any, b: any) => {
                                const timeA = a.date_paiement?.seconds || a.date_creation?.seconds || a.date?.seconds || 0;
                                const timeB = b.date_paiement?.seconds || b.date_creation?.seconds || b.date?.seconds || 0;
                                return timeB - timeA;
                            })[0];

                            const pDate = lastPayment?.date_paiement || lastPayment?.date_creation || lastPayment?.date;
                            if (pDate && pDate.seconds) {
                                datePaiement = new Date(pDate.seconds * 1000).toLocaleDateString('fr-FR');
                            }
                        }

                        // Format creation date
                        const dateCreation = rep.date_creation
                            ? new Date(rep.date_creation.seconds * 1000).toLocaleDateString('fr-FR')
                            : 'N/A';

                        return {
                            ...rep,
                            voitureModele: voiture ? `${voiture.modele} (${voiture.immatriculation})` : 'Véhicule inconnu',
                            status: status || 'en_cours',
                            montantPaye: montantPaiements,
                            resteAPayer: reste,
                            datePaiement,
                            dateCreation
                        };
                    })
                );

                // Sort by date descending
                detailedReparations.sort((a, b) => {
                    // Convert 'DD/MM/YYYY' back to timestamp for sorting if needed, or use original timestamp
                    // Here we use the original timestamp from firestore data if available, otherwise 0
                    const timeA = a.date_creation?.seconds || 0;
                    const timeB = b.date_creation?.seconds || 0;
                    return timeB - timeA;
                });

                setHistory(detailedReparations);
                setStats({
                    totalReparations: detailedReparations.length,
                    totalPaye: totalPayeGlobal,
                    resteAPayer: totalResteGlobal
                });
            } catch (error) {
                console.error("Error fetching history:", error);
            } finally {
                setLoading(false);
            }
        };

        if (client) {
            fetchHistory();
        }
    }, [client]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount) + ' Ar';
    };

    return (
        <div className="client-history-container animate-fade-in">
            <div className="history-header mb-4 flex items-center gap-4">
                <button
                    className="btn btn-secondary btn-sm flex items-center gap-2"
                    onClick={onBack}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                    </svg>
                    <span>Retour</span>
                </button>
                <h2 className="text-xl font-bold">Historique: {client.nom}</h2>
            </div>

            <div className="stats-grid grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="stat-card p-4 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-sm text-gray-400 mb-1">Total Payé</div>
                    <div className="text-2xl font-bold text-green-500">{formatCurrency(stats.totalPaye)}</div>
                </div>
                <div className="stat-card p-4 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-sm text-gray-400 mb-1">Reste à Payer</div>
                    <div className="text-2xl font-bold text-red-500">{formatCurrency(stats.resteAPayer)}</div>
                </div>
                <div className="stat-card p-4 rounded-lg bg-white/5 border border-white/10">
                    <div className="text-sm text-gray-400 mb-1">Interventions</div>
                    <div className="text-2xl font-bold">{stats.totalReparations}</div>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-8">Chargement de l'historique...</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="table w-full">
                        <thead>
                            <tr className="text-left border-b border-white/10">
                                <th className="p-3">Date</th>
                                <th className="p-3">Véhicule</th>
                                <th className="p-3">Montant Total</th>
                                <th className="p-3">Payé</th>
                                <th className="p-3">Reste</th>
                                <th className="p-3">Date Paiement</th>
                                <th className="p-3">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map((rep) => (
                                <tr key={rep.id} className="border-b border-white/5 hover:bg-white/5">
                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                            <span>{rep.dateCreation}</span>
                                        </div>
                                    </td>
                                    <td className="p-3">{rep.voitureModele}</td>
                                    <td className="p-3 font-bold">{formatCurrency(rep.montant_total || 0)}</td>
                                    <td className="p-3 text-green-500">{formatCurrency(rep.montantPaye)}</td>
                                    <td className={`p-3 font-bold ${rep.resteAPayer > 0 ? "text-red-500" : "text-green-500"}`}>
                                        {formatCurrency(rep.resteAPayer)}
                                    </td>
                                    <td className="p-3">{rep.status === 'payee' ? (rep.datePaiement || '-') : '-'}</td>
                                    <td className="p-3">
                                        <span className={`badge ${rep.status === 'terminee' ? 'badge-success' :
                                            rep.status === 'annulee' ? 'badge-danger' :
                                                rep.status === 'en_attente' ? 'badge-secondary' :
                                                    rep.status === 'payee' ? 'badge-primary' :
                                                        'badge-warning'
                                            }`}>
                                            {rep.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {history.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center p-8 text-gray-400">Aucun historique disponible</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ClientHistory;
