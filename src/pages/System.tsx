import { Link, useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { SystemProvider } from "../provider/SystemProvider";
import { useSystem } from "../hooks/useProvider";
import { useEntityImages } from "../hooks/useImages";
import { useRaces } from "../hooks/useRaces";
import { useRoles } from "../hooks/useRoles";
import Hero from "../components/Hero/Hero";
import Loading from "../components/Loading/Loading";
import { getAbilityAbbreviation } from "../utils/formUtils";
import { hasText } from "../utils/htmlUtils";
import { getRaceLabel, getRoleLabel, getLabel } from "../utils/systemLabels";
import { formatRaceSummary, formatRoleSummary } from "../utils/listSummaryText";

const System: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system ID</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <SystemContent />
    </SystemProvider>
  );
};

const SystemContent: React.FC = () => {
  const navigation = useNavigation();
  const { systemSlug } = useParams();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl } = useEntityImages(system);
  // Base races only; subraces are on their race's page
  const { data: races = [] } = useRaces(systemSlug as string);
  const { data: roles = [] } = useRoles(systemSlug as string);
  const baseRaces = races.filter((race) => !race.parentRace);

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

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <div className="content">
        <div className="content__main-wrapper">
          <Hero
            name={system.name}
            backgroundImage={backgroundImageUrl}
          />
          <div className="content__main wysiwyg">
            {system.introduction?.introduction && (
              <div
                className="text-lg"
                dangerouslySetInnerHTML={{ __html: system.introduction.introduction }}
              ></div>
            )}

          {system.gameplay?.abilities && system.gameplay.abilities.length > 0 && (
            <section className="system-section" id="abilities">
              <h2>{getLabel(system, "ability", { plural: true })}</h2>
              <div className="abilities-grid">
                {/* In the order saved on the Abilities admin page */}
                {system.gameplay.abilities.map((ability, index) => (
                  <div key={ability.id || `ability-${index}`} className="ability-card">
                    <div className="ability-header">
                      <h3 className="ability-name">{ability.name}</h3>
                      <span className="ability-abbr">({getAbilityAbbreviation(ability)})</span>
                    </div>
                    {hasText(ability.description) && (
                      <div
                        className="ability-description"
                        dangerouslySetInnerHTML={{ __html: ability.description }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {system.gameplay?.skills && system.gameplay.skills.length > 0 && (
            <section className="system-section" id="skills">
              <h2>{getLabel(system, "skill", { plural: true })}</h2>
              <div className="skills-grid">
                {/* In the order saved on the Skills admin page */}
                {system.gameplay.skills.map((skill, index) => (
                  <div key={skill.id || `skill-${index}`} className="skill-card">
                    <h3 className="skill-name">{skill.name}</h3>
                    {hasText(skill.description) && (
                      <div
                        className="skill-description"
                        dangerouslySetInnerHTML={{ __html: skill.description }}
                      />
                    )}
                    {skill.relatedAbility && (
                      <p className="skill-ability">
                        <strong>Related {getLabel(system, "ability")}:</strong> {skill.relatedAbility.name} ({getAbilityAbbreviation(skill.relatedAbility)})
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Races Section */}
          {baseRaces.length > 0 && (
            <section className="system-section" id="races">
              <h2>{getRaceLabel(system, { plural: true })}</h2>
              <div className="races-grid">
                {baseRaces.map((race) => (
                  <div key={race.id} className="race-card">
                    <h3 className="race-name">
                      <Link to={`/systems/${system.slug}/races/${race.slug}`}>{race.name}</Link>
                    </h3>
                    <p className="race-introduction">{formatRaceSummary(race)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Roles Section */}
          {roles.length > 0 && (
            <section className="system-section" id="roles">
              <h2>{getRoleLabel(system, { plural: true })}</h2>
              <div className="roles-grid">
                {roles.map((role) => (
                  <div key={role.id} className="role-card">
                    <h3 className="role-name">
                      <Link to={`/systems/${system.slug}/roles/${role.slug}`}>{role.name}</Link>
                    </h3>
                    <p className="role-introduction">{formatRoleSummary(role, system)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          </div>
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4 className="nav-page__heading">On This Page</h4>
              <ul className="nav-page__list">
                {system.gameplay?.abilities && system.gameplay.abilities.length > 0 && (
                  <li className="nav-page__item">
                    <a href="#abilities" className="nav-page__link">{getLabel(system, "ability", { plural: true })}</a>
                  </li>
                )}
                {system.gameplay?.skills && system.gameplay.skills.length > 0 && (
                  <li className="nav-page__item">
                    <a href="#skills" className="nav-page__link">{getLabel(system, "skill", { plural: true })}</a>
                  </li>
                )}
                {baseRaces.length > 0 && (
                  <li className="nav-page__item">
                    <a href="#races" className="nav-page__link">
                      {getRaceLabel(system, { plural: true })}
                    </a>
                  </li>
                )}
                {roles.length > 0 && (
                  <li className="nav-page__item">
                    <a href="#roles" className="nav-page__link">
                      {getRoleLabel(system, { plural: true })}
                    </a>
                  </li>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default System;
