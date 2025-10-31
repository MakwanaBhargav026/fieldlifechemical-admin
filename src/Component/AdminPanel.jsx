import React, { useState, useEffect } from 'react';
import './AdminPanel.css';
import logo from '../assets/logo.png';
import { 
  Lock, 
  User, 
  Mail, 
  Eye, 
  EyeOff, 
  Upload, 
  Trash2, 
  Edit, 
  LogOut,
  Package,
  BarChart3,
  Plus,
  Search,
  Filter,
  X,
  Loader
} from 'lucide-react';
import { API_BASE_URL, PLACEHOLDER } from "../../config";

// API Base URL - Change this to your backend URL
// const API_BASE_URL = 'http://localhost:5000/api';

const AdminPanel = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Add handleSignup function
  const handleSignup = async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (data.success) {
        setCurrentPage('login');
        return { success: true, message: 'Registration successful! Please login.' };
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: 'An error occurred during registration' };
    }
  };

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUserProfile(token);
    }
  }, []);

  const fetchUserProfile = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setIsAuthenticated(true);
        setCurrentUser(data.data.user);
        setCurrentPage('dashboard');
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      localStorage.removeItem('token');
    }
  };

  const handleLogin = (user) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentPage('login');
  };

  if (!isAuthenticated) {
    return currentPage === 'login' ? (
      <Login onLogin={handleLogin} onSwitchToSignup={() => setCurrentPage('signup')} />
    ) : (
      <Signup 
        onSignup={handleSignup} 
        onSwitchToLogin={() => setCurrentPage('login')} 
      />
    );
  }

  return <Dashboard currentUser={currentUser} onLogout={handleLogout} />;
};

const Login = ({ onLogin, onSwitchToSignup }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (data.success) {
        // Store token in localStorage
        localStorage.setItem('token', data.data.token);
        onLogin(data.data.user);
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('An error occurred during login');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <Lock size={32} />
          </div>
          <h1 className="auth-title">Admin Login</h1>
          <p className="auth-subtitle">Sign in to manage your products</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                className="form-input"
                placeholder="admin@fieldlife.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          <button type="submit" className="btn-auth">
            Sign In
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account?</p>
          <button type="button" onClick={onSwitchToSignup} className="link-button">
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

const Signup = ({ onSignup, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const result = await onSignup({
      name: formData.name,
      email: formData.email,
      password: formData.password
    });

    if (result.success) {
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => onSwitchToLogin(), 2000);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <User size={32} />
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Sign up to get started</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-wrapper">
              <User className="input-icon" size={20} />
              <input
                type="text"
                className="form-input"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={20} />
              <input
                type="email"
                className="form-input"
                placeholder="admin@fieldlife.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          {success && (
            <div className="success-message">{success}</div>
          )}

          <button type="submit" className="btn-auth">
            Create Account
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account?</p>
          <button type="button" onClick={onSwitchToLogin} className="link-button">
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ currentUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = ['Weedicides', 'Insecticides', 'Fungicides', 'Plant Growth Regulators'];

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
  }, []);

  // Add authentication header to all API calls
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      alert('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryStats = categories.map(cat => ({
    name: cat,
    count: products.filter(p => p.category === cat).length
  }));

  const handleAddProduct = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      formData.append('token', token);
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        alert('Product added successfully!');
        fetchProducts();
        setShowAddModal(false);
      } else {
        alert(data.message || 'Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product');
    }
  };

  const handleUpdateProduct = async (id, formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        alert('Product updated successfully!');
        fetchProducts();
        setShowEditModal(false);
        setEditingProduct(null);
      } else {
        alert(data.message || 'Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        alert('Product deleted successfully!');
        fetchProducts();
      } else {
        alert(data.message || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader size={48} className="spinner" />
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          {/* <div className="sidebar-logo"> */}
            <img src={logo} alt="FieldLife Logo" className='sidebar-logo'/>
          {/* </div> */}
          <h2>FieldLife Admin</h2>
          <p className="user-name">Welcome, {currentUser?.name}</p>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={20} />
            <span>Products</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <BarChart3 size={20} />
            <span>Statistics</span>
          </button>
        </nav>

        <button className="btn-logout" onClick={onLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

      <div className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>{activeTab === 'products' ? 'Product Management' : 'Statistics'}</h1>
            <p className="dashboard-subtitle">
              {activeTab === 'products' 
                ? `Manage your product inventory (${products.length} total)` 
                : 'View your product statistics'}
            </p>
          </div>
          {activeTab === 'products' && (
            <button className="btn-add" onClick={() => setShowAddModal(true)}>
              <Plus size={20} />
              <span>Add Product</span>
            </button>
          )}
        </div>

        <div className="dashboard-content">
          {activeTab === 'products' ? (
            <>
              <div className="filters-bar">
                <div className="search-box">
                  <Search size={20} />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="filter-dropdown">
                  <Filter size={18} />
                  <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <ProductList 
                products={filteredProducts} 
                onDelete={handleDeleteProduct} 
                onEdit={handleEdit} 
              />
            </>
          ) : (
            <Statistics 
              categoryStats={categoryStats} 
              totalProducts={products.length} 
            />
          )}
        </div>

        {showAddModal && (
          <AddProductModal
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddProduct}
            categories={categories}
          />
        )}

        {showEditModal && editingProduct && (
          <EditProductModal
            product={editingProduct}
            onClose={() => {
              setShowEditModal(false);
              setEditingProduct(null);
            }}
            onUpdate={handleUpdateProduct}
            categories={categories}
          />
        )}
      </div>
    </div>
  );
};

const ProductList = ({ products, onDelete, onEdit }) => {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <Package size={64} />
        <h3>No products found</h3>
        <p>Add your first product to get started</p>
      </div>
    );
  }

  return (
    <div className="products-grid">
      {products.map(product => (
        <div key={product._id} className="product-card">
          <div className="product-image">
            {product.image ? (
              <img
                src={
                    product.image.startsWith('http')
                    ? product.image // 🟢 ImageKit or external URL
                    : `${import.meta.env.VITE_API_BASE_URL}${product.image}` // 🟡 Local backend (for localhost)
                  }
                  alt={product.name}
                  className="product-image"
              />
            ) : (
              <div className="image-placeholder">
              <Package size={48} />
              </div>
          )}
          </div>
          <div className="product-info">
            <h3>{product.name}</h3>
            <span className="product-category">{product.category}</span>
            <p className="product-date">Added: {new Date(product.date).toLocaleDateString()}</p>
          </div>
          <div className="product-actions">
            <button 
              className="btn-icon btn-edit"
              onClick={() => onEdit(product)}
              title="Edit product"
            >
              <Edit size={18} />
            </button>
            <button 
              className="btn-icon btn-delete"
              onClick={() => onDelete(product._id)}
              title="Delete product"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

const Statistics = ({ categoryStats, totalProducts }) => {
  return (
    <div className="stats-container">
      <div className="stat-card-large">
        <BarChart3 size={48} />
        <div>
          <h3>Total Products</h3>
          <p className="stat-number">{totalProducts}</p>
        </div>
      </div>

      <div className="category-stats">
        <h3 className="stats-heading">Products by Category</h3>
        <div className="category-stats-grid">
          {categoryStats.map(stat => (
            <div key={stat.name} className="category-stat-card">
              <div className="category-stat-header">
                <h4>{stat.name}</h4>
                <p className="category-count">{stat.count}</p>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${totalProducts > 0 ? (stat.count / totalProducts) * 100 : 0}%` }}
                ></div>
              </div>
              <p className="category-percentage">
                {totalProducts > 0 ? Math.round((stat.count / totalProducts) * 100) : 0}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AddProductModal = ({ onClose, onAdd, categories }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: categories[0],
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        setError('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Product name is required');
      return;
    }

    setLoading(true);
    const submitFormData = new FormData();
    submitFormData.append('name', formData.name);
    submitFormData.append('category', formData.category);
    if (imageFile) {
      submitFormData.append('image', imageFile);
    }

    await onAdd(submitFormData);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Product</h2>
          <button className="modal-close" onClick={onClose} disabled={loading}>
            <X size={24} />
          </button>
        </div>
        
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter product name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-input"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              disabled={loading}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Product Image</label>
            <div className="image-upload">
              <input
                type="file"
                id="image-input"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
                disabled={loading}
              />
              <label htmlFor="image-input" className="upload-label">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="image-preview" />
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={48} />
                    <p>Click to upload image</p>
                    <span>Max size: 5MB</span>
                  </div>
                )}
              </label>
            </div>
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-cancel" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader size={16} className="spinner" />
                  Adding...
                </>
              ) : (
                'Add Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EditProductModal = ({ product, onClose, onUpdate, categories }) => {
  const [formData, setFormData] = useState({
    name: product.name,
    category: product.category,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    product.image ? `http://localhost:5000${product.image}` : null
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5000000) {
        setError('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Product name is required');
      return;
    }

    setLoading(true);
    const submitFormData = new FormData();
    submitFormData.append('name', formData.name);
    submitFormData.append('category', formData.category);
    if (imageFile) {
      submitFormData.append('image', imageFile);
    }

    await onUpdate(product._id, submitFormData);
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Product</h2>
          <button className="modal-close" onClick={onClose} disabled={loading}>
            <X size={24} />
          </button>
        </div>
        
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter product name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-input"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              disabled={loading}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Product Image</label>
            <div className="image-upload">
              <input
                type="file"
                id="edit-image-input"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
                disabled={loading}
              />
              <label htmlFor="edit-image-input" className="upload-label">
                {imagePreview ? (
                  <div className="image-preview-wrapper">
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                    <p className="change-image-text">Click to change image</p>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={48} />
                    <p>Click to upload image</p>
                    <span>Max size: 5MB</span>
                  </div>
                )}
              </label>
            </div>
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-cancel" disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader size={16} className="spinner" />
                  Updating...
                </>
              ) : (
                'Update Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminPanel;