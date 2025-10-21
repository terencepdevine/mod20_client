import { useParams, Link } from "react-router-dom";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import Hero from "../components/Hero/Hero";
import { RoleType } from "@mod20/types";
import { BreadcrumbItem } from "../components/Breadcrumbs/Breadcrumbs";

const Roles: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system slug</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug}>
      <RolesContent />
    </SystemProvider>
  );
};

const RolesContent: React.FC = () => {
  const { data: system, isPending, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (isPending) return <h1>Loading...</h1>;
  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (!system) {
    return <div>Error: System is missing.</div>;
  }

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: "Roles",
    },
  ];

  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main">
          <Hero name="Roles" backgroundImage={systemBackgroundUrl} breadcrumbs={breadcrumbs} />
          <div className="wysiwyg">
            <div className="roles-grid">
              {system.character?.roles?.map((role: RoleType) => (
                <div key={role.id} className="role-card">
                  <Link to={`/systems/${system.slug}/roles/${role.slug}`}>
                    <div className="role-card__hero">
                      <h3 className="role-card__title">{role.name}</h3>
                    </div>
                    {role.introduction && (
                      <div className="role-card__content">
                        <div
                          className="role-card__intro"
                          dangerouslySetInnerHTML={{
                            __html: role.introduction.substring(0, 150) + (role.introduction.length > 150 ? '...' : '')
                          }}
                        />
                      </div>
                    )}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4>Available Roles</h4>
              <ul className="nav-page__list">
                {system.character?.roles?.map((role: RoleType) => (
                  <li key={role.id} className="nav-page__item">
                    <Link to={`/systems/${system.slug}/roles/${role.slug}`} className="nav-page__link">
                      {role.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Roles;
