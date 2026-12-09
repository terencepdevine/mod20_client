import { Link } from "react-router-dom";
import "./Breadcrumbs.scss";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  if (!items || items.length === 0) return null;

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs__list">
        {items.map((item, index) => {
          const isLastItem = index === items.length - 1;

          return (
            <li key={index} className="breadcrumbs__item">
              {item.href && !isLastItem ? (
                <>
                  <Link to={item.href} className="breadcrumbs__link">
                    {item.label}
                  </Link>
                  <svg
                    width="11"
                    height="40"
                    viewBox="0 0 11 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10.9048 20L11 20.1962L10.9048 20.3924L1.44794 40H0.377067L9.93478 20.1962L0 0H1.25186L10.9048 20Z"
                      fill="#2D3739"
                    />
                  </svg>
                </>
              ) : (
                <>
                  <span
                    className={`breadcrumbs__text ${isLastItem ? "breadcrumbs__text--disabled" : ""}`}
                  >
                    {item.label}
                  </span>
                  <svg
                    width="11"
                    height="40"
                    viewBox="0 0 11 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10.9048 20L11 20.1962L10.9048 20.3924L1.44794 40H0.377067L9.93478 20.1962L0 0H1.25186L10.9048 20Z"
                      fill="#2D3739"
                    />
                  </svg>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
