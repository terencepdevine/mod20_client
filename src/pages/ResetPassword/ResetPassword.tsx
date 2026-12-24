import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert, Button } from "@mds/ui";
import { AuthCard } from "../../components/AuthCard";
import Input from "../../components/Input/Input";
import { resetPassword } from "../../services/apiAuth";

// The API's minimum
const MIN_PASSWORD_LENGTH = 8;

/** Chooses a new password from a reset email's link (/reset-password/:token) */
const ResetPassword: React.FC = () => {
  const { token = "" } = useParams();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== passwordConfirm) {
      setError("The passwords don't match");
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      await resetPassword(token, password, passwordConfirm);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed resetting the password");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <Alert status="success" heading="Your password is changed">
          Log in with your new password.
        </Alert>
      ) : (
        <form className="auth-card__form" onSubmit={handleSubmit}>
          {error && <Alert status="error" heading={error} />}
          <Input
            id="reset-password"
            type="password"
            label="New password"
            description={`At least ${MIN_PASSWORD_LENGTH} characters.`}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
            disabled={isSaving}
          />
          <Input
            id="reset-password-confirm"
            type="password"
            label="Confirm new password"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
            disabled={isSaving}
          />
          <Button type="submit" loading={isSaving}>
            Save new password
          </Button>
        </form>
      )}
      <Link className="auth-card__link text-s" to={done ? "/admin" : "/forgot-password"}>
        {done ? "Log in" : "Need a new link?"}
      </Link>
    </AuthCard>
  );
};

export default ResetPassword;
