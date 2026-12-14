import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/apiService';
import { notification } from '../services/notificationService';
import Loading from '../components/Loading';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    topProduct: false,
    options: [],
    variants: []
  });

  useEffect(() => {
    if (isEditing) {
      setFetching(true);
      api.get(`/api/admin/product/${id}`)
        .then((res) => {
          const prod = res.data?.data || res.data || res;
          setFormData({
            name: prod.name || '',
            description: prod.description || '',
            topProduct: Boolean(prod.topProduct),
            options: (prod.options || []).map(opt => ({
              id: opt.id,
              name: opt.name,
              values: opt.values.map(v => v.value)
            })),
            variants: (prod.variants || []).map(v => ({
              id: v.id,
              sku: v.sku || '',
              price: v.price || '',
              stock: v.stock || '',
              image: v.image || '',
              combinations: v.combinations || {}
            }))
          });
          setFetching(false);
        })
        .catch((err) => {
          const msg = err.response?.data?.error || err.message || 'Failed to fetch product';
          setError(msg);
          notification.error(msg);
          setFetching(false);
        });
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let parsedValue = value;
    if (value === 'true') parsedValue = true;
    if (value === 'false') parsedValue = false;

    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handleAddOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { name: '', values: [''] }]
    }));
  };

  const handleOptionNameChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index].name = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleRemoveOption = (index) => {
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleAddOptionValue = (optIndex) => {
    const newOptions = [...formData.options];
    newOptions[optIndex].values.push('');
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleOptionValueChange = (optIndex, valIndex, value) => {
    const newOptions = [...formData.options];
    newOptions[optIndex].values[valIndex] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleRemoveOptionValue = (optIndex, valIndex) => {
    const newOptions = [...formData.options];
    newOptions[optIndex].values = newOptions[optIndex].values.filter((_, i) => i !== valIndex);
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { sku: '', price: '', stock: '', image: '', combinations: {} }]
    }));
  };

  const handleVariantFieldChange = (index, field, value) => {
    const newVariants = [...formData.variants];
    newVariants[index][field] = value;
    setFormData(prev => ({ ...prev, variants: newVariants }));
  };

  const handleVariantComboChange = (varIndex, optionName, value) => {
    const newVariants = [...formData.variants];
    newVariants[varIndex].combinations = {
      ...newVariants[varIndex].combinations,
      [optionName]: value
    };
    setFormData(prev => ({ ...prev, variants: newVariants }));
  };

  const handleRemoveVariant = (index) => {
    const newVariants = formData.variants.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, variants: newVariants }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (isEditing) {
        await api.put(`/api/admin/editProduct/${id}`, formData);
        const successMsg = 'Product updated successfully!';
        setSuccess(successMsg);
        notification.success(successMsg);
      } else {
        await api.post('/api/admin/addProduct', formData);
        const successMsg = 'Product created successfully!';
        setSuccess(successMsg);
        notification.success(successMsg);
      }

      setTimeout(() => {
        navigate('/products');
      }, 1500);
    } catch (err) {
      const errMsg =
        err.response?.data?.error ||
        err.message ||
        (isEditing ? 'Failed to update product' : 'Failed to create product');
      setError(errMsg);
      notification.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <Loading size='md' />;
  }

  return (
    <div className="editProduct">
      <form onSubmit={handleSubmit}>
        <h2>{isEditing ? `Edit Product (ID: ${id})` : 'Create New Product'}</h2>

        {error && <div className="form-error">{error}</div>}
        {success && <div className="form-success">{success}</div>}

        <div className="input-group">
          <p>Product Name</p>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </div>

        <div className="input-group">
          <p>Description</p>
          <textarea name="description" value={formData.description} onChange={handleChange} rows="3" />
        </div>

        <div className="input-group">
          <p>Top Product:</p>
          <select name="topProduct" value={formData.topProduct} onChange={handleChange}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div className="input-group input-region">
          <div className="input-span" style={{ justifyContent: 'space-between' }}>
            <h3>Options (e.g., Size, Color)</h3>
            <button type="button" onClick={handleAddOption}>+ Add Option</button>
          </div>

          {formData.options.map((opt, optIndex) => (
            <div key={optIndex} className="input-group" style={{ borderLeft: '2px solid #ccc', paddingLeft: '10px', marginTop: '10px' }}>
              <div className="input-span">
                <input
                  type="text"
                  placeholder="Option Name (e.g., Size)"
                  value={opt.name}
                  onChange={(e) => handleOptionNameChange(optIndex, e.target.value)}
                />
                <button type="button" onClick={() => handleRemoveOption(optIndex)}>Remove</button>
              </div>

              <div className="input-group">
                <p>Values:</p>
                {opt.values.map((val, valIndex) => (
                  <div key={valIndex} className="input-span">
                    <input
                      type="text"
                      placeholder="Value (e.g., Small, Red)"
                      value={val}
                      onChange={(e) => handleOptionValueChange(optIndex, valIndex, e.target.value)}
                    />
                    <button type="button" onClick={() => handleRemoveOptionValue(optIndex, valIndex)}>✕</button>
                  </div>
                ))}
                <button type="button" onClick={() => handleAddOptionValue(optIndex)}>+ Add Value</button>
              </div>
            </div>
          ))}
        </div>

        <div className="input-group input-region">
          <div className="input-span" style={{ justifyContent: 'space-between' }}>
            <h3>Product Variants</h3>
            <button type="button" onClick={handleAddVariant}>+ Add Variant</button>
          </div>

          {formData.variants.map((variant, varIndex) => (
            <div key={varIndex} className="input-group" style={{ borderLeft: '2px solid #ccc', paddingLeft: '10px', marginTop: '10px' }}>
              <div className="input-group">
                <p>SKU</p>
                <input type="text" value={variant.sku} onChange={(e) => handleVariantFieldChange(varIndex, 'sku', e.target.value)} />
              </div>
              <div className="input-group">
                <p>Price</p>
                <input type="number" value={variant.price} onChange={(e) => handleVariantFieldChange(varIndex, 'price', e.target.value)} />
              </div>
              <div className="input-group">
                <p>Stock</p>
                <input type="number" value={variant.stock} onChange={(e) => handleVariantFieldChange(varIndex, 'stock', e.target.value)} />
              </div>
              <div className="input-group">
                <p>Image URL</p>
                <input type="text" value={variant.image} onChange={(e) => handleVariantFieldChange(varIndex, 'image', e.target.value)} />
                {variant.image && (
                  <div style={{ marginTop: '5px' }}>
                    <img
                      src={variant.image}
                      alt="Variant Preview"
                      style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ccc' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>

              <div className="input-group">
                <p>Combinations mapping:</p>
                {formData.options.map((opt, oIdx) => (
                  <div key={oIdx} className="input-group">
                    <p style={{ fontSize: '0.9rem' }}>{opt.name || `Option ${oIdx + 1}`}:</p>
                    <select
                      value={variant.combinations[opt.name] || ''}
                      onChange={(e) => handleVariantComboChange(varIndex, opt.name, e.target.value)}
                    >
                      <option value="">-- Select Value --</option>
                      {opt.values.map((v, vIdx) => (
                        <option key={vIdx} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <button type="button" onClick={() => handleRemoveVariant(varIndex)}>Remove Variant</button>
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
        </button>
      </form>
    </div>
  );
}