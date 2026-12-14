import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import CopyComponent from "../components/CopyComponent";
import { useModal } from "../components/GlobalModalProvider";
import ReusableTable from "../components/ReusableTable";

export default function Contacts() {
    const { openModal, closeModal } = useModal();
    
    const [contacts, setContacts] = useState([]);
    const [isFetching, setIsFetching] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState("");

    const fetchData = async () => {
        try {
            setIsFetching(true);
            setErrorMessage("");
            setIsSuccess("");

            const res = await api.get("/api/admin/getContactSubmissions", {}, true);
            const data = res.data?.data || res.data || res;

            setContacts(data);
        } catch (e) {
            setErrorMessage(e.message || "Failed to fetch contacts.");
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const openViewModal = (contact) => {
        openModal(
            <div>
                <p className="subtitle">
                    Message from: {contact.name}
                </p>

                <div className="container">
                    <div className="input-group">
                        <p>Email:</p>
                        <input 
                            type="text" 
                            value={contact.email} 
                            readOnly 
                        />
                    </div>

                    <div className="input-group">
                        <p>Date:</p>
                        <input 
                            type="text" 
                            value={new Date(contact.createdAt).toLocaleString()} 
                            readOnly 
                        />
                    </div>

                    <div className="input-group">
                        <p>Full Message:</p>
                        <textarea
                            value={contact.message}
                            readOnly
                            rows="6"
                           
                        />
                    </div>

                    <div className="modal-btn-group">
                        <button type="button" onClick={closeModal} className="modal-btn modal-btn-primary">
                            Close Message
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const handleDeleteContact = async (contactId) => {
        const isConfirmed = window.confirm("Are you sure you want to delete this message?");
        if (!isConfirmed) return;

        try {
            setIsLoading(true);
            setErrorMessage("");
            setIsSuccess("");

            const response = await api.delete(`/api/admin/deleteContactSubmission/${contactId}`, {}, {}, true);

            if (response) {
                setIsSuccess("Message deleted successfully!");
                setContacts((prevContacts) => prevContacts.filter((c) => c.id !== contactId));
            }
        } catch (e) {
            setErrorMessage(e.message || "Failed to delete message.");
        } finally {
            setIsLoading(false);
        }
    };

    const columns = [
        { 
            header: "Id", 
            render: (contact) => (
                <CopyComponent>
                    <div className="tableId">{contact.id}</div>
                </CopyComponent>
            ) 
        },
        { 
            header: "Name", 
            render: (contact) => <strong>{contact.name}</strong> 
        },
        { header: "Email", accessor: "email" },
        { 
            header: "Message Snippet", 
            render: (contact) => contact.message && contact.message.length > 40
                ? `${contact.message.substring(0, 40)}...`
                : contact.message
        },
        { 
            header: "Date", 
            render: (contact) => contact.createdAt 
                ? new Date(contact.createdAt).toLocaleString() 
                : "N/A"
        },
        {
            header: "Actions",
            render: (contact) => (
                <div className="table-actions">
                    <button 
                        onClick={() => openViewModal(contact)}
                    >
                        View
                    </button>
                    <button 
                        onClick={() => handleDeleteContact(contact.id)} 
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
                <p className="subtitle">Contact Messages</p>
                <button onClick={fetchData} disabled={isFetching || isLoading}>
                    Refresh
                </button>
            </div>

            {errorMessage && <p className="form-error">{errorMessage}</p>}
            {isSuccess && <p className="form-success">{isSuccess}</p>}

            <div className="item-list container-clear">
                {isFetching ? (
                    <Loading size="md" />
                ) : (
                    <ReusableTable 
                        columns={columns} 
                        data={contacts} 
                        emptyMessage="No contact messages found." 
                    />
                )}
            </div>
        </main>
    );
}