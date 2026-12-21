import React, { useState } from "react";
import { Link, useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, Search, type BreadcrumbItem } from "@mds/ui";

import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { useBackgrounds } from "../../hooks/useBackgrounds";
import { useEntityImages } from "../../hooks/useImages";
import { useSystem } from "../../hooks/useProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import {
  formatBackgroundAbilities,
  formatBackgroundProficiencies,
  formatFeatGrantBrief,
} from "../../utils/backgroundUtils";
import { getBackgroundLabel, getFeatLabel } from "../../utils/systemLabels";
import "./Backgrounds.scss";

/**
 * Public index of a system's backgrounds: a card per background with its
 * ability scores, feat and skills at a glance, searched by name. Interim
 * layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/backgrounds
 */
const Backgrounds: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) return <h1>Error: Missing system slug</h1>;

  return (
    <SystemProvider systemSlug={systemSlug}>
      <BackgroundsContent systemSlug={systemSlug} />
    </SystemProvider>
  );
};

const BackgroundsContent: React.FC<{ systemSlug: string }> = ({ systemSlug }) => {
  const navigation = useNavigation();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const { data: backgrounds, isPending, isError: listError, error: listErrorMessage } = useBackgrounds(systemSlug);
  const [search, setSearch] = useState("");

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;
  if (listError) return <h1>Error: {listErrorMessage.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !system || isPending) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const title = getBackgroundLabel(system, { plural: true });
  const featLabels = {
    singular: getFeatLabel(system, { lowercase: true }),
    plural: getFeatLabel(system, { plural: true, lowercase: true }),
  };
  const featLabel = getFeatLabel(system);
  const breadcrumbs: BreadcrumbItem[] = [{ label: system.name, href: `/systems/${system.slug}` }, { label: title }];
  const shown = backgrounds.filter((background) =>
    background.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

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
          <Hero name={title} backgroundImage={systemBackgroundUrl} hideSpeaker hideMenu />
          <div className="content__main backgrounds">
            <Search
              className="backgrounds__search"
              placeholder="Search by name"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {backgrounds.length === 0 && (
              <p className="backgrounds__empty">
                This system has no {getBackgroundLabel(system, { plural: true, lowercase: true })} yet.
              </p>
            )}
            {backgrounds.length > 0 && shown.length === 0 && <p className="backgrounds__empty">Nothing matches.</p>}

            <ul className="backgrounds__grid">
              {shown.map((background) => {
                const skills = formatBackgroundProficiencies(background, "skill");
                // At a glance; empty rows are left out
                const rows = [
                  {
                    label: "Ability Scores",
                    value: background.abilityScoreIncrease && formatBackgroundAbilities(background.abilityScoreIncrease),
                  },
                  {
                    label: featLabel,
                    value: background.featGrants.map((grant) => formatFeatGrantBrief(grant, featLabels)).join("; "),
                  },
                  { label: "Skills", value: skills },
                ].filter((row) => row.value);
                return (
                  <li key={background.id} className="backgrounds__card">
                    <Link to={`/systems/${system.slug}/backgrounds/${background.slug}`} className="backgrounds__name">
                      {background.name}
                    </Link>
                    {rows.length > 0 && (
                      <dl className="backgrounds__facts">
                        {rows.map((row) => (
                          <div key={row.label} className="backgrounds__fact">
                            <dt className="backgrounds__label">{row.label}</dt>
                            <dd className="backgrounds__value">{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Backgrounds;
