import { useState, useEffect, useRef } from "react";
import Loading from "../components/Loading";
import { api } from "../services/apiService";
import { notification } from "../services/notificationService";
import CopyComponent from "../components/CopyComponent";
import { useModal } from "../components/GlobalModalProvider";
import ReusableTable from "../components/ReusableTable";
import ReusableForm from "../components/ReusableForm";

export default function Users() {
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
      const response = await api.get("/api/admin/allUsers");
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
    { name: "username", label: "Username", type: "text", placeholder: "Add username" },
    { name: "email", label: "Email", type: "email", placeholder: "Add your email address" },
    {
      name: "termsAccepted",
      label: "Terms Accepted",
      type: "select",
      options: [
        { value: "true", label: "Yes" },
        { value: "false", label: "No" },
      ],
    },
    { name: "password", label: "Password", type: "password", placeholder: "Add password" },
  ];

  const createUser = async (data) => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      setIsSuccess("");

      const payload = {
        ...data,
        termsAccepted: data.termsAccepted === true || data.termsAccepted === "true",
      };

      const response = await api.post(`/api/admin/createUser`, payload, {}, true);
      const computedData = response.data || response;

      if (computedData) {
        notification.success("User created successfully!");
        closeModal();
        fetchUsers();
      } else {
        setErrorMessage("An error has occurred. Please try again.");
        notification.error("Failed to create user");
      }
    } catch (e) {
      setErrorMessage(e.message || "An error has occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (data, userId) => {
    const targetId = userId || editingUserRef.current?.id || editingUser?.id;
    console.log(data, targetId, "oh?");

    if (!targetId) {
      console.error("Missing user ID for edit");
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");
      console.log("eh?");

      const payload = {
        ...data,
        termsAccepted: data.termsAccepted === true || data.termsAccepted === "true",
      };
      if (!payload.password) {
        delete payload.password;
      }

      const response = await api.put(
        `/api/admin/editUser/${targetId}`,
        payload,
        {},
        true
      );

      console.log(response, "bruh");
      if (response) {
        notification.success("User updated successfully");
        closeModal();
        setEditingUser(null);
        editingUserRef.current = null;
        fetchUsers();
      }
    } catch (e) {
      console.log("eeeh?", e);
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
        title="Add User"
        fields={userFormFields}
        initialData={{ username: "", email: "", password: "", termsAccepted: "false" }}
        onSubmit={createUser}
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
        initialData={{
          ...user,
          password: "",
          termsAccepted: user.termsAccepted ? "true" : "false",
        }}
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

      const response = await api.delete(`/api/admin/deleteUser/${userId}`);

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
      header: "Id",
      render: (user) => (
        <CopyComponent>
          <div className="tableId">{user.id}</div>
        </CopyComponent>
      ),
    },
    { header: "Username", accessor: "username" },
    { header: "Email", accessor: "email" },
    {
      header: "Terms accepted",
      render: (user) => (user.termsAccepted ? "true" : "false"),
    },
    {
      header: "Orders",
      render: (user) => user.orders?.length || 0,
    },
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
    <main className="users">
      <div className="users-header">
        <p className="subtitle">Users</p>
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