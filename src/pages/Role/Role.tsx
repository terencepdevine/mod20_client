import { useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { RoleType } from "@mod20/types";
import { useRole, useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import { RoleProvider } from "../../provider/RoleProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import Hero from "../../components/Hero/Hero";
import EntitySidebar from "../../components/EntitySidebar";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";
import { Heading } from "../../components/Heading";
import { getRoleLabel } from "../../utils/systemLabels";
import { RoleCoreTraits } from "../../components/RoleCoreTraits";
import Loading from "../../components/Loading/Loading";
import "./Role.scss";

const Role: React.FC = () => {
  const { systemSlug, sectionSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <RoleProvider
        systemSlug={systemSlug as string}
        sectionSlug={sectionSlug as string}
      >
        <RoleContent />
      </RoleProvider>
    </SystemProvider>
  );
};

const RoleContent: React.FC = () => {
  const navigation = useNavigation();
  const { data, isError, error } = useRole();
  const { data: systemData } = useSystem();

  const role = data as RoleType;

  const { galleryImageUrls, backgroundImageUrl: roleBackgroundUrl } =
    useEntityImages(role);
  const { backgroundImageUrl: systemBackgroundUrl } =
    useEntityImages(systemData);

  // Show loading during navigation
  if (navigation.state === "loading" || !data) {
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

  const backgroundImageUrl = roleBackgroundUrl || systemBackgroundUrl;

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: getRoleLabel(systemData, { plural: true }),
      href: `/systems/${systemData?.slug}/roles`,
    },
    // Add current role as last item (will be disabled)
    {
      label: role.name,
    },
  ];

  const features = [...(role.features || [])].sort(
    (a, b) => (a.level || 0) - (b.level || 0) || (a.order || 0) - (b.order || 0),
  );

  const roleLabel = getRoleLabel(systemData);
  // The ability whose modifier adds to hit points (Constitution in 5e)
  const hitPointAbilityName = systemData?.gameplay?.hitPointAbility?.name ?? "Constitution";
  // The fixed alternative to rolling the hit die each level
  const averageHitPoints = role.hitDie / 2 + 1;

  const navItems = [
    { id: "core-traits", label: `Core ${roleLabel} Traits` },
    { id: "hit-points", label: "Hit Points" },
    ...(features.length > 0 ? [{ id: "features", label: "Features" }] : []),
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
          {breadcrumbs && (
            <div className="content__breadcrumbs">
              <Breadcrumbs items={breadcrumbs} />
            </div>
          )}
          <Hero name={role.name} backgroundImage={backgroundImageUrl} />
          <div className="content__main wysiwyg">
            {role.introduction && (
              <div
                id="introduction"
                className="text-l"
                dangerouslySetInnerHTML={{
                  __html: role.introduction as string,
                }}
              />
            )}

            <Heading size="large" id="role-features">
              {roleLabel} Features
            </Heading>
            <p>
              As a {role.name}, you gain the following{" "}
              {getRoleLabel(systemData, { lowercase: true })} features.
            </p>

            <RoleCoreTraits
              id="core-traits"
              title={`Core ${role.name} Traits`}
              role={role}
            />

            <Heading size="medium" id="hit-points">
              Hit Points
            </Heading>
            <p>
              <strong>Hit Point Die:</strong> D{role.hitDie} per {role.name} level
            </p>
            <p>
              <strong>Hit Points at Level 1:</strong> {role.hitDie} + your{" "}
              {hitPointAbilityName} modifier
            </p>
            <p>
              <strong>Hit Points per Level after 1:</strong> 1d{role.hitDie} + your{" "}
              {hitPointAbilityName} modifier, or {averageHitPoints} + your{" "}
              {hitPointAbilityName} modifier
            </p>

            {features.length > 0 && (
              <Heading size="large" id="features">
                Features
              </Heading>
            )}
            {features.map((feature) => (
              <section key={feature.id}>
                <Heading size="medium" id={`feature-${feature.id}`}>
                  Level {feature.level}: {feature.name}
                </Heading>
                {feature.description && (
                  <div
                    dangerouslySetInnerHTML={{ __html: feature.description }}
                  />
                )}
              </section>
            ))}
          </div>
        </div>
        <EntitySidebar
          entityName={role.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={role.characterSheets}
          navItems={navItems}
        />
      </div>
    </motion.div>
  );
};

export default Role;
