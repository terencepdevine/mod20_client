import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button } from "@mds/ui";
import { AuthCard } from "../../components/AuthCard";
import Input from "../../components/Input/Input";
import { requestPasswordReset } from "../../services/apiAuth";

/** Asks for a password reset email (/forgot-password) */
const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setIsSending(true);
    try {
      setSent(await requestPasswordReset(email));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed sending the reset email");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthCard title="Forgot your password?">
      {sent ? (
        <Alert status="success" heading="Check your email">
          {sent}
        </Alert>
      ) : (
        <form className="auth-card__form" onSubmit={handleSubmit}>
          <p className="auth-card__text text-s">Enter your email and we'll send you a link to choose a new password.</p>
          {error && <Alert status="error" heading={error} />}
          <Input
            id="forgot-email"
            type="email"
            label="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            disabled={isSending}
          />
          <Button type="submit" loading={isSending}>
            Send reset link
          </Button>
        </form>
      )}
      <Link className="auth-card__link text-s" to="/admin">
        Back to log in
      </Link>
    </AuthCard>
  );
};

export default ForgotPassword;
