import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useBikeStore } from "../../store/bikeStore";
import type { Bike, CreateBikeRequest } from "../../types";

export default function BikesManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    bikes,
    fetchBikes,
    createBike,
    updateBike,
    deleteBike,
    isLoading,
  } = useBikeStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBike, setEditingBike] = useState<Bike | null>(null);
  const [formData, setFormData] = useState<CreateBikeRequest>({
    name: "",
    model: "",
    category: "Bike 150cc",
    engineCC: "",
    registrationNo: "",
    registrationDate: "",
    fuelType: "Petrol",
    condition: "Excellent",
    hourlyRent: 0,
    dailyRent: 0,
    weeklyRent: 0,
    monthlyRent: 0,
    images: [],
  });

  const [imageInputs, setImageInputs] = useState<string[]>([""]);

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      navigate("/admin/login");
      return;
    }
    fetchBikes();
  }, [user]);

  const handleOpenModal = (bike?: Bike) => {
    if (bike) {
      setEditingBike(bike);
      const bikeImages =
        bike.images && bike.images.length > 0 ? bike.images : [""];
      setImageInputs(bikeImages);
      setFormData({
        name: bike.name,
        model: bike.model,
        category: bike.category,
        engineCC: bike.engineCC,
        registrationNo: bike.registrationNo,
        registrationDate: bike.registrationDate.split("T")[0],
        fuelType: bike.fuelType,
        condition: bike.condition,
        hourlyRent: bike.hourlyRent,
        dailyRent: bike.dailyRent,
        weeklyRent: bike.weeklyRent,
        monthlyRent: bike.monthlyRent,
        images: bikeImages,
      });
    } else {
      setEditingBike(null);
      setImageInputs([""]);
      setFormData({
        name: "",
        model: "",
        category: "Bike 150cc",
        engineCC: "",
        registrationNo: "",
        registrationDate: "",
        fuelType: "Petrol",
        condition: "Excellent",
        hourlyRent: 0,
        dailyRent: 0,
        weeklyRent: 0,
        monthlyRent: 0,
        images: [],
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBike(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingBike) {
        await updateBike(editingBike.id, formData);
        alert("Bike updated successfully!");
      } else {
        await createBike(formData);
        alert("Bike created successfully!");
      }
      handleCloseModal();
      fetchBikes();
    } catch (error: any) {
      console.error("Failed to save bike:", error);
      const msg =
        error.response?.data?.error ||
        error.message ||
        "Failed to save bike. Please try again.";
      if (error.response?.data?.details) {
        alert(
          "Validation failed:\n" +
            error.response.data.details
              .map((d: any) => `${d.field}: ${d.message}`)
              .join("\n"),
        );
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async (bikeId: string) => {
    if (!confirm("Are you sure you want to delete this bike?")) {
      return;
    }

    try {
      await deleteBike(bikeId);
      alert("Bike deleted successfully!");
      fetchBikes();
    } catch (error: any) {
      console.error("Failed to delete bike:", error);
      const msg =
        error.response?.data?.error ||
        error.message ||
        "Failed to delete bike. Please try again.";
      alert(msg);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes("Rent") ? Number(value) : value,
    }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...imageInputs];
    newImages[index] = value;
    setImageInputs(newImages);
    setFormData((prev) => ({
      ...prev,
      images: newImages.filter((img) => img.trim() !== ""),
    }));
  };

  const addImageInput = () => {
    if (imageInputs.length < 3) {
      setImageInputs([...imageInputs, ""]);
    }
  };

  const removeImageInput = (index: number) => {
    const newImages = imageInputs.filter((_, i) => i !== index);
    setImageInputs(newImages.length > 0 ? newImages : [""]);
    setFormData((prev) => ({
      ...prev,
      images: newImages.filter((img) => img.trim() !== ""),
    }));
  };

  if (isLoading && bikes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200">
      {/* HEADER */}
      <header className="bg-white shadow-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Bike Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your bike inventory and pricing.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              ← Back to Dashboard
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold shadow hover:bg-orange-700 transition"
            >
              + Add New Bike
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary / Info Bar */}
        <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Inventory Overview
            </h2>
            <p className="text-sm text-gray-500">
              Total bikes:{" "}
              <span className="font-semibold text-gray-800">
                {bikes.length}
              </span>
            </p>
          </div>
          {bikes.length > 0 && (
            <div className="flex gap-3 text-sm">
              <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
                Available:{" "}
                {
                  bikes.filter((b) => b.available).length
                }
              </span>
              <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-100">
                Rented:{" "}
                {
                  bikes.filter((b) => !b.available).length
                }
              </span>
            </div>
          )}
        </div>

        {/* CONTENT */}
        {bikes.length === 0 ? (
          <div className="bg-white shadow-xl rounded-2xl p-10 text-center">
            <p className="text-gray-600 text-lg">
              No bikes in inventory yet.
            </p>
            <button
              onClick={() => handleOpenModal()}
              className="mt-5 inline-flex items-center px-5 py-3 bg-orange-600 text-white rounded-lg text-sm font-semibold hover:bg-orange-700 shadow"
            >
              + Add First Bike
            </button>
          </div>
        ) : (
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-1">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold text-gray-500 uppercase">
                    <th className="px-6 py-3 text-left">Bike</th>
                    <th className="px-6 py-3 text-left">Category</th>
                    <th className="px-6 py-3 text-left">Registration</th>
                    <th className="px-6 py-3 text-left">Rental Rates</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bikes.map((bike) => (
                    <tr
                      key={bike.id}
                      className="bg-white hover:bg-gray-50 shadow-sm"
                    >
                      {/* Bike + Image */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {bike.images && bike.images[0] ? (
                            <img
                              src={bike.images[0]}
                              alt={bike.name}
                              className="h-12 w-12 rounded-lg object-cover mr-3 border border-gray-200"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-gray-200 mr-3 flex items-center justify-center text-xs text-gray-500">
                              No Img
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {bike.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {bike.model}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {bike.category}
                        </div>
                        <div className="text-xs text-gray-500">
                          {bike.engineCC}
                        </div>
                      </td>

                      {/* Registration */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {bike.registrationNo}
                        </div>
                        <div className="text-xs text-gray-500">
                          {bike.fuelType}
                        </div>
                      </td>

                      {/* Rental Rates */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="text-gray-900">
                          ₹{bike.hourlyRent}/hr
                        </div>
                        <div className="text-gray-500 text-xs">
                          ₹{bike.dailyRent}/day · ₹{bike.weeklyRent}/week
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            bike.available
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {bike.available ? "Available" : "Rented"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleOpenModal(bike)}
                          className="text-orange-600 hover:text-orange-800 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(bike.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-0">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={handleCloseModal}
          ></div>

          {/* Modal Card */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingBike ? "Edit Bike" : "Add New Bike"}
              </h3>
              <button
                onClick={handleCloseModal}
                type="button"
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
              <div className="px-6 py-5 space-y-6">
                {/* Section: Basic Details */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Basic Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Model
                      </label>
                      <input
                        type="text"
                        name="model"
                        required
                        value={formData.model}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Category
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="Bike 200cc">Bike 200cc</option>
                        <option value="Bike 150cc">Bike 150cc</option>
                        <option value="Scooty">Scooty</option>
                        <option value="Electric">Electric</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Engine CC
                      </label>
                      <input
                        type="text"
                        name="engineCC"
                        required
                        value={formData.engineCC}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Section: Registration & Specs */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Registration & Specs
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Registration No
                      </label>
                      <input
                        type="text"
                        name="registrationNo"
                        required
                        value={formData.registrationNo}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Registration Date
                      </label>
                      <input
                        type="date"
                        name="registrationDate"
                        required
                        value={formData.registrationDate}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Fuel Type
                      </label>
                      <select
                        name="fuelType"
                        value={formData.fuelType}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Electric">Electric</option>
                        <option value="Diesel">Diesel</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Condition
                      </label>
                      <select
                        name="condition"
                        value={formData.condition}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section: Pricing */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Rental Pricing (₹)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Hourly Rent
                      </label>
                      <input
                        type="number"
                        name="hourlyRent"
                        required
                        min="0"
                        value={formData.hourlyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Daily Rent
                      </label>
                      <input
                        type="number"
                        name="dailyRent"
                        required
                        min="0"
                        value={formData.dailyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Weekly Rent
                      </label>
                      <input
                        type="number"
                        name="weeklyRent"
                        required
                        min="0"
                        value={formData.weeklyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-600">
                        Monthly Rent
                      </label>
                      <input
                        type="number"
                        name="monthlyRent"
                        required
                        min="0"
                        value={formData.monthlyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Section: Images */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Images (1–3 URLs)
                  </h4>
                  {imageInputs.map((image, index) => (
                    <div key={index} className="flex items-center gap-2 mb-2">
                      <input
                        type="url"
                        value={image}
                        onChange={(e) =>
                          handleImageChange(index, e.target.value)
                        }
                        placeholder={`Image URL ${index + 1}`}
                        className="flex-1 border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {index === imageInputs.length - 1 &&
                        imageInputs.length < 3 && (
                          <button
                            type="button"
                            onClick={addImageInput}
                            className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700"
                          >
                            + Add
                          </button>
                        )}
                      {imageInputs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImageInput(index)}
                          className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
                        >
                          × Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <p className="mt-1 text-xs text-gray-500">
                    Use direct image URLs (JPG/PNG). First image is used as the
                    thumbnail.
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-5 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 disabled:opacity-50"
                >
                  {isLoading
                    ? "Saving..."
                    : editingBike
                    ? "Update Bike"
                    : "Create Bike"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
