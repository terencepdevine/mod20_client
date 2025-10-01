import React from "react";
import { useNavigate } from "react-router-dom";
import "./AdminUsers.scss";

const AdminUsers: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="admin-users">
      <div className="admin-users__header">
        <h1 className="admin-users__title">Users</h1>
        <button
          onClick={() => navigate("/admin/users/new")}
          className="admin-users__button"
        >
          Create New User
        </button>
      </div>

      <div className="admin-users__content">
        <p className="admin-users__message">
          Click "Create New User" to add a new user to the system.
        </p>
      </div>
    </div>
  );
};

export default AdminUsers;
