import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "./CreateAccount.scss";

const CreateAccount: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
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
        throw new Error(errorData.message || "Failed to create account");
      }

      toast.success("Account created successfully! You can now log in.");
      navigate("/admin");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-account">
      <div className="create-account__container">
        <h1 className="create-account__title">Create Account</h1>
        <p className="create-account__subtitle">
          Sign up to get started with MOD20
        </p>

        <form onSubmit={handleSubmit} className="create-account__form">
          <div className="create-account__field">
            <label htmlFor="name" className="create-account__label">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="create-account__input"
              required
              disabled={isLoading}
              placeholder="Your full name"
            />
          </div>

          <div className="create-account__field">
            <label htmlFor="email" className="create-account__label">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="create-account__input"
              required
              disabled={isLoading}
              placeholder="your@email.com"
            />
          </div>

          <div className="create-account__field">
            <label htmlFor="password" className="create-account__label">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="create-account__input"
              required
              minLength={8}
              disabled={isLoading}
              placeholder="Minimum 8 characters"
            />
          </div>

          <div className="create-account__field">
            <label htmlFor="passwordConfirm" className="create-account__label">
              Confirm Password
            </label>
            <input
              id="passwordConfirm"
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="create-account__input"
              required
              disabled={isLoading}
              placeholder="Re-enter your password"
            />
          </div>

          <button
            type="submit"
            className="create-account__button"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="create-account__login-link">
          Already have an account?{" "}
          <Link to="/admin" className="create-account__link">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default CreateAccount;
