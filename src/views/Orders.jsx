import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { notification } from "../services/notificationService";
import CopyComponent from "../components/CopyComponent";
import { useModal } from "../components/GlobalModalProvider";
import ReusableTable from "../components/ReusableTable";

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

function OrderEditForm({ order, vouchers, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        userId: order.userId || "",
        totalSum: order.totalSum || "",
        status: order.status || "pending",
        shippingAddress: order.shippingAddress || "",
        billingAddress: order.billingAddress || "",
        voucherId: order.UserVoucher ? order.UserVoucher.voucherId : "",
        items: order.items ? order.items.map(item => {
            const variants = item.Product && item.Product.ProductVariants ? item.Product.ProductVariants : [];
            let currentVariantId = item.variantId || "";
            let currentPrice = Number(item.price) || 0;

            if (!currentVariantId && variants.length === 1) {
                currentVariantId = variants[0].id;
                currentPrice = Number(variants[0].price);
            }

            return {
                ...item,
                productName: item.Product ? item.Product.name : "Produs necunoscut",
                variantId: currentVariantId,
                price: Number(currentPrice),
                variants: variants
            };
        }) : []
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchingIndex, setSearchingIndex] = useState(null);
    const debouncedSearchTerm = useDebounce(searchTerm, 400);

    useEffect(() => {
        if (debouncedSearchTerm && searchingIndex !== null) {
            setIsSearching(true);
            api.get(`/api/admin/searchProducts/search?q=${debouncedSearchTerm}`, {}, true)
                .then(res => {
                    const data = res.data?.data || res.data || res;
                    setSuggestions(Array.isArray(data) ? data : []);
                })
                .catch(err => console.error("Search error:", err))
                .finally(() => setIsSearching(false));
        } else {
            setSuggestions([]);
        }
    }, [debouncedSearchTerm, searchingIndex]);

    const calculateTotal = (items, voucherId) => {
        let subtotal = items.reduce((sum, item) => {
            return sum + (Number(item.price) * Number(item.quantity));
        }, 0);

        if (!voucherId) return Math.round(subtotal * 100) / 100;

        const selectedVoucher = vouchers.find(v => v.id === voucherId);
        if (!selectedVoucher) return Math.round(subtotal * 100) / 100;

        let finalTotal = subtotal;
        const voucherSum = Number(selectedVoucher.sum);

        if (selectedVoucher.percent) {
            const discountAmount = subtotal * (voucherSum / 100);
            finalTotal = subtotal - discountAmount;
        } else {
            finalTotal = subtotal - voucherSum;
        }

        return Math.max(0, Math.round(finalTotal * 100) / 100);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleVoucherChange = (e) => {
        const newVoucherId = e.target.value;
        const newTotal = calculateTotal(formData.items, newVoucherId);
        setFormData((prev) => ({ ...prev, voucherId: newVoucherId, totalSum: newTotal }));
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;
        const newTotal = calculateTotal(newItems, formData.voucherId);
        setFormData((prev) => ({ ...prev, items: newItems, totalSum: newTotal }));
    };

    const handleRemoveItem = (index) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        const newTotal = calculateTotal(newItems, formData.voucherId);
        setFormData((prev) => ({ ...prev, items: newItems, totalSum: newTotal }));
    };

    const handleAddItem = () => {
        const newItems = [...formData.items, { productId: "", variantId: "", productName: "", quantity: 1, price: 0, variants: [] }];
        setFormData((prev) => ({ ...prev, items: newItems }));
    };

    const handleSearchChange = (e, index) => {
        setSearchTerm(e.target.value);
        setSearchingIndex(index);
    };

    const handleSelectProduct = async (index, product) => {
        try {
            setSearchingIndex(null);
            setSearchTerm("");

            const res = await api.get(`/api/admin/product/${product.id}`, {}, true);
            const fullProduct = res.data?.data || res.data || res;

            const productVariants = fullProduct.variants || [];
            let autoVariantId = "";
            let autoPrice = 0;

            if (productVariants.length === 1) {
                autoVariantId = productVariants[0].id;
                autoPrice = Number(productVariants[0].price);
            }

            const newItems = [...formData.items];
            newItems[index] = {
                ...newItems[index],
                productId: fullProduct.id,
                productName: fullProduct.name,
                variants: productVariants,
                variantId: autoVariantId,
                price: autoPrice,
                quantity: 1
            };

            const newTotal = calculateTotal(newItems, formData.voucherId);
            setFormData((prev) => ({ ...prev, items: newItems, totalSum: newTotal }));
        } catch (err) {
            notification.error("Nu am putut prelua detaliile produsului.");
        }
    };

    const handleVariantChange = (index, variantId) => {
        const newItems = [...formData.items];
        const selectedVariant = newItems[index].variants.find(v => v.id === variantId);

        newItems[index].variantId = variantId;
        newItems[index].price = selectedVariant ? Number(selectedVariant.price) : 0;

        const newTotal = calculateTotal(newItems, formData.voucherId);
        setFormData((prev) => ({ ...prev, items: newItems, totalSum: newTotal }));
    };

    const handleClearProduct = (index) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], productId: "", variantId: "", productName: "", price: 0, variants: [] };
        const newTotal = calculateTotal(newItems, formData.voucherId);
        setFormData((prev) => ({ ...prev, items: newItems, totalSum: newTotal }));
    };

    const submitForm = (e) => {
        e.preventDefault();
        const validItems = formData.items.filter(item => item.productId.trim() !== "");
        const itemsToSend = validItems.map(({ productName, variants, Product, ...rest }) => {
            return {
                ...rest,
                variantId: rest.variantId === "" ? null : rest.variantId
            };
        });

        const dataToSend = {
            ...formData,
            items: itemsToSend,
            voucherId: formData.voucherId === "" ? null : formData.voucherId,
        };

        onSave(dataToSend);
    };

    return (
        <div>
            <p className="subtitle" style={{ marginBottom: "20px", fontSize: "1.2rem", fontWeight: "bold" }}>
                Edit Order: {order.id.split('-')[0]}
            </p>

            <form onSubmit={submitForm} className="container-clear" style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div className="input-group">
                    <p>Customer User ID:</p>
                    <input type="text" name="userId" value={formData.userId} onChange={handleChange} />
                </div>

                <div className="input-group">
                    <p>Voucher:</p>
                    <select name="voucherId" value={formData.voucherId || ""} onChange={handleVoucherChange}>
                        <option value="">-- No Voucher --</option>
                        {vouchers.map((v) => (
                            <option key={v.id} value={v.id}>
                                {v.code} ({v.percent ? `${v.sum}%` : `${v.sum}`} off)
                            </option>
                        ))}
                    </select>
                </div>

                <div className="input-group">
                    <p>Status:</p>
                    <select name="status" value={formData.status} onChange={handleChange}>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                <div className="input-group">
                    <p>Shipping Address:</p>
                    <input type="text" name="shippingAddress" value={formData.shippingAddress} onChange={handleChange} />
                </div>

                <div className="input-group">
                    <p>Billing Address:</p>
                    <input type="text" name="billingAddress" value={formData.billingAddress} onChange={handleChange} />
                </div>

                <div className="input-group">
                    <p>Total Sum (Auto-calculated):</p>
                    <input type="number" name="totalSum" value={formData.totalSum} readOnly style={{ backgroundColor: '#f0f0f0', fontWeight: 'bold' }} />
                </div>

                <div className="input-group input-region">
                    <div className="input-span" style={{ justifyContent: 'space-between', marginBottom: '15px' }}>
                        <p className="subtitle" style={{ textAlign: 'left', margin: 0 }}>Order Items</p>
                        <button type="button" onClick={handleAddItem} className="modal-btn modal-btn-primary" style={{ flex: 0, padding: '5px 15px' }}>+ Add Product</button>
                    </div>

                    {formData.items.length === 0 && <p>No items in this order.</p>}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
                        {formData.items.map((item, index) => (
                            <div key={index} style={{
                                border: '1px solid #cce5ff',
                                borderRadius: '8px',
                                padding: '15px',
                                backgroundColor: '#f8fbff'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                    <strong style={{ color: '#004085' }}>Item #{index + 1}</strong>
                                    <button type="button" onClick={() => handleRemoveItem(index)} className="delete-btn" style={{ padding: '5px 10px', borderRadius: '5px' }}>
                                        Remove
                                    </button>
                                </div>

                                <div className="input-group" style={{ position: 'relative', marginBottom: '15px' }}>
                                    <p>Product:</p>
                                    {item.productId ? (
                                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                            <div style={{
                                                padding: '10px',
                                                backgroundColor: '#e0f7fa',
                                                borderRadius: '5px',
                                                flex: 1,
                                                border: '1px solid #b2ebf2',
                                                fontWeight: 'bold',
                                                fontSize: '0.9rem',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}>
                                                {item.productName || "Produs selectat"}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleClearProduct(index)}
                                                style={{ padding: '10px 15px', backgroundColor: '#ff4d4d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                                            >
                                                X
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <input
                                                type="text"
                                                placeholder="Caută nume produs..."
                                                onChange={(e) => handleSearchChange(e, index)}
                                            />
                                            {isSearching && searchingIndex === index && <small>Se caută...</small>}

                                            {searchingIndex === index && suggestions.length > 0 && (
                                                <ul style={{
                                                    position: 'absolute', top: '100%', left: 0, right: 0,
                                                    backgroundColor: 'white', border: '1px solid #ccc',
                                                    listStyle: 'none', padding: 0, margin: 0, zIndex: 10,
                                                    maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                                }}>
                                                    {suggestions.map((prod) => (
                                                        <li
                                                            key={prod.id}
                                                            onClick={() => handleSelectProduct(index, prod)}
                                                            style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                        >
                                                            <strong>{prod.name}</strong>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </>
                                    )}
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    {item.productId && (
                                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                            <p>Variant:</p>
                                            <select
                                                value={item.variantId || ""}
                                                onChange={(e) => handleVariantChange(index, e.target.value)}
                                            >
                                                <option value="">-- Select Variant --</option>
                                                {item.variants?.map((variant) => (
                                                    <option key={variant.id} value={variant.id}>
                                                        {variant.sku || Object.values(variant.combinations || {}).join(" / ")} - ${variant.price}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    <div className="input-group">
                                        <p>Qty:</p>
                                        <input type="number" min="1" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} />
                                    </div>

                                    <div className="input-group">
                                        <p>Price:</p>
                                        <input type="number" step="0.01" value={item.price} readOnly style={{ backgroundColor: '#f9f9f9' }} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="modal-btn-group">
                    <button type="submit" className="modal-btn modal-btn-primary">Save Changes</button>
                    <button type="button" onClick={onCancel} className="modal-btn modal-btn-secondary">Cancel</button>
                </div>
            </form>
        </div>
    );
}

export default function Orders() {
    const { openModal, closeModal } = useModal();

    const [orders, setOrders] = useState([]);
    const [vouchers, setVouchers] = useState([]);
    const [isFetching, setIsFetching] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState("");

    const fetchData = async () => {
        try {
            setIsFetching(true);
            setErrorMessage("");

            const [ordersRes, vouchersRes] = await Promise.all([
                api.get("/api/admin/orders", {}, true),
                api.get("/api/admin/vouchers", {}, true)
            ]);

            const ordersData = ordersRes.data?.data || ordersRes.data || ordersRes;
            const vouchersData = vouchersRes.data?.data || vouchersRes.data || vouchersRes;

            setOrders(Array.isArray(ordersData) ? ordersData : []);
            setVouchers(Array.isArray(vouchersData) ? vouchersData : []);
        } catch (e) {
            setErrorMessage(e.message || "Failed to fetch data.");
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const startEdit = (order) => {
        setEditingOrder(order);
        setErrorMessage("");
        setIsSuccess("");

        openModal(
            <OrderEditForm
                order={order}
                vouchers={vouchers}
                onSave={handleEditSubmit}
                onCancel={closeModal}
            />
        );
    };

    const handleEditSubmit = async (dataToSend) => {
        console.log(dataToSend, 'datatosend')

        try {
            setIsLoading(true);
            const response = await api.put(`/api/admin/editOrder/${editingOrder.id}`, dataToSend, {}, true);
            if (response) {
                notification.success("Order updated successfully");
                closeModal();
                setEditingOrder(null);
                fetchData();
            }
        } catch (e) {
            console.error("[editOrder] request failed:", e);
            console.error("[editOrder] payload:", dataToSend);
            console.error("[editOrder] orderId:", editingOrder?.id);
            setErrorMessage(e?.message || e?.toString?.() || "Failed to update order.");
            notification.error(e?.message || "Failed to update order");
            setErrorMessage(e.message || "Failed to update order.");
            notification.error("Failed to update order");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteOrder = async (orderId) => {
        const isConfirmed = window.confirm("Are you sure you want to delete this order?");
        if (!isConfirmed) return;

        try {
            setIsLoading(true);
            setErrorMessage("");
            setIsSuccess("");

            const response = await api.delete(`/api/admin/deleteOrder/${orderId}`, {}, true);

            if (response) {
                setIsSuccess("Order deleted successfully!");
                fetchData();
            }
        } catch (e) {
            setErrorMessage(e.message || "Failed to delete order.");
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleString();
    };

    const columns = [
        {
            header: "Id",
            render: (order) => (
                <CopyComponent>
                    <div className="tableId">{order.id}</div>
                </CopyComponent>
            )
        },
        { header: "Date", render: (order) => formatDate(order.createdAt) },
        { header: "Customer", render: (order) => order.User ? order.User.email : order.userId },
        { header: "Total", render: (order) => `$${Number(order.totalSum).toFixed(2)}` },
        { header: "Status", accessor: "status" },
        { header: "Shipping", render: (order) => order.shippingAddress || "N/A" },
        { header: "Billing", render: (order) => order.billingAddress || "N/A" },
        { header: "Items", render: (order) => order.items?.map((item) => `${item.quantity}x`).join(", ") || "N/A" },
        { header: "Voucher", render: (order) => order.UserVoucher ? order.UserVoucher.code : "None" },
        {
            header: "Actions",
            render: (order) => (
                <div className="table-actions">
                    <button onClick={() => startEdit(order)}>Edit</button>
                    <button onClick={() => handleDeleteOrder(order.id)} disabled={isLoading} className="delete-btn">Delete</button>
                </div>
            )
        }
    ];

    return (
        <main className="users">
            <div className="users-header">
                <p className="subtitle">Orders</p>
                <button onClick={fetchData} disabled={isFetching || isLoading}>
                    Refresh Orders
                </button>
            </div>

            {errorMessage && !editingOrder && <p className="form-error">{errorMessage}</p>}
            {isSuccess && <p className="form-success">{isSuccess}</p>}

            <div className="item-list container-clear">
                {isFetching ? (
                    <Loading size="md" />
                ) : (
                    <ReusableTable
                        columns={columns}
                        data={orders}
                        emptyMessage="No orders found."
                    />
                )}
            </div>
        </main>
    );
}