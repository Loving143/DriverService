import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { 
  Plus, 
  Search, 
  Tag, 
  Code, 
  Folder,
  Edit,
  Trash2,
  Eye
} from 'lucide-react';
import { intentCategoryAPI, intentCodeAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Modal from '../../components/UI/Modal';
import Badge from '../../components/UI/Badge';
import toast from 'react-hot-toast';

const IntentManagement = () => {
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'codes'
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  const queryClient = useQueryClient();

  // Forms
  const { register: registerCategory, handleSubmit: handleSubmitCategory, formState: { errors: categoryErrors }, reset: resetCategory } = useForm();
  const { register: registerCode, handleSubmit: handleSubmitCode, formState: { errors: codeErrors }, reset: resetCode } = useForm();

  // Fetch categories
  const { data: categories, isLoading: categoriesLoading } = useQuery(
    'intentCategories',
    () => intentCategoryAPI.getAllCategories(),
    {
      select: (response) => response.data.data || [],
    }
  );

  // Fetch codes by category
  const { data: intentCodes, isLoading: codesLoading } = useQuery(
    ['intentCodes', selectedCategory],
    () => selectedCategory ? intentCodeAPI.getIntentsByCategory(selectedCategory) : Promise.resolve({ data: { data: [] } }),
    {
      select: (response) => response.data.data || [],
      enabled: !!selectedCategory,
    }
  );

  // Create category mutation
  const createCategoryMutation = useMutation(
    (data) => intentCategoryAPI.createCategory(data),
    {
      onSuccess: () => {
        toast.success('Category created successfully!');
        queryClient.invalidateQueries('intentCategories');
        setShowCategoryModal(false);
        resetCategory();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create category');
      },
    }
  );

  // Create intent code mutation
  const createCodeMutation = useMutation(
    (data) => intentCodeAPI.createIntentCode(data),
    {
      onSuccess: () => {
        toast.success('Intent code created successfully!');
        queryClient.invalidateQueries(['intentCodes', selectedCategory]);
        setShowCodeModal(false);
        resetCode();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create intent code');
      },
    }
  );

  const handleCreateCategory = (data) => {
    createCategoryMutation.mutate(data);
  };

  const handleCreateCode = (data) => {
    createCodeMutation.mutate({
      ...data,
      categoryCode: selectedCategory,
    });
  };

  const filteredCategories = React.useMemo(() => {
    if (!categories) return [];
    return categories.filter(category =>
      category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.code?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [categories, searchTerm]);

  const filteredCodes = React.useMemo(() => {
    if (!intentCodes) return [];
    return intentCodes.filter(code =>
      code.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      code.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      code.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [intentCodes, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Intent Management</h1>
          <p className="text-gray-600">Manage email intent categories and codes</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('categories')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'categories'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Folder className="h-4 w-4 inline mr-2" />
            Categories
          </button>
          <button
            onClick={() => setActiveTab('codes')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'codes'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Code className="h-4 w-4 inline mr-2" />
            Intent Codes
          </button>
        </nav>
      </div>

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          {/* Categories Header */}
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            <button
              onClick={() => setShowCategoryModal(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </button>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoriesLoading ? (
              <div className="col-span-full flex justify-center py-8">
                <LoadingSpinner size="lg" />
              </div>
            ) : filteredCategories.length > 0 ? (
              filteredCategories.map((category, index) => (
                <div key={index} className="card hover:shadow-md transition-shadow">
                  <div className="card-content">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <Tag className="h-5 w-5 text-primary-600 mr-2" />
                          <h3 className="text-lg font-medium text-gray-900">
                            {category.name}
                          </h3>
                        </div>
                        <Badge variant="primary" className="mb-2">
                          {category.code}
                        </Badge>
                        <p className="text-sm text-gray-600">
                          {category.description || 'No description available'}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedCategory(category.code);
                            setActiveTab('codes');
                          }}
                          className="text-primary-600 hover:text-primary-900"
                          title="View Codes"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          className="text-warning-600 hover:text-warning-900"
                          title="Edit Category"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          className="text-danger-600 hover:text-danger-900"
                          title="Delete Category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
                <p className="text-gray-500">Create your first intent category to get started</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Intent Codes Tab */}
      {activeTab === 'codes' && (
        <div className="space-y-6">
          {/* Codes Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search intent codes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input pl-10"
                  />
                </div>
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input"
              >
                <option value="">Select Category</option>
                {categories?.map((category, index) => (
                  <option key={index} value={category.code}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowCodeModal(true)}
              disabled={!selectedCategory}
              className="btn-primary flex items-center disabled:opacity-50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Intent Code
            </button>
          </div>

          {/* Intent Codes List */}
          <div className="card">
            <div className="card-content p-0">
              {codesLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="lg" />
                </div>
              ) : filteredCodes.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Code
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredCodes.map((code, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant="primary">{code.code}</Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {code.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {code.description || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                className="text-warning-600 hover:text-warning-900"
                                title="Edit Code"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                className="text-danger-600 hover:text-danger-900"
                                title="Delete Code"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No intent codes found</h3>
                  <p className="text-gray-500">
                    {selectedCategory 
                      ? 'Create your first intent code for this category'
                      : 'Select a category to view or create intent codes'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Category Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        title="Create Intent Category"
      >
        <form onSubmit={handleSubmitCategory(handleCreateCategory)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category Name
            </label>
            <input
              {...registerCategory('name', { required: 'Category name is required' })}
              className="input"
              placeholder="Enter category name"
            />
            {categoryErrors.name && (
              <p className="mt-1 text-sm text-danger-600">{categoryErrors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category Code
            </label>
            <input
              {...registerCategory('code', { required: 'Category code is required' })}
              className="input"
              placeholder="Enter category code (e.g., JOB_SEARCH)"
            />
            {categoryErrors.code && (
              <p className="mt-1 text-sm text-danger-600">{categoryErrors.code.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...registerCategory('description')}
              rows={3}
              className="textarea"
              placeholder="Enter category description"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowCategoryModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCategoryMutation.isLoading}
              className="btn-primary flex items-center"
            >
              {createCategoryMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Create Category'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Intent Code Modal */}
      <Modal
        isOpen={showCodeModal}
        onClose={() => setShowCodeModal(false)}
        title="Create Intent Code"
      >
        <form onSubmit={handleSubmitCode(handleCreateCode)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Intent Name
            </label>
            <input
              {...registerCode('name', { required: 'Intent name is required' })}
              className="input"
              placeholder="Enter intent name"
            />
            {codeErrors.name && (
              <p className="mt-1 text-sm text-danger-600">{codeErrors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Intent Code
            </label>
            <input
              {...registerCode('code', { required: 'Intent code is required' })}
              className="input"
              placeholder="Enter intent code (e.g., APPLY_JOB)"
            />
            {codeErrors.code && (
              <p className="mt-1 text-sm text-danger-600">{codeErrors.code.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...registerCode('description')}
              rows={3}
              className="textarea"
              placeholder="Enter intent description"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-700">
              <strong>Category:</strong> {categories?.find(c => c.code === selectedCategory)?.name}
            </p>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowCodeModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCodeMutation.isLoading}
              className="btn-primary flex items-center"
            >
              {createCodeMutation.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Create Intent Code'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default IntentManagement;