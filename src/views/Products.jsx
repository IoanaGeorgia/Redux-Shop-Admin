import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import CopyComponent from "../components/CopyComponent";
import { useNavigate } from "react-router-dom";
import ReusableTable from "../components/ReusableTable";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState("");

  const navigate = useNavigate();

  const fetchProducts = async () => {
    try {
      setIsFetching(true);
      const response = await api.get("/api/admin/getAllProducts");
      const data = response.data || response;
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (e) {
      setErrorMessage(e.message || "Failed to fetch products.");
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteProduct = async (productId) => {
    const isConfirmed = window.confirm("Are you sure you want to delete this product?");
    if (!isConfirmed) return;

    try {
      setIsLoading(true);
      setErrorMessage(""); 
      setIsSuccess("");

      const response = await api.delete(`/api/admin/deleteProduct/${productId}`);

      if (response) {
        setIsSuccess("Product deleted successfully!");
        if (editingProduct && editingProduct.id === productId) {
          setEditingProduct(null);
        }
        fetchProducts();
      }
    } catch (e) {
      setErrorMessage(e.message || "Failed to delete product.");
    } finally {
      setIsLoading(false);
    }
  };

  const addProductRedirect = () => {
    navigate('/addProduct');
  };

  const goToEdit = (id) => {
    navigate(`/editProduct/${id}`);
  };

  const columns = [
    { 
      header: "Id", 
      render: (product) => (
        <CopyComponent>
          <div className="tableId">{product.id}</div>
        </CopyComponent>
      ) 
    },
    { header: "Name", accessor: "name" },
    { header: "Description", accessor: "description" },
    { header: "Price", accessor: "price" },
    { 
      header: "Image", 
      render: (product) => (
        product.image ? <img className="tableImage" width="150px" src={product.image} alt={product.name} /> : "false"
      ) 
    },
    { 
      header: "Top product", 
      render: (product) => product.topProduct ? "true" : "false" 
    },
    { 
      header: "Available", 
      render: (product) => product.isAvalilable ? "true" : "false" 
    },
    { 
      header: "Combinations", 
      render: (product) => product.hasCombinations ? "true" : "false" 
    },
    {
      header: "Actions",
      render: (product) => (
        <div className="table-actions">
          <button onClick={() => goToEdit(product.id)}>Edit</button>
          <button
            onClick={() => handleDeleteProduct(product.id)}
            disabled={isLoading}
            className="delete-btn"
          >
            Delete
          </button>
        </div>
      )
    }
  ];

  return (
    <main className="products">
      <div className="products-header">
        <p className="subtitle">Products</p>
        <button onClick={addProductRedirect}>Add Product</button>
      </div>

      {errorMessage && <p className="form-error">{errorMessage}</p>}
      {isSuccess && <p className="form-success">{isSuccess}</p>}

      <div className="item-list container-clear">
        {isFetching ? (
          <Loading size="md" />
        ) : (
          <ReusableTable 
            columns={columns} 
            data={products} 
            emptyMessage="No products found." 
          />
        )}
      </div>
    </main>
  );
}