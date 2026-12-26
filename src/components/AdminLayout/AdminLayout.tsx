import { Outlet, useParams, Link, useLocation } from "react-router-dom";
import { SystemProvider } from "../../provider/SystemProvider";
import { useSystem } from "../../hooks/useProvider";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import {
  getBackgroundLabel,
  getEquipmentLabel,
  getFeatLabel,
  getRaceLabel,
  getRoleLabel,
  getLabel,
} from "../../utils/systemLabels";
import "./AdminLayout.scss";
import { useQuery } from "@tanstack/react-query";
import { systemNavigationQuery } from "../../loaders/systemNavigationLoader";
import SystemPageHeader from "../SystemPageHeader";
import SystemNavigation from "../SystemNavigation";
import {
  SYSTEM_LIST_KINDS,
  SYSTEM_LIST_META,
} from "../../utils/systemListUtils";

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const { systemSlug } = useParams<{ systemSlug: string }>();

  const isSystemRoute =
    location.pathname.includes("/systems/") &&
    systemSlug &&
    systemSlug !== "new";

  if (isSystemRoute) {
    return (
      <SystemProvider systemSlug={systemSlug}>
        <div className="admin-layout">
          <SystemPageHeader />
          <div className="admin-layout__main">
            <Sidebar />
            <div className="admin-layout__content">
              <Outlet />
            </div>
          </div>
        </div>
      </SystemProvider>
    );
  }

  return (
    <div className="admin-layout">
      <div className="admin-layout__main">
        <div className="main__sidebar">
          <div className="main__sidebar-content">
            <h1>Admin</h1>
            <nav>
              <ul>
                <li>
                  <Link to="/admin/systems">Systems</Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
        <div className="admin-layout__content">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const Sidebar: React.FC = () => {
  const { systemSlug } = useParams<{ systemSlug: string }>();
  const { data: system, isPending, isError } = useSystem();
  const { data: powerSystems = [] } = usePowerSystems(systemSlug as string);
  // Roles with their subroles, and base races with their subraces, as the
  // public navigation has them (one light request)
  const { data: navigation } = useQuery(systemNavigationQuery(systemSlug as string));
  const sectionOf = (slug: string) => navigation?.navigation.find((section) => section.slug === slug)?.children ?? [];

  if (isPending) {
    return (
      <div className="main__sidebar">
        <div>Loading system...</div>
      </div>
    );
  }

  if (isError || !system) {
    return (
      <div className="main__sidebar">
        <div>Error loading system</div>
      </div>
    );
  }

  // Base races, each with its subraces
  const racesWithVariants = sectionOf("races").map((race) => ({
    name: race.name,
    slug: race.slug,
    children: race.children?.length ? race.children : undefined,
  }));

  // Create admin navigation structure using the same pattern as SidebarNavigation
  const adminNavigation = [
    {
      name: "System",
      slug: "system",
      children: [
        { name: "Settings", slug: systemSlug || "" },
        { name: getLabel(system, "ability", { plural: true }), slug: "abilities" },
        { name: getLabel(system, "skill", { plural: true }), slug: "skills" },
        { name: "Tracks", slug: "tracks" },
      ],
    },
    {
      name: "Lists",
      slug: "lists",
      children: SYSTEM_LIST_KINDS.map((kind) => ({
        name: kind === "conditions" ? getLabel(system, "condition", { plural: true }) : SYSTEM_LIST_META[kind].label,
        slug: kind,
      })),
    },
    {
      name: getRoleLabel(system, { plural: true }),
      slug: "roles",
      children: [
        // Each role with its subroles nested under it
        ...sectionOf("roles").map((role) => ({
          name: role.name,
          slug: role.slug,
          children: role.children?.length
            ? role.children.map((subrole) => ({
                name: subrole.name,
                slug: subrole.slug,
                path: `${role.slug}/subroles/${subrole.slug}`,
              }))
            : undefined,
        })),
        { name: `+ Add ${getRoleLabel(system)}`, slug: "new", isAddButton: true },
      ],
    },
    {
      name: getRaceLabel(system, { plural: true }),
      slug: "races",
      children: [
        ...racesWithVariants,
        { name: `+ Add ${getRaceLabel(system)}`, slug: "new", isAddButton: true },
      ],
    },
    {
      name: getEquipmentLabel(system, { plural: true }),
      slug: "equipment",
      children: [
        { name: `All ${getEquipmentLabel(system, { plural: true })}`, slug: "" },
        { name: `+ Add ${getEquipmentLabel(system)}`, slug: "new", isAddButton: true },
      ],
    },
    {
      name: getFeatLabel(system, { plural: true }),
      slug: "feats",
      children: [
        { name: `All ${getFeatLabel(system, { plural: true })}`, slug: "" },
        { name: `+ Add ${getFeatLabel(system)}`, slug: "new", isAddButton: true },
      ],
    },
    {
      name: getBackgroundLabel(system, { plural: true }),
      slug: "backgrounds",
      children: [
        { name: `All ${getBackgroundLabel(system, { plural: true })}`, slug: "" },
        { name: `+ Add ${getBackgroundLabel(system)}`, slug: "new", isAddButton: true },
      ],
    },
    // Each power system's powers, named by it ("Spells", "Programs")
    ...powerSystems.map((powerSystem) => ({
      name: powerSystem.labels.power.plural,
      slug: `powers:${powerSystem.slug}`,
      children: [
        { name: `All ${powerSystem.labels.power.plural}`, slug: "" },
        { name: `+ Add ${powerSystem.labels.power.singular}`, slug: "new", isAddButton: true },
      ],
    })),
    {
      name: "Power Systems",
      slug: "power-systems",
      children: [
        { name: "All Power Systems", slug: "" },
        { name: "+ Add Power System", slug: "new", isAddButton: true },
      ],
    },
    {
      name: getLabel(system, "trait", { plural: true }),
      slug: "traits",
      children: [{ name: `+ Add ${getLabel(system, "trait")}`, slug: "new", isAddButton: true }],
    },
  ];

  const buildAdminUrl = (
    systemSlug: string,
    sectionSlug?: string,
    childSlug?: string,
  ): string => {
    if (!sectionSlug) {
      return `/admin/systems/${systemSlug}`;
    }

    // A power system's powers: "powers:<power system slug>"
    if (sectionSlug.startsWith("powers:")) {
      const query = `?powerSystem=${sectionSlug.slice("powers:".length)}`;
      return childSlug === "new"
        ? `/admin/systems/${systemSlug}/powers/new${query}`
        : `/admin/systems/${systemSlug}/powers${query}`;
    }

    if (sectionSlug === "system") {
      if (!childSlug || childSlug === systemSlug) {
        return `/admin/systems/${systemSlug}`;
      }
      return `/admin/systems/${systemSlug}/${childSlug}`;
    }

    if (sectionSlug === "traits" && !childSlug) {
      return `/admin/systems/${systemSlug}/traits`;
    }

    if (!childSlug) {
      return `/admin/systems/${systemSlug}/${sectionSlug}`;
    }

    return `/admin/systems/${systemSlug}/${sectionSlug}/${childSlug}`;
  };

  return (
    <div className="main__sidebar">
      <div className="main__sidebar-content">
        <div className="sidebar__section">
          <Link to={`/admin/systems`}>← Back to Systems</Link>
          <h2>System: {system.name}</h2>
        </div>
        <SystemNavigation
          navigation={adminNavigation}
          systemSlug={systemSlug || ""}
          buildUrl={buildAdminUrl}
        />
      </div>
    </div>
  );
};

export default AdminLayout;
