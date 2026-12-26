import { useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";

import EntitySidebar from "../../components/EntitySidebar";
import { FeatureEntry } from "../../components/FeatureEntry";
import { CastingSection } from "../../components/CastingSection";
import { PowerList } from "../../components/PowerList";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { useEntityImages } from "../../hooks/useImages";
import { useSubrole, useSystem } from "../../hooks/useProvider";
import { SubroleProvider } from "../../provider/SubroleProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { formatProficiencyGrant } from "../../utils/proficiencyUtils";
import { getRoleLabel, getSubroleLabel } from "../../utils/systemLabels";
import "./Subrole.scss";

/**
 * Public page of a subrole (a 5e subclass)
 * Route: /systems/:systemSlug/roles/:sectionSlug/subroles/:subroleSlug
 */
const Subrole: React.FC = () => {
  const { systemSlug, sectionSlug, subroleSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <SubroleProvider
        systemSlug={systemSlug as string}
        roleSlug={sectionSlug as string}
        subroleSlug={subroleSlug as string}
      >
        <SubroleContent />
      </SubroleProvider>
    </SystemProvider>
  );
};

const SubroleContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: subrole, isError, error } = useSubrole();
  const { data: systemData } = useSystem();
  const { systemSlug } = useParams();
  // Each casting entry's full power system (tables, formulas)
  const { data: powerSystems = [] } = usePowerSystems(systemSlug as string);
  // The subrole's power lists
  const { data: subrolePowers } = usePowers(systemSlug as string, { subrole: subrole?.id }, { enabled: !!subrole });

  const { galleryImageUrls, backgroundImageUrl: subroleBackgroundUrl } = useEntityImages(subrole);
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(systemData);

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !subrole || !systemData) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const { role } = subrole;
  const subroleLabel = getSubroleLabel(systemData);
  const features = [...(subrole.features ?? [])].sort(
    (a, b) => (a.level ?? 0) - (b.level ?? 0) || (a.order ?? 0) - (b.order ?? 0),
  );

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: getRoleLabel(systemData, { plural: true }),
      href: `/systems/${systemData?.slug}/roles`,
    },
    {
      label: role.name,
      href: `/systems/${systemData?.slug}/roles/${role.slug}`,
    },
    { label: subrole.name },
  ];

  // A list per power system the subrole casts with, or has powers listed in
  // through its role's casting (a domain's spells)
  const listed = subrolePowers?.powers ?? [];
  const listSystems = [
    ...subrole.casting.map((entry) => entry.powerSystem),
    ...listed.map((power) => power.powerSystem),
  ].filter((powerSystem, index, all) => all.findIndex((other) => other.id === powerSystem.id) === index);

  const navItems = [
    ...(subrole.proficiencies.length > 0 ? [{ id: "proficiencies", label: "Proficiencies" }] : []),
    ...subrole.casting.map((entry) => ({ id: `casting-${entry.powerSystem.slug}`, label: entry.powerSystem.name })),
    ...features.map((feature) => ({
      id: `feature-${feature.id}`,
      label: `Level ${feature.level}: ${feature.name}`,
    })),
  ];

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__breadcrumbs">
            <Breadcrumbs items={breadcrumbs} />
          </div>
          <Hero name={subrole.name} backgroundImage={subroleBackgroundUrl || systemBackgroundUrl} />
          <div className="content__main wysiwyg">
            {subrole.introduction && (
              <div
                id="introduction"
                className="text-l"
                dangerouslySetInnerHTML={{ __html: subrole.introduction }}
              />
            )}

            <Heading size="large" id="subrole-features">
              {subrole.name} Features
            </Heading>
            <p>
              A {role.name} {subroleLabel.toLowerCase()}, chosen at level {role.subroleLevel}. As{" "}
              {subrole.name}, you gain the following features.
            </p>

            {subrole.proficiencies.length > 0 && (
              <>
                <Heading size="medium" id="proficiencies">
                  Proficiencies
                </Heading>
                <ul className="subrole__proficiencies">
                  {subrole.proficiencies.map((grant, index) => (
                    <li key={index}>{formatProficiencyGrant(grant)}</li>
                  ))}
                </ul>
              </>
            )}

            {subrole.casting.map((entry) => (
              <CastingSection
                key={entry.powerSystem.id}
                id={`casting-${entry.powerSystem.slug}`}
                casting={entry}
                powerSystem={powerSystems.find((powerSystem) => powerSystem.id === entry.powerSystem.id)}
                columns={role.columns}
                roleName={role.name}
              />
            ))}

            {listSystems.map((powerSystem) => (
              <PowerList
                key={powerSystem.id}
                title={`${subrole.name} ${powerSystem.labels.power.plural} List`}
                powerSystem={powerSystem}
                powers={listed.filter((power) => power.powerSystem.id === powerSystem.id)}
                linkTo={(power) => `/systems/${systemData.slug}/powers/${powerSystem.slug}/${power.slug}`}
              />
            ))}

            {features.map((feature) => (
              <FeatureEntry
                key={feature.id}
                feature={feature}
                columns={role.columns}
                roleName={role.name}
                systemSlug={systemData.slug}
              />
            ))}
          </div>
        </div>
        <EntitySidebar
          entityName={subrole.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={subrole.characterSheets}
          navItems={navItems}
        />
      </div>
    </motion.div>
  );
};

export default Subrole;
