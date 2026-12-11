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
import { joinWithComma } from "../../utils/joinWithComma";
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
      label: "Roles",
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

  const navItems = [
    { id: "hit-points", label: "Hit Points" },
    { id: "proficiencies", label: "Proficiencies" },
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
                className="text-lg"
                dangerouslySetInnerHTML={{
                  __html: role.introduction as string,
                }}
              />
            )}

            <Heading size="large" id="class-features">
              Class Features
            </Heading>
            <p>As a {role.name}, you gain the following class features.</p>

            <Heading size="medium" id="hit-points">
              Hit Points
            </Heading>
            <p>
              <strong>Hit Points:</strong> 1d{role.hp_dice} per {role.name}{" "}
              level
            </p>
            <p>
              <strong>Hit Points at 1st Level:</strong> {role.hp_dice} + your{" "}
              {role.primaryAbility?.name || "primary ability"} modifier.
            </p>
            <p>
              <strong>Hit Points at Higher Levels:</strong> 1d{role.hp_dice} +
              your {role.primaryAbility?.name || "primary ability"} modifier per{" "}
              {role.name} level after 1st.
            </p>

            <Heading size="medium" id="proficiencies">
              Proficiencies
            </Heading>
            {/* Armor, weapon and tool proficiencies come with role proficiency grants */}
            {role.savingThrows && (
              <p>
                <strong>Saving Throws: </strong>
                {role.savingThrows.length
                  ? joinWithComma(role.savingThrows.map((item) => item.name))
                  : "None"}
              </p>
            )}
            {role.skills && (
              <p>
                <strong>Skills: </strong>
                {role.skills
                  ? joinWithComma(
                      role.skills.map((item) =>
                        item.relatedAbility
                          ? `${item.name} (${item.relatedAbility.name})`
                          : item.name,
                      ),
                    )
                  : "None"}
              </p>
            )}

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
