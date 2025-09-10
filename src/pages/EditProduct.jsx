import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { produitService } from "../service/api";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    nom: "",
    prix: "",
    quantite: "",
    description: "",
    categorie: "",
  });
  const [image, setImage] = useState(null);
  const [oldImageUrl, setOldImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [previewUrl, setPreviewUrl] = useState(null);
  const [categories] = useState([
    "raquettes",
    "accessoires",
  
  ]);

  useEffect(() => {
    loadProductData();
  }, [id]);

  const loadProductData = async () => {
    try {
      setLoading(true);
      const response = await produitService.getById(id);
      const data = response.data || response;
      
      setFormData({
        nom: data.nom || "",
        prix: data.prix || "",
        quantite: data.quantite || "",
        description: data.description || "",
        categorie: data.categorie || "",
      });
      
      if (data.image_url) {
        setOldImageUrl(data.image_url);
      } else if (data.image) {
        setOldImageUrl(`http://localhost:5000/uploads/${data.image}`);
      }
    } catch (err) {
      console.error("Erreur lors du chargement:", err);
      alert("Erreur lors du chargement du produit");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validation du type de fichier
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, image: "Veuillez sélectionner une image valide" }));
      return;
    }

    // Validation de la taille (max 5MB)
    if (file.size > 20 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, image: "L'image ne doit pas dépasser 20MB" }));
      return;
    }

    setImage(file);
    setErrors(prev => ({ ...prev, image: "" }));
    
    // Créer une URL pour la prévisualisation
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const removeImage = () => {
    setImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (!formData.prix || formData.prix <= 0) newErrors.prix = "Le prix doit être supérieur à 0";
    if (!formData.quantite || formData.quantite < 0) newErrors.quantite = "La quantité ne peut pas être négative";
    if (!formData.categorie) newErrors.categorie = "La catégorie est requise";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setSubmitting(true);
    
    try {
      const submitData = new FormData();
      submitData.append("nom", formData.nom);
      submitData.append("prix", formData.prix);
      submitData.append("quantite", formData.quantite);
      submitData.append("description", formData.description);
      submitData.append("categorie", formData.categorie);
      
      if (image) {
        submitData.append("image", image);
      }

      await produitService.update(id, submitData);
      
      // Afficher une notification de succès
      alert("Produit modifié avec succès ✅");
      
      // Rediriger vers la liste des produits
      navigate("/admin/products");
    } catch (err) {
      console.error("Erreur lors de la modification:", err);
      alert(err.response?.data?.error || "Erreur lors de la modification du produit");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600">Chargement du produit...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow-xl rounded-lg overflow-hidden">
          {/* En-tête */}
          <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Modifier le produit</h1>
              <button
                onClick={() => navigate("/admin/products")}
                className="text-blue-100 hover:text-white transition-colors"
              >
                ← Retour à la liste
              </button>
            </div>
            <p className="mt-1 text-blue-100">ID: {id}</p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du produit <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.nom ? 'border-red-500' : 'border-gray-300'} p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
                  placeholder="Ex: Raquette Opale"
                />
                {errors.nom && <p className="mt-1 text-sm text-red-600">{errors.nom}</p>}
              </div>

              {/* Prix */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prix (DT) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                    DT
                  </span>
                  <input
                    type="number"
                    name="prix"
                    step="0.01"
                    min="0"
                    value={formData.prix}
                    onChange={handleInputChange}
                    className={`w-full border ${errors.prix ? 'border-red-500' : 'border-gray-300'} pl-10 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
                    placeholder="0.00"
                  />
                </div>
                {errors.prix && <p className="mt-1 text-sm text-red-600">{errors.prix}</p>}
              </div>

              {/* Quantité */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantité en stock <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="quantite"
                  min="0"
                  value={formData.quantite}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.quantite ? 'border-red-500' : 'border-gray-300'} p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
                />
                {errors.quantite && <p className="mt-1 text-sm text-red-600">{errors.quantite}</p>}
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie <span className="text-red-500">*</span>
                </label>
                <select
                  name="categorie"
                  value={formData.categorie}
                  onChange={handleInputChange}
                  className={`w-full border ${errors.categorie ? 'border-red-500' : 'border-gray-300'} p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors`}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.categorie && <p className="mt-1 text-sm text-red-600">{errors.categorie}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Décrivez le produit en détail..."
              />
            </div>

            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image du produit
              </label>
              
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                <div className="space-y-1 text-center">
                  {/* Zone de dépôt */}
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                      <span>Télécharger une image</span>
                      <input
                        ref={fileInputRef}
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </label>
                    <p className="pl-1">ou glisser-déposer</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 20MB</p>
                  
                  {errors.image && <p className="text-sm text-red-600">{errors.image}</p>}
                </div>
              </div>

              {/* Prévisualisations */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ancienne image */}
                {oldImageUrl && !image && (
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Image actuelle</p>
                    <div className="relative inline-block">
                      <img
                        src={oldImageUrl}
                        alt="Produit actuel"
                        className="w-40 h-40 object-contain border rounded-md shadow-sm"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <div className="hidden absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400 text-xs rounded">
                        Image non disponible
                      </div>
                    </div>
                  </div>
                )}

                {/* Nouvelle image */}
                {previewUrl && (
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Nouvelle image</p>
                    <div className="relative inline-block">
                      <img
                        src={previewUrl}
                        alt="Nouvelle image"
                        className="w-40 h-40 object-contain border rounded-md shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                        title="Supprimer l'image"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                disabled={submitting}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    En cours...
                  </>
                ) : (
                  "Enregistrer les modifications"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProduct;