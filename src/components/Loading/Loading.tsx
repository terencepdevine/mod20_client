import "./Loading.scss";

interface LoadingProps {
  className?: string;
}

const Loading: React.FC<LoadingProps> = ({
  className = ""
}) => {
  return (
    <div className={`loading ${className}`}>
      <div className="loading__spinner"></div>
    </div>
  );
};

export default Loading;
