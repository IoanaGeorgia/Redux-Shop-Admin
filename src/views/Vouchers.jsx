import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { notification } from "../services/notificationService";
import CopyComponent from "../components/CopyComponent";
import { useModal } from "../components/GlobalModalProvider";
import ReusableTable from "../components/ReusableTable";
import ReusableForm from "../components/ReusableForm";

const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split('T')[0];
};

const yesNoOptions = [
    { value: "true", label: "Yes" },
    { value: "false", label: "No" }
];

export default function Vouchers() {
    const { openModal, closeModal } = useModal();

    const [vouchers, setVouchers] = useState([]);
    const [isFetching, setIsFetching] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState("");

    const fetchData = async () => {
        try {
            setIsFetching(true);
            setErrorMessage("");

            const vouchersRes = await api.get("/api/admin/vouchers", {}, true);
            const vouchersData = vouchersRes.data?.data || vouchersRes.data || vouchersRes;

            setVouchers(vouchersData);
        } catch (e) {
            setErrorMessage(e.message || "Failed to fetch vouchers.");
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const voucherFields = [
        { name: "code", label: "Voucher Code", type: "text" },
        { name: "sum", label: "Discount Value (Sum)", type: "number", step: "0.01" },
        { name: "percent", label: "Is Percentage (%)?", type: "select", options: yesNoOptions },
        { name: "expirationDate", label: "Expiration Date", type: "date" },
        { name: "active", label: "Is Active?", type: "select", options: yesNoOptions }
    ];

    const openAddModal = () => {
        setErrorMessage("");
        setIsSuccess("");

        openModal(
            <ReusableForm
                title="Add New Voucher"
                fields={voucherFields}
                initialData={{
                    code: "",
                    sum: 0,
                    percent: "false",
                    expirationDate: "",
                    active: "true"
                }}
                onSubmit={handleCreateSubmit}
                onCancel={closeModal}
                isLoading={isLoading}
                errorMessage={errorMessage}
                submitLabel="Create Voucher"
            />
        );
    };

    const openEditModal = (voucher) => {
        setErrorMessage("");
        setIsSuccess("");

        openModal(
            <ReusableForm
                title={`Edit Voucher: ${voucher.code}`}
                fields={voucherFields}
                initialData={{
                    code: voucher.code || "",
                    sum: voucher.sum || 0,
                    percent: voucher.percent ? "true" : "false",
                    expirationDate: formatDateForInput(voucher.expirationDate),
                    active: voucher.active ? "true" : "false"
                }}
                onSubmit={(data) => handleEditSubmit(data, voucher.id)}
                onCancel={closeModal}
                isLoading={isLoading}
                errorMessage={errorMessage}
            />
        );
    };

    const normalizeVoucherPayload = (formData) => ({
        ...formData,
        sum: Number(formData.sum),
        percent: formData.percent === true || formData.percent === "true",
        active: formData.active === true || formData.active === "true"
    });

    const handleCreateSubmit = async (formData) => {
        try {
            setIsLoading(true);
            const dataToSend = normalizeVoucherPayload(formData);

            const response = await api.post("/api/admin/createVoucher", dataToSend, {}, true);
            if (response) {
                notification.success("Voucher created successfully");
                closeModal();
                fetchData();
            }
        } catch (e) {
            setErrorMessage(e.message || "Failed to create voucher.");
            notification.error("Failed to create voucher");
        } finally {
            setIsLoading(false);
        }
    };

    const handleEditSubmit = async (formData, voucherId) => {
        try {
            setIsLoading(true);
            const dataToSend = normalizeVoucherPayload(formData);

            const response = await api.put(`/api/admin/editVoucher/${voucherId}`, dataToSend, {}, true);
            if (response) {
                notification.success("Voucher updated successfully");
                closeModal();
                fetchData();
            }
        } catch (e) {
            setErrorMessage(e.message || "Failed to update voucher.");
            notification.error("Failed to update voucher");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteVoucher = async (voucherId) => {
        const isConfirmed = window.confirm("Are you sure you want to delete this voucher?");
        if (!isConfirmed) return;

        try {
            setIsLoading(true);
            setErrorMessage("");
            setIsSuccess("");

            const response = await api.delete(`/api/admin/deleteVoucher/${voucherId}`, {}, {}, true);

            if (response) {
                setIsSuccess("Voucher deleted successfully!");
                fetchData();
            }
        } catch (e) {
            setErrorMessage(e.message || "Failed to delete voucher.");
        } finally {
            setIsLoading(false);
        }
    };

    const columns = [
        {
            header: "Id",
            render: (voucher) => (
                <CopyComponent>
                    <div className="tableId">{voucher.id}</div>
                </CopyComponent>
            )
        },
        { header: "Code", render: (v) => <strong>{v.code}</strong> },
        {
            header: "Discount",
            render: (v) => v.percent ? `${v.sum}%` : `$${Number(v.sum).toFixed(2)}`
        },
        {
            header: "Type",
            render: (v) => v.percent ? "Percentage" : "Fixed Amount"
        },
        {
            header: "Expiration Date",
            render: (v) => v.expirationDate ? new Date(v.expirationDate).toLocaleDateString() : "N/A"
        },
        {
            header: "Status",
            render: (v) => (
                <span style={{ color: v.active ? '#28a745' : '#dc3545', fontWeight: 'bold' }}>
                    {v.active ? "Active" : "Inactive"}
                </span>
            )
        },
        {
            header: "Created At",
            render: (v) => v.createdAt ? new Date(v.createdAt).toLocaleString() : "N/A"
        },
        {
            header: "Updated At",
            render: (v) => v.updatedAt ? new Date(v.updatedAt).toLocaleString() : "N/A"
        },
        {
            header: "Actions",
            render: (voucher) => (
                <div className="table-actions">
                    <button onClick={() => openEditModal(voucher)}>Edit</button>
                    <button
                        onClick={() => handleDeleteVoucher(voucher.id)}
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
        <main className="users">
            <div className="users-header">
                <p className="subtitle">Vouchers</p>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="smallButton" onClick={openAddModal} disabled={isFetching || isLoading}>
                        + Add Voucher
                    </button>
                    <button  className="smallButton" onClick={fetchData} disabled={isFetching || isLoading}>
                        Refresh
                    </button>
                </div>
            </div>

            {errorMessage && <p className="form-error">{errorMessage}</p>}
            {isSuccess && <p className="form-success">{isSuccess}</p>}

            <div className="item-list container-clear">
                {isFetching ? (
                    <Loading size="md" />
                ) : (
                    <ReusableTable
                        columns={columns}
                        data={vouchers}
                        emptyMessage="No vouchers found."
                    />
                )}
            </div>
        </main>
    );
}