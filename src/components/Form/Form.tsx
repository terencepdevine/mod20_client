import React, { forwardRef } from "react";
import "./Form.scss";

interface FormProps {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Form = forwardRef<HTMLFormElement, FormProps>(({
  onSubmit,
  children,
  className,
  style,
}, ref) => {
  return (
    <form ref={ref} onSubmit={onSubmit} className={className} style={style}>
      {children}
    </form>
  );
});

Form.displayName = "Form";

export default Form;
