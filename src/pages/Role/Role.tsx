import { Fragment } from "react";
import { Link, useParams, useNavigation } from "react-router-dom";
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
import { getRoleLabel, getSubroleLabel } from "../../utils/systemLabels";
import { FeatureEntry } from "../../components/FeatureEntry";
import { hasText, htmlExcerpt } from "../../utils/htmlUtils";
import { RoleCoreTraits } from "../../components/RoleCoreTraits";
import { CastingSection } from "../../components/CastingSection";
import { PowerList } from "../../components/PowerList";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystems } from "../../hooks/usePowerSystems";
import { formatMulticlassRule } from "../../utils/multiclassing";
import { withArticle } from "../../utils/roleUtils";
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
  const { systemSlug } = useParams();
  // Each casting entry's full power system (tables, formulas)
  const { data: powerSystems = [] } = usePowerSystems(systemSlug as string);
  const role = data as RoleType;
  // The role's power lists
  const { data: rolePowers } = usePowers(systemSlug as string, { role: role?.id }, { enabled: !!role });
  const powers = rolePowers?.powers ?? [];

  const { galleryImageUrls, backgroundImageUrl: roleBackgroundUrl } =
    useEntityImages(role);
  const { backgroundImageUrl: systemBackgroundUrl } =
    useEntityImages(systemData);

  // Show loading during navigation
  if (navigation.state === "loading" || !data || !systemData) {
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

  const subroleLabel = getSubroleLabel(systemData);
  const subroleLower = getSubroleLabel(systemData, { lowercase: true });
  const subrolesLabel = getSubroleLabel(systemData, { plural: true });
  const subroles = role.subroles ?? [];

  // The role's features, with a line at each level a subrole gains one
  // ("Level 3: Subrole feature"), after the role's own features at that level
  const featureRows = [
    ...features.map((feature) => ({ level: feature.level ?? 0, feature })),
    ...(role.subroleFeatureLevels ?? []).map((level) => ({ level, feature: null })),
  ].sort((a, b) => a.level - b.level || (a.feature ? 0 : 1) - (b.feature ? 0 : 1));

  const navItems = [
    { id: "core-traits", label: `Core ${roleLabel} Traits` },
    ...(multiclassing?.enabled ? [{ id: "becoming", label: `Becoming ${withArticle(role.name)}` }] : []),
    { id: "hit-points", label: "Hit Points" },
    ...role.casting.map((entry) => ({ id: `casting-${entry.powerSystem.slug}`, label: entry.powerSystem.name })),
    ...(featureRows.length > 0 ? [{ id: "features", label: "Features" }] : []),
    ...(subroles.length > 0 ? [{ id: "subroles", label: `${role.name} ${subrolesLabel}` }] : []),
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
              systemSlug={systemData.slug}
              gameplay={systemData.gameplay}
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

            {role.casting.map((entry) => (
              <Fragment key={entry.powerSystem.id}>
                <CastingSection
                  id={`casting-${entry.powerSystem.slug}`}
                  casting={entry}
                  powerSystem={powerSystems.find((powerSystem) => powerSystem.id === entry.powerSystem.id)}
                  columns={role.columns}
                  roleName={role.name}
                />
                <PowerList
                  title={`${role.name} ${entry.powerSystem.labels.power.plural} List`}
                  powerSystem={entry.powerSystem}
                  powers={powers.filter((power) => power.powerSystem.id === entry.powerSystem.id)}
                  linkTo={(power) => `/systems/${systemData.slug}/powers/${entry.powerSystem.slug}/${power.slug}`}
                />
              </Fragment>
            ))}

            {featureRows.length > 0 && (
              <Heading size="large" id="features">
                Features
              </Heading>
            )}
            {featureRows.map(({ level, feature }) =>
              feature ? (
                <FeatureEntry
                  key={feature.id}
                  feature={feature}
                  columns={role.columns}
                  roleName={role.name}
                  systemSlug={systemData.slug}
                />
              ) : (
                <section key={`subrole-${level}`} className="role__subrole-feature">
                  <h3 className="heading-xs">
                    Level {level}: {subroleLabel} feature
                  </h3>
                  <p className="text-s">
                    A feature of your {subroleLower}. See{" "}
                    <a href="#subroles">{role.name} {subrolesLabel}</a>.
                  </p>
                </section>
              ),
            )}

            {subroles.length > 0 && (
              <>
                <Heading size="large" id="subroles">
                  {role.name} {subrolesLabel}
                </Heading>
                <p>
                  At level {role.subroleLevel} you choose {withArticle(subroleLower)}.
                </p>
                <ul className="role__subroles">
                  {subroles.map((subrole) => (
                    <li key={subrole.id} className="role__subrole">
                      <Link
                        className="role__subrole-link heading-xs"
                        to={`/systems/${systemData?.slug}/roles/${role.slug}/subroles/${subrole.slug}`}
                      >
                        {subrole.name}
                      </Link>
                      {hasText(subrole.introduction) && (
                        // Plain text: cutting HTML could break its tags
                        <p className="role__subrole-intro text-s">
                          {htmlExcerpt(subrole.introduction, 150)}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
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
