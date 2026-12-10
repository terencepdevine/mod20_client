import { forwardRef, AnchorHTMLAttributes } from "react";
import { Link } from "react-router-dom";

interface RouterLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

// Lets @mds/ui components, which render plain `href` links, navigate with
// React Router (pass as their `linkComponent`)
const RouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(
  ({ href, ...props }, ref) => <Link ref={ref} to={href} {...props} />,
);

RouterLink.displayName = "RouterLink";

export default RouterLink;
