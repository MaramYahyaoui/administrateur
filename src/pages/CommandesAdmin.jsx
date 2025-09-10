import { useEffect, useState } from "react";
import axios from "axios";

function CommandesAdmin() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchCommandes();
  }, []);

  const fetchCommandes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/commandes");
      setCommandes(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Erreur lors de la récupération des commandes :", err);
      setError("Impossible de récupérer les commandes");
      setLoading(false);
    }
  };

  const handleValider = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/commandes/${id}/status`, {
        status: 1,
      });
      // Mettre à jour le status localement pour re-render
      setCommandes((prev) =>
        prev.map((c) => (c.commande_id === id ? { ...c, status: 1 } : c))
      );
    } catch (err) {
      console.error("Erreur lors de la validation :", err);
      alert("Erreur lors de la validation de la commande");
    }
  };

  const handleAnnuler = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette commande ?")) {
      return;
    }
    
    try {
      await axios.put(`http://localhost:5000/api/admin/commandes/${id}/status`, {
        status: 2, // Statut pour annulé
      });
      setCommandes((prev) =>
        prev.map((c) => (c.commande_id === id ? { ...c, status: 2 } : c))
      );
    } catch (err) {
      console.error("Erreur lors de l'annulation :", err);
      alert("Erreur lors de l'annulation de la commande");
    }
  };

  const showCommandeDetails = (commande) => {
    setSelectedCommande(commande);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 0:
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">En attente</span>;
      case 1:
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Validée</span>;
      case 2:
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Annulée</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">Inconnu</span>;
    }
  };

  const filteredCommandes = commandes.filter(commande => {
    // Filtre par statut
    if (filterStatus !== "all" && commande.status !== parseInt(filterStatus)) {
      return false;
    }
    
    // Filtre par recherche
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        commande.commande_id.toString().includes(searchLower) ||
        commande.nom_client.toLowerCase().includes(searchLower) ||
        commande.prenom_client.toLowerCase().includes(searchLower) ||
        commande.produits.some(p => p.nom_produit.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      <span className="ml-3 text-gray-600">Chargement des commandes...</span>
    </div>
  );
  
  if (error) return <p className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Gestion des commandes</h1>
      
      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rechercher</label>
            <input
              type="text"
              placeholder="ID, client, produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filtrer par statut</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="all">Tous les statuts</option>
              <option value="0">En attente</option>
              <option value="1">Validées</option>
              <option value="2">Annulées</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button 
              onClick={fetchCommandes}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Actualiser
            </button>
          </div>
        </div>
      </div>
      
      {/* Tableau des commandes */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produits</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCommandes.map((c) => {
                const total = c.produits.reduce(
                  (acc, p) => acc + p.prix_produit * p.quantite,
                  0
                );

                return (
                  <tr key={c.commande_id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-blue-600">#{c.commande_id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium text-gray-900">{c.prenom_client} {c.nom_client}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-900">
                        {c.produits.length} produit(s)
                        <button 
                          onClick={() => showCommandeDetails(c)}
                          className="ml-2 text-blue-600 hover:text-blue-800 text-xs"
                        >
                          Voir détails
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium text-gray-900">{total.toFixed(3)} DT</div>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(c.status)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-gray-500">
                        {new Date(c.date_commande).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        {c.status === 0 && (
                          <>
                            <button
                              onClick={() => handleValider(c.commande_id)}
                              className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors"
                            >
                              Valider
                            </button>
                            <button
                              onClick={() => handleAnnuler(c.commande_id)}
                              className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors"
                            >
                              Annuler
                            </button>
                          </>
                        )}
                        {c.status !== 0 && (
                          <button
                            onClick={() => showCommandeDetails(c)}
                            className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors"
                          >
                            Détails
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredCommandes.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center">
                    <div className="text-gray-500">Aucune commande trouvée</div>
                    {searchTerm || filterStatus !== "all" ? (
                      <button 
                        onClick={() => {
                          setSearchTerm("");
                          setFilterStatus("all");
                        }}
                        className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Réinitialiser les filtres
                      </button>
                    ) : null}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de détails */}
      {showDetailsModal && selectedCommande && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center border-b pb-4">
                <h2 className="text-xl font-bold text-gray-800">Détails de la commande #{selectedCommande.commande_id}</h2>
                <button 
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-700">Client</h3>
                  <p className="mt-1">{selectedCommande.prenom_client} {selectedCommande.nom_client}</p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-700">Date de commande</h3>
                  <p className="mt-1">{new Date(selectedCommande.date_commande).toLocaleString()}</p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-700">Statut</h3>
                  <p className="mt-1">{getStatusBadge(selectedCommande.status)}</p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-700">Total</h3>
                  <p className="mt-1 font-bold">
                    {selectedCommande.produits.reduce((acc, p) => acc + p.prix_produit * p.quantite, 0).toFixed(3)} DT
                  </p>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium text-gray-700 border-b pb-2">Produits commandés</h3>
                <div className="mt-2 space-y-3">
                  {selectedCommande.produits.map((p, index) => (
                    <div key={index} className="flex justify-between items-center border-b pb-2">
                      <div>
                        <p className="font-medium">{p.nom_produit}</p>
                        <p className="text-sm text-gray-600">Quantité: {p.quantite}</p>
                      </div>
                      <p className="font-medium">{(p.prix_produit * p.quantite).toFixed(3)} DT</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CommandesAdmin;