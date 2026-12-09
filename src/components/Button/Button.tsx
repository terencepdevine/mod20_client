import { Link } from "react-router-dom";
import "./Button.scss";

type ButtonProps = {
  children: React.ReactNode;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline" | "danger";
  width?: "auto" | "full";
  size?: "sm" | "base" | "lg" | "xl";
  type?: "link" | "submit" | "button";
  to?: string;
  onClick?: () => void;
  className?: string;
  id?: string;
};

const Button: React.FC<ButtonProps> = ({
  children,
  disabled = false,
  onClick,
  type = "link",
  variant,
  width = "auto",
  size = "base",
  to = "/",
  className,
  id,
}) => {
  // Generate button classes
  const buttonClasses = [
    "button",
    size !== "base" ? `button--${size}` : "",
    width === "full" ? "button--full" : "",
    variant === "secondary" ? "button--secondary" : "",
    variant === "outline" ? "button--outline" : "",
    variant === "danger" ? "button--danger" : "",
    className || "",
  ]
    .filter(Boolean)
    .join(" ");

  if (type === "submit" || type === "button") {
    return (
      <button
        id={id}
        disabled={disabled}
        type={type}
        onClick={onClick}
        className={buttonClasses}
      >
        {children}
      </button>
    );
  }

  return (
    <Link to={to} onClick={onClick} className={buttonClasses}>
      {children}
    </Link>
  );
};

export default Button;
