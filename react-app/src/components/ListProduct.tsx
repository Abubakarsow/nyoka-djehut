import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProductFormData {
    name: string;
    price: string;
    unit: string;
    description: string;
    category: string;
    stock: string;
    location: string;
    image: string;
}

const ListProduct: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [productImage, setProductImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const [formData, setFormData] = useState<ProductFormData>({
        name: '',
        price: '',
        unit: 'kg',
        description: '',
        category: 'Vegetables',
        stock: 'In Stock',
        location: '',
        image: ''
    });

    const [errors, setErrors] = useState<Partial<ProductFormData>>({});

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        processImageFile(file);
    };

    const processImageFile = (file: File | undefined) => {
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setProductImage(reader.result as string);
                setFormData(prev => ({
                    ...prev,
                    image: file.name
                }));
            };
            reader.readAsDataURL(file);

            console.log('Product image selected:', file.name);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        processImageFile(file);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name as keyof ProductFormData]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<ProductFormData> = {};

        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.location.trim()) newErrors.location = 'Location is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const submitData = new FormData();
        submitData.append('name', formData.name);
        submitData.append('price', formData.price);
        submitData.append('unit', formData.unit);
        submitData.append('category', formData.category);
        submitData.append('stock', formData.stock);
        submitData.append('location', formData.location);
        submitData.append('description', formData.description);
        submitData.append('seller', user?.name || 'Unknown');
        submitData.append('sellerType', user?.role || 'Farmer');

        if (fileInputRef.current?.files?.[0]) {
            submitData.append('image', fileInputRef.current.files[0]);
        }

        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                body: submitData
            });

            if (response.ok) {
                alert('Product listed successfully!');
                navigate('/marketplace');
            } else {
                const errorData = await response.json();
                alert('Failed to list product: ' + errorData.error);
            }
        } catch (error) {
            console.error('Error listing product:', error);
            alert('An error occurred while listing the product.');
        }
    };

    return (
        <div className="list-product-page">
            <div className="page-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    ← Back
                </button>
                <h1>📦 List Your Product</h1>
                <p className="page-subtitle">Fill in the details to list your product on the marketplace</p>
            </div>

            <form className="product-form" onSubmit={handleSubmit}>
                <div className="form-grid">
                    {/* Product Name */}
                    <div className="form-group full-width">
                        <label htmlFor="name">Product Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g., Fresh Tomatoes"
                            className={errors.name ? 'error' : ''}
                        />
                        {errors.name && <span className="error-message">{errors.name}</span>}
                    </div>

                    {/* Price */}
                    <div className="form-group">
                        <label htmlFor="price">Price (Le) *</label>
                        <input
                            type="number"
                            id="price"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            className={errors.price ? 'error' : ''}
                        />
                        {errors.price && <span className="error-message">{errors.price}</span>}
                    </div>

                    {/* Unit */}
                    <div className="form-group">
                        <label htmlFor="unit">Unit</label>
                        <select
                            id="unit"
                            name="unit"
                            value={formData.unit}
                            onChange={handleChange}
                        >
                            <option value="kg">Kilogram (kg)</option>
                            <option value="piece">Piece</option>
                            <option value="bag">Bag</option>
                            <option value="bunch">Bunch</option>
                            <option value="liter">Liter</option>
                            <option value="dozen">Dozen</option>
                        </select>
                    </div>

                    {/* Category */}
                    <div className="form-group">
                        <label htmlFor="category">Category</label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            <option value="Vegetables">Vegetables</option>
                            <option value="Fruits">Fruits</option>
                            <option value="Grains">Grains</option>
                            <option value="Legumes">Legumes</option>
                            <option value="Dairy">Dairy</option>
                            <option value="Livestock">Livestock</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* Stock Status */}
                    <div className="form-group">
                        <label htmlFor="stock">Stock Status</label>
                        <select
                            id="stock"
                            name="stock"
                            value={formData.stock}
                            onChange={handleChange}
                        >
                            <option value="In Stock">In Stock</option>
                            <option value="Limited">Limited</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>
                    </div>

                    {/* Location */}
                    <div className="form-group">
                        <label htmlFor="location">Location *</label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="e.g., Freetown"
                            className={errors.location ? 'error' : ''}
                        />
                        {errors.location && <span className="error-message">{errors.location}</span>}
                    </div>

                    {/* Image Upload */}
                    <div className="form-group full-width">
                        <label>Product Image</label>
                        <div
                            className={`image-upload-area ${isDragging ? 'dragging' : ''}`}
                            onClick={handleImageClick}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {productImage ? (
                                <div className="image-preview">
                                    <img src={productImage} alt="Product preview" />
                                    <div className="image-overlay">
                                        <span className="change-image-text">Click to change image</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="upload-placeholder">
                                    <span className="upload-icon">📷</span>
                                    <p className="upload-text">Click to upload or drag and drop</p>
                                    <p className="upload-hint">PNG, JPG, GIF up to 5MB</p>
                                </div>
                            )}
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group full-width">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your product, quality, farming methods, etc."
                            rows={4}
                            className={errors.description ? 'error' : ''}
                        />
                        {errors.description && <span className="error-message">{errors.description}</span>}
                    </div>
                </div>

                {/* Seller Info Display */}
                <div className="seller-info-display">
                    <h3>Seller Information</h3>
                    <p><strong>Name:</strong> {user?.name}</p>
                    <p><strong>Type:</strong> {user?.role}</p>
                </div>

                {/* Submit Buttons */}
                <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
                        Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                        📤 List Product
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ListProduct;
