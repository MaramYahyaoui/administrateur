import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { produitService } from "../service/api";

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: "",
    prix: "",
    quantite: "",
    description: "",
    categorie: "",
    images: [] // ✅ plusieurs images
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [imagePreview, setImagePreview] = useState([]); // ✅ preview multiple

  useEffect(() => {
    const existingCategories = ["raquettes", "accessoires"];
    setCategories(existingCategories);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  // ✅ gestion multi images
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    // Validation simple sur chaque fichier
    for (let file of files) {
      if (!file.type.match("image.*")) {
        setErrors({ ...errors, images: "Veuillez sélectionner uniquement des images" });
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setErrors({ ...errors, images: "Chaque image ne doit pas dépasser 20MB" });
        return;
      }
    }

    setFormData({ ...formData, images: files });

    // Générer un aperçu multiple
    setImagePreview(files.map((file) => URL.createObjectURL(file)));

    if (errors.images) {
      setErrors({ ...errors, images: "" });
    }
  };

  const validateForm = () => {
    let formErrors = {};
    if (!formData.nom.trim()) formErrors.nom = "Le nom est requis";
    if (!formData.prix) formErrors.prix = "Le prix est requis";
    else if (formData.prix <= 0) formErrors.prix = "Le prix doit être supérieur à 0";
    if (!formData.quantite) formErrors.quantite = "La quantité est requise";
    else if (formData.quantite < 0) formErrors.quantite = "La quantité ne peut pas être négative";
    if (!formData.categorie) formErrors.categorie = "La catégorie est requise";
    setErrors(formErrors);
    return Object.keys(formErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append("nom", formData.nom);
      submitData.append("prix", formData.prix);
      submitData.append("quantite", formData.quantite);
      submitData.append("description", formData.description);
      submitData.append("categorie", formData.categorie);

      // ✅ envoyer toutes les images
      formData.images.forEach((img) => {
        submitData.append("images", img);
      });

      await produitService.create(submitData);
      navigate("/admin/products", { state: { message: "Produit ajouté avec succès!" } });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Erreur lors de l'ajout du produit");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">Ajouter un nouveau produit</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nom et prix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom du produit *</label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.nom ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Nom du produit"
            />
            {errors.nom && <p className="mt-1 text-sm text-red-600">{errors.nom}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prix (TND) *</label>
            <input
              type="number"
              name="prix"
              value={formData.prix}
              onChange={handleChange}
              min="0"
              step="0.01"
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.prix ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="0.00"
            />
            {errors.prix && <p className="mt-1 text-sm text-red-600">{errors.prix}</p>}
          </div>
        </div>

        {/* Quantité et catégorie */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantité en stock *</label>
            <input
              type="number"
              name="quantite"
              value={formData.quantite}
              onChange={handleChange}
              min="0"
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.quantite ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="0"
            />
            {errors.quantite && <p className="mt-1 text-sm text-red-600">{errors.quantite}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
            <select
              name="categorie"
              value={formData.categorie}
              onChange={handleChange}
              className={`w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.categorie ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((cat, index) => (
                <option key={index} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.categorie && <p className="mt-1 text-sm text-red-600">{errors.categorie}</p>}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Décrivez le produit..."
          />
        </div>

        {/* Images multiples */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Images du produit</label>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="file"
                onChange={handleImageChange}
                accept="image/*"
                multiple // ✅ permet sélection multiple
                className="absolute opacity-0 w-full h-full cursor-pointer"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-200 transition-colors"
              >
                Choisir des images
              </label>
            </div>
            {formData.images.length > 0 && (
              <span className="text-sm text-gray-600">{formData.images.length} image(s) sélectionnée(s)</span>
            )}
          </div>
          {errors.images && <p className="mt-1 text-sm text-red-600">{errors.images}</p>}

          {imagePreview.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-1">Aperçu :</p>
              <div className="grid grid-cols-3 gap-3">
                {imagePreview.map((src, index) => (
                  <div key={index} className="w-32 h-32 border rounded-lg overflow-hidden">
                    <img src={src} alt={`Aperçu ${index}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Boutons */}
        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-5 py-2 rounded-lg text-white transition-colors ${
              isSubmitting ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isSubmitting ? "Ajout en cours..." : "Ajouter le produit"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
