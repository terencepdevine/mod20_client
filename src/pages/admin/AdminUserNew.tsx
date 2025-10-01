import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./AdminUserNew.scss";

const AdminUserNew: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== passwordConfirm) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:3000/api/v1/users/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          passwordConfirm,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create user");
      }

      const data = await response.json();
      const userId = data.data.user._id;

      // If admin role selected, update the user role
      if (role === "admin") {
        const token = localStorage.getItem("authToken");
        const updateResponse = await fetch(`http://127.0.0.1:3000/api/v1/users/${userId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({ role: "admin" }),
        });

        if (!updateResponse.ok) {
          toast.warning("User created but failed to set admin role");
        }
      }

      toast.success("User created successfully!");
      navigate("/admin/users");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create user");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-user-new">
      <div className="admin-user-new__header">
        <h1 className="admin-user-new__title">Create New User</h1>
      </div>

      <form onSubmit={handleSubmit} className="admin-user-new__form">
        <div className="admin-user-new__field">
          <label htmlFor="name" className="admin-user-new__label">
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="admin-user-new__input"
            required
            disabled={isLoading}
          />
        </div>

        <div className="admin-user-new__field">
          <label htmlFor="email" className="admin-user-new__label">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="admin-user-new__input"
            required
            disabled={isLoading}
          />
        </div>

        <div className="admin-user-new__field">
          <label htmlFor="password" className="admin-user-new__label">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="admin-user-new__input"
            required
            minLength={8}
            disabled={isLoading}
          />
          <small className="admin-user-new__hint">Minimum 8 characters</small>
        </div>

        <div className="admin-user-new__field">
          <label htmlFor="passwordConfirm" className="admin-user-new__label">
            Confirm Password
          </label>
          <input
            id="passwordConfirm"
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            className="admin-user-new__input"
            required
            disabled={isLoading}
          />
        </div>

        <div className="admin-user-new__field">
          <label htmlFor="role" className="admin-user-new__label">
            Role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as "user" | "admin")}
            className="admin-user-new__select"
            disabled={isLoading}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="admin-user-new__actions">
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="admin-user-new__button admin-user-new__button--secondary"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="admin-user-new__button admin-user-new__button--primary"
            disabled={isLoading}
          >
            {isLoading ? "Creating..." : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminUserNew;
