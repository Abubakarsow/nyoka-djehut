import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  seller: string;
  sellerType: 'Farmer' | 'Trader';
  image: string;
  location: string;
  stock: string;
}

const MarketWidget: React.FC = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, []);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="widget market-widget">
      <h3>🛒 Marketplace</h3>

      {selectedProduct ? (
        <div className="product-detail">
          <button className="back-btn" onClick={() => setSelectedProduct(null)}>← Back</button>
          <img
            src={selectedProduct.image.startsWith('http') ? selectedProduct.image : selectedProduct.image}
            alt={selectedProduct.name}
            className="product-detail-image"
          />
          <h4>{selectedProduct.name}</h4>
          <p className="product-price">Le {selectedProduct.price}/{selectedProduct.unit}</p>
          <div className="product-info">
            <p><strong>Seller:</strong> {selectedProduct.seller} ({selectedProduct.sellerType})</p>
            <p><strong>Location:</strong> {selectedProduct.location}</p>
            <p><strong>Status:</strong> <span className="stock-badge">{selectedProduct.stock}</span></p>
          </div>
          <button
            className="action-btn"
            onClick={() => navigate(`/product/${selectedProduct.id}`, { state: { product: selectedProduct } })}
          >
            Contact Seller
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => setSelectedProduct(product)}
            >
              <img
                src={product.image.startsWith('http') ? product.image : product.image}
                alt={product.name}
                className="product-image"
              />
              <div className="product-content">
                <h4>{product.name}</h4>
                <p className="price">Le {product.price}/{product.unit}</p>
                <p className="seller">By {product.seller}</p>
                <span className={`badge ${product.sellerType.toLowerCase()} `}>
                  {product.sellerType}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        className="action-btn secondary"
        style={{ marginTop: '1rem', width: '100%' }}
        onClick={() => navigate('/list-product')}
      >
        + List Your Product
      </button>
    </div>
  );
};

export default MarketWidget;
