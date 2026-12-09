import "./Card.scss";

type CardProps = {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  noBorderRadius?: boolean;
};

const Card: React.FC<CardProps> = ({
  children,
  className,
  noPadding = false,
  noBorderRadius = false,
}) => {
  const classes = [
    "card",
    noPadding && "card--no-padding",
    noBorderRadius && "card--no-border-radius",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export default Card;
