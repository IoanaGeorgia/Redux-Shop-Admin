import { useState, useEffect, useRef } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { notification } from "../services/notificationService";
import { useModal } from "../components/GlobalModalProvider";
import ReusableTable from "../components/ReusableTable";
import ReusableForm from "../components/ReusableForm";

export default function BackendUsers() {
  const { openModal, closeModal } = useModal();

  const [users, setUsers] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const editingUserRef = useRef(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState("");

  const fetchUsers = async () => {
    try {
      setIsFetching(true);
      const response = await api.get("/api/admin/backendUsers");
      const data = response.data || response;
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (e) {
      setErrorMessage(e.message || "Failed to fetch users.");
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const userFormFields = [
    { name: "firstName", label: "First Name", type: "text", placeholder: "Add your first name" },
    { name: "lastName", label: "Last Name", type: "text", placeholder: "Add your last name" },
    { name: "email", label: "Email", type: "email", placeholder: "Add your email address" },
    { name: "phone", label: "Phone", type: "text", placeholder: "Add your phone number" },
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [
        { value: "admin", label: "Admin" },
        { value: "manager", label: "Manager" },
        { value: "support", label: "Support" },
      ],
    },
    { name: "password", label: "Password", type: "password", placeholder: "Add password" },
  ];

  const createBackendUser = async (data) => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      setIsSuccess("");

      const response = await api.post(`/api/admin/createBackendUser`, data, {}, true);
      const computedData = response.data || response;

      if (computedData) {
        notification.success("Backend user created successfully!");
        closeModal();
        fetchUsers();
      } else {
        setErrorMessage("An error has occurred. Please try again.");
        notification.error("Failed to create backend user");
      }
    } catch (e) {
      setErrorMessage(e.message || "An error has occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (data, userId) => {
    const targetId = userId || editingUserRef.current?.id || editingUser?.id;
    if (!targetId) {
      console.error("Missing backend user ID for edit");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const payload = { ...data };
      if (!payload.password) {
        delete payload.password;
      }

      const response = await api.put(
        `/api/admin/editBackendUser/${targetId}`,
        payload,
        {},
        true
      );

      if (response) {
        notification.success("User updated successfully");
        closeModal();
        setEditingUser(null);
        editingUserRef.current = null;
        fetchUsers();
      }
    } catch (e) {
      setErrorMessage(e.message || "Failed to update user.");
      notification.error("Failed to update user");
    } finally {
      setIsLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingUser(null);
    editingUserRef.current = null;
    setErrorMessage("");
    setIsSuccess("");

    openModal(
      <ReusableForm
        title="Add Backend User"
        fields={userFormFields}
        initialData={{
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          role: "admin",
          password: "",
        }}
        onSubmit={createBackendUser}
        onCancel={closeModal}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />
    );
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    editingUserRef.current = user;
    setErrorMessage("");
    setIsSuccess("");

    openModal(
      <ReusableForm
        title={`Edit User: ${user.email}`}
        fields={userFormFields}
        initialData={{ ...user, password: "" }}
        onSubmit={(data) => handleEditSubmit(data, user.id)}
        onCancel={closeModal}
        isLoading={isLoading}
        errorMessage={errorMessage}
      />
    );
  };

  const handleDeleteUser = async (userId) => {
    const isConfirmed = window.confirm("Are you sure you want to delete this user?");
    if (!isConfirmed) return;

    try {
      setIsLoading(true);
      setErrorMessage("");
      setIsSuccess("");

      const response = await api.delete(`/api/admin/deleteBackendUser/${userId}`);

      if (response) {
        setIsSuccess("User deleted successfully!");
        if (editingUserRef.current?.id === userId) {
          setEditingUser(null);
          editingUserRef.current = null;
        }
        fetchUsers();
      }
    } catch (e) {
      setErrorMessage(e.message || "Failed to delete user.");
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    {
      header: "Name",
      render: (user) => `${user.firstName} ${user.lastName}`,
    },
    { header: "Email", accessor: "email" },
    { header: "Phone", accessor: "phone" },
    { header: "Role", accessor: "role" },
    {
      header: "Actions",
      render: (user) => (
        <div className="table-actions">
          <button onClick={() => openEditModal(user)}>Edit</button>
          <button
            onClick={() => handleDeleteUser(user.id)}
            disabled={isLoading}
            className="delete-btn"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <main className="backend-users">
      <div className="users-header">
        <p className="subtitle">Backend Users</p>
        <button onClick={openAddModal}>Add User</button>
      </div>

      {errorMessage && !editingUser && <p className="form-error">{errorMessage}</p>}
      {isSuccess && <p className="form-success">{isSuccess}</p>}

      <div className="item-list container-clear">
        {isFetching ? (
          <Loading size="md" />
        ) : (
          <ReusableTable
            columns={columns}
            data={users}
            emptyMessage="No users found."
          />
        )}
      </div>
    </main>
  );
}