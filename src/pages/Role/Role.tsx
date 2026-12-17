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
import { formatMulticlassRule } from "../../utils/multiclassing";
import { withArticle } from "../../utils/roleUtils";
import {
  formatChoiceHeading,
  formatChoiceOptionDetails,
  formatFeatureUses,
} from "../../utils/featureUtils";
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

  // Hidden when the system has multiclassing off
  const multiclassing = systemData?.gameplay?.multiclassing;

  const navItems = [
    { id: "core-traits", label: `Core ${roleLabel} Traits` },
    ...(multiclassing?.enabled ? [{ id: "becoming", label: `Becoming ${withArticle(role.name)}` }] : []),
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

            {multiclassing?.enabled && (
              <>
                <Heading size="medium" id="becoming">
                  Becoming {withArticle(role.name)}
                </Heading>
                <p>
                  <strong>As a Level 1 Character:</strong> gain all the traits in the
                  Core {role.name} Traits table.
                </p>
                <p>
                  <strong>As a Multiclass Character:</strong>{" "}
                  {formatMulticlassRule(role, multiclassing.minimumScore)}
                </p>
              </>
            )}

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
                {feature.uses && (
                  <p className="role__feature-uses text-s">
                    {formatFeatureUses(feature.uses, role.columns)}
                  </p>
                )}
                {feature.description && (
                  <div
                    dangerouslySetInnerHTML={{ __html: feature.description }}
                  />
                )}
                {feature.choices.map((choice) => (
                  <div key={choice.id} className="role__feature-choice">
                    <p className="text-m--bold">
                      {formatChoiceHeading(choice, role.columns)}
                    </p>
                    <ul className="role__choice-options">
                      {choice.options.map((option) => {
                        const details = formatChoiceOptionDetails(option);
                        return (
                          <li key={option.id} className="role__choice-option">
                            <strong>{option.name}</strong>
                            {details.length > 0 && (
                              <span className="role__choice-option-details text-s">
                                {" "}({details.join(". ")})
                              </span>
                            )}
                            {option.description && (
                              <div
                                dangerouslySetInnerHTML={{ __html: option.description }}
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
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
