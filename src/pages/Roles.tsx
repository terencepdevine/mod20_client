import { useParams, Link, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import Hero from "../components/Hero/Hero";
import Loading from "../components/Loading/Loading";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { getRoleLabel } from "../utils/systemLabels";
import { formatRoleSummary } from "../utils/listSummaryText";
import { useRoles } from "../hooks/useRoles";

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
  const navigation = useNavigation();
  const { systemSlug } = useParams();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const { data: roles = [] } = useRoles(systemSlug as string);

  // Show loading during navigation
  if (navigation.state === "loading" || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  const rolesLabel = getRoleLabel(system, { plural: true });

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: rolesLabel,
    },
  ];

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__breadcrumbs">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <Hero name={rolesLabel} backgroundImage={systemBackgroundUrl} />
          <div className="content__main wysiwyg">
            <div className="roles-grid">
              {roles.map((role) => (
                <div key={role.id} className="role-card">
                  <Link to={`/systems/${system.slug}/roles/${role.slug}`}>
                    <div className="role-card__hero">
                      <h3 className="role-card__title">{role.name}</h3>
                    </div>
                    <div className="role-card__content">
                      <p className="role-card__intro">{formatRoleSummary(role, system)}</p>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4 className="nav-page__heading">Available {rolesLabel}</h4>
              <ul className="nav-page__list">
                {roles.map((role) => (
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
    </motion.div>
  );
};

export default Roles;
