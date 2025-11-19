import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useBikeStore } from '../../store/bikeStore';
import type { Bike, CreateBikeRequest } from '../../types';

export default function BikesManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bikes, fetchBikes, createBike, updateBike, deleteBike, isLoading } = useBikeStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBike, setEditingBike] = useState<Bike | null>(null);
  const [formData, setFormData] = useState<CreateBikeRequest>({
    name: '',
    model: '',
    category: 'Bike 150cc',
    engineCC: '',
    registrationNo: '',
    registrationDate: '',
    fuelType: 'Petrol',
    condition: 'Excellent',
    hourlyRent: 0,
    dailyRent: 0,
    weeklyRent: 0,
    monthlyRent: 0,
    images: [],
  });

  const [imageInputs, setImageInputs] = useState<string[]>(['']);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/admin/login');
      return;
    }
    fetchBikes();
  }, [user]);

  const handleOpenModal = (bike?: Bike) => {
    if (bike) {
      setEditingBike(bike);
      const bikeImages = bike.images && bike.images.length > 0 ? bike.images : [''];
      setImageInputs(bikeImages);
      setFormData({
        name: bike.name,
        model: bike.model,
        category: bike.category,
        engineCC: bike.engineCC,
        registrationNo: bike.registrationNo,
        registrationDate: bike.registrationDate.split('T')[0],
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
      setImageInputs(['']);
      setFormData({
        name: '',
        model: '',
        category: 'Bike 150cc',
        engineCC: '',
        registrationNo: '',
        registrationDate: '',
        fuelType: 'Petrol',
        condition: 'Excellent',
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
        alert('Bike updated successfully!');
      } else {
        await createBike(formData);
        alert('Bike created successfully!');
      }
      handleCloseModal();
      fetchBikes();
    } catch (error: any) {
      console.error('Failed to save bike:', error);
      const msg = error.response?.data?.error || error.message || 'Failed to save bike. Please try again.';
      if (error.response?.data?.details) {
        alert('Validation failed:\n' + error.response.data.details.map((d: any) => `${d.field}: ${d.message}`).join('\n'));
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async (bikeId: string) => {
    if (!confirm('Are you sure you want to delete this bike?')) {
      return;
    }

    try {
      await deleteBike(bikeId);
      alert('Bike deleted successfully!');
      fetchBikes();
    } catch (error: any) {
      console.error('Failed to delete bike:', error);
      const msg = error.response?.data?.error || error.message || 'Failed to delete bike. Please try again.';
      alert(msg);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Rent') ? Number(value) : value,
    }));
  };

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...imageInputs];
    newImages[index] = value;
    setImageInputs(newImages);
    setFormData(prev => ({
      ...prev,
      images: newImages.filter(img => img.trim() !== '')
    }));
  };

  const addImageInput = () => {
    if (imageInputs.length < 3) {
      setImageInputs([...imageInputs, '']);
    }
  };

  const removeImageInput = (index: number) => {
    const newImages = imageInputs.filter((_, i) => i !== index);
    setImageInputs(newImages.length > 0 ? newImages : ['']);
    setFormData(prev => ({
      ...prev,
      images: newImages.filter(img => img.trim() !== '')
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bike Management</h1>
              <p className="mt-1 text-sm text-gray-600">
                Manage your bike inventory
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                ← Back to Dashboard
              </button>
              <button
                onClick={() => handleOpenModal()}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-orange-600 hover:bg-orange-700"
              >
                + Add New Bike
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {bikes.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <p className="text-gray-500">No bikes in inventory</p>
            <button
              onClick={() => handleOpenModal()}
              className="mt-4 px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-orange-600 hover:bg-orange-700"
            >
              Add First Bike
            </button>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bike
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rental Rates
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bikes.map((bike) => (
                    <tr key={bike.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {bike.images && bike.images.length > 0 && bike.images[0] ? (
                            <img
                              src={bike.images[0]}
                              alt={bike.name}
                              className="h-10 w-10 rounded-full object-cover mr-3"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 mr-3 flex items-center justify-center">
                              <span className="text-gray-500 text-xs">No Img</span>
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">{bike.name}</div>
                            <div className="text-sm text-gray-500">{bike.model}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{bike.category}</div>
                        <div className="text-sm text-gray-500">{bike.engineCC}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{bike.registrationNo}</div>
                        <div className="text-sm text-gray-500">{bike.fuelType}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">₹{bike.hourlyRent}/hr</div>
                        <div className="text-sm text-gray-500">₹{bike.dailyRent}/day</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            bike.available
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {bike.available ? 'Available' : 'Rented'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleOpenModal(bike)}
                          className="text-orange-600 hover:text-orange-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(bike.id)}
                          className="text-red-600 hover:text-red-900"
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
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleCloseModal}></div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    {editingBike ? 'Edit Bike' : 'Add New Bike'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Model</label>
                      <input
                        type="text"
                        name="model"
                        required
                        value={formData.model}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      >
                        <option value="Bike 200cc">Bike 200cc</option>
                        <option value="Bike 150cc">Bike 150cc</option>
                        <option value="Scooty">Scooty</option>
                        <option value="Electric">Electric</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Engine CC</label>
                      <input
                        type="text"
                        name="engineCC"
                        required
                        value={formData.engineCC}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Registration No</label>
                      <input
                        type="text"
                        name="registrationNo"
                        required
                        value={formData.registrationNo}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Registration Date</label>
                      <input
                        type="date"
                        name="registrationDate"
                        required
                        value={formData.registrationDate}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Fuel Type</label>
                      <select
                        name="fuelType"
                        value={formData.fuelType}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Electric">Electric</option>
                        <option value="Diesel">Diesel</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Condition</label>
                      <select
                        name="condition"
                        value={formData.condition}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Hourly Rent (₹)</label>
                      <input
                        type="number"
                        name="hourlyRent"
                        required
                        min="0"
                        value={formData.hourlyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Daily Rent (₹)</label>
                      <input
                        type="number"
                        name="dailyRent"
                        required
                        min="0"
                        value={formData.dailyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Weekly Rent (₹)</label>
                      <input
                        type="number"
                        name="weeklyRent"
                        required
                        min="0"
                        value={formData.weeklyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Monthly Rent (₹)</label>
                      <input
                        type="number"
                        name="monthlyRent"
                        required
                        min="0"
                        value={formData.monthlyRent}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Images (1-3 URLs)
                      </label>
                      {imageInputs.map((image, index) => (
                        <div key={index} className="flex space-x-2 mb-2">
                          <input
                            type="url"
                            value={image}
                            onChange={(e) => handleImageChange(index, e.target.value)}
                            placeholder={`Image URL ${index + 1}`}
                            className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                          />
                          {index === imageInputs.length - 1 && imageInputs.length < 3 && (
                            <button
                              type="button"
                              onClick={addImageInput}
                              className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
                            >
                              + Add
                            </button>
                          )}
                          {imageInputs.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeImageInput(index)}
                              className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
                            >
                              × Remove
                            </button>
                          )}
                        </div>
                      ))}
                      <p className="mt-1 text-xs text-gray-500">
                        Add 1-3 image URLs for this bike
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                  >
                    {isLoading ? 'Saving...' : editingBike ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
