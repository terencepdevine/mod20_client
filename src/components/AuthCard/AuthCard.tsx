import React from "react";
import "./AuthCard.scss";

interface AuthCardProps {
  title: string;
  children: React.ReactNode;
}

/** A centred card for account pages: logging in, resetting a password */
export const AuthCard: React.FC<AuthCardProps> = ({ title, children }) => (
  <main className="auth-card">
    <div className="auth-card__container">
      <h1 className="auth-card__title heading-m">{title}</h1>
      {children}
    </div>
  </main>
);
