import React, { useState } from "react";
import { Link, useNavigation, useParams, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, Search, type BreadcrumbItem } from "@mds/ui";

import { Heading } from "../../components/Heading";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import Select from "../../components/Select/Select";
import { useFeats } from "../../hooks/useFeats";
import { useEntityImages } from "../../hooks/useImages";
import { useSystem } from "../../hooks/useProvider";
import { useSystemList } from "../../hooks/useSystemList";
import { SystemProvider } from "../../provider/SystemProvider";
import { formatFeatPrerequisites } from "../../utils/featUtils";
import { htmlExcerpt } from "../../utils/htmlUtils";
import { getFeatLabel } from "../../utils/systemLabels";
import "./Feats.scss";

const EXCERPT_LENGTH = 160;

/**
 * Public index of a system's feats, grouped by category in the category
 * list's order: each feat's name, prerequisites and a short excerpt.
 * Filtered by category (?category=<slug>) and searched by name. Interim
 * layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/feats
 */
const Feats: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) return <h1>Error: Missing system slug</h1>;

  return (
    <SystemProvider systemSlug={systemSlug}>
      <FeatsContent systemSlug={systemSlug} />
    </SystemProvider>
  );
};

const FeatsContent: React.FC<{ systemSlug: string }> = ({ systemSlug }) => {
  const navigation = useNavigation();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);
  const { data: feats, isPending, isError: featsError, error: featsErrorMessage } = useFeats(systemSlug);
  const { data: categories = [] } = useSystemList(systemSlug, "feat-categories");
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const categorySlug = params.get("category") ?? "";

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;
  if (featsError) return <h1>Error: {featsErrorMessage.message || "Something went wrong"}</h1>;

  if (navigation.state === "loading" || !system || isPending) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const title = getFeatLabel(system, { plural: true });
  const breadcrumbs: BreadcrumbItem[] = [{ label: system.name, href: `/systems/${system.slug}` }, { label: title }];
  const setCategory = (slug: string) => setParams(slug ? { category: slug } : {}, { replace: true });
  // The URL names the category by slug; feats carry its id
  const categoryId = categories.find((category) => category.slug === categorySlug)?.id;
  const shown = feats.filter(
    (feat) =>
      (!categoryId || feat.category.id === categoryId) &&
      feat.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  // Categories in list order, each with its feats (empty ones left out)
  const groups = categories
    .map((category) => ({ category, feats: shown.filter((feat) => feat.category.id === category.id) }))
    .filter((group) => group.feats.length > 0);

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
          <div className="content__main feats">
            <div className="feats__filters">
              <Search
                className="feats__search"
                placeholder="Search by name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Select
                id="feat-category"
                aria-label="Category"
                options={[
                  { value: "", label: "All categories" },
                  ...categories.map((category) => ({ value: category.slug, label: category.name })),
                ]}
                value={categorySlug}
                onChange={(event) => setCategory(event.target.value)}
              />
            </div>

            {feats.length === 0 && (
              <p className="feats__empty text-m">
                This system has no {getFeatLabel(system, { plural: true, lowercase: true })} yet.
              </p>
            )}
            {feats.length > 0 && shown.length === 0 && <p className="feats__empty text-m">Nothing matches.</p>}

            {groups.map(({ category, feats: groupFeats }) => (
              <section key={category.id} className="feats__section">
                <Heading size="large" id={category.slug}>
                  {category.name} {title}
                </Heading>
                <ul className="feats__list">
                  {groupFeats.map((feat) => {
                    const prerequisites = formatFeatPrerequisites(feat.prerequisites);
                    const excerpt = htmlExcerpt(feat.introduction, EXCERPT_LENGTH);
                    return (
                      <li key={feat.id} className="feats__entry">
                        <Link to={`/systems/${system.slug}/feats/${feat.slug}`} className="text-m--bold">
                          {feat.name}
                        </Link>
                        {prerequisites && (
                          <span className="feats__prerequisites text-s">Prerequisite: {prerequisites}</span>
                        )}
                        {excerpt && <p className="feats__excerpt text-s">{excerpt}</p>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Feats;
