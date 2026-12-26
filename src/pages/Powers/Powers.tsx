import React, { useState } from "react";
import { Link, useNavigation, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Breadcrumbs, Search, type BreadcrumbItem } from "@mds/ui";
import { PowerSystemType, SystemType } from "@mod20/types";

import Checkbox from "../../components/Checkbox/Checkbox";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import Select from "../../components/Select/Select";
import { useCastingLabels } from "../../hooks/useCastingLabels";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useEntityImages } from "../../hooks/useImages";
import { usePowerCasters } from "../../hooks/usePowerCasters";
import { usePowers } from "../../hooks/usePowers";
import { usePowerSystem, useSystem } from "../../hooks/useProvider";
import { useSystemList } from "../../hooks/useSystemList";
import { PowerSystemProvider } from "../../provider/PowerSystemProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import { powerText } from "../../utils/powerText";
import "./Powers.scss";

/**
 * Public index of one power system's powers ("Spells", "Programs"): a
 * table searched by name and filtered by tier, category, list, damage type,
 * ritual and concentration, by tier then name. The API searches and filters, so only
 * the matching rows load. Interim layout; redesigned from Figma later.
 * Route: /systems/:systemSlug/powers/:powerSystemSlug
 */
const Powers: React.FC = () => {
  const { systemSlug, powerSystemSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <PowerSystemProvider systemSlug={systemSlug as string} powerSystemSlug={powerSystemSlug as string}>
        <PowersContent systemSlug={systemSlug as string} />
      </PowerSystemProvider>
    </SystemProvider>
  );
};

const PowersContent: React.FC<{ systemSlug: string }> = ({ systemSlug }) => {
  const navigation = useNavigation();
  const { data: system } = useSystem();
  const { data: powerSystem, isError, error } = usePowerSystem();

  if (isError && error !== null) return <h1>Error: {error.message || "Something went wrong"}</h1>;
  if (navigation.state === "loading" || !system || !powerSystem) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  return <PowersIndex systemSlug={systemSlug} system={system} powerSystem={powerSystem} />;
};

interface PowersIndexProps {
  systemSlug: string;
  system: SystemType;
  powerSystem: PowerSystemType;
}

const PowersIndex: React.FC<PowersIndexProps> = ({ systemSlug, system, powerSystem }) => {
  const words = useCastingLabels(powerSystem);
  const { backgroundImageUrl } = useEntityImages(system);
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("");
  const [category, setCategory] = useState("");
  const [list, setList] = useState("");
  const [ritualOnly, setRitualOnly] = useState(false);
  const [concentrationOnly, setConcentrationOnly] = useState(false);
  const [damageType, setDamageType] = useState("");
  const { data: damageTypes = [] } = useSystemList(systemSlug, "damage-types");

  // Roles and subroles whose lists can hold these powers, for the list filter
  const casters = usePowerCasters(systemSlug, powerSystem.id);
  const lists = [
    ...casters.roles.map((role) => [`role:${role.id}`, role.name] as const),
    ...casters.subroles.map((subrole) => [`subrole:${subrole.id}`, `${subrole.role.name}: ${subrole.name}`] as const),
  ].sort((a, b) => a[1].localeCompare(b[1]));

  // The API searches once typing pauses
  const searched = useDebouncedValue(search.trim());
  const [listKind, listId] = list.split(":");
  const narrowed = !!(searched || tier || category || list || ritualOnly || concentrationOnly || damageType);
  const { data, isPending } = usePowers(systemSlug, {
    powerSystem: powerSystem.id,
    search: searched || undefined,
    tier: tier === "" ? undefined : Number(tier),
    category: category || undefined,
    role: listKind === "role" ? listId : undefined,
    subrole: listKind === "subrole" ? listId : undefined,
    ritual: ritualOnly || undefined,
    concentration: concentrationOnly || undefined,
    damageType: damageType || undefined,
  });
  const shown = data?.powers ?? [];

  if (isPending) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  const title = words.powers;
  const breadcrumbs: BreadcrumbItem[] = [{ label: system.name, href: `/systems/${system.slug}` }, { label: title }];
  const tierOptions = Array.from({ length: powerSystem.maxTier + 1 }, (_, value) => value)
    .filter((value) => value > 0 || words.hasTierZero)
    .map((value) => ({ value: String(value), label: words.tierName(value) }));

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
          <Hero name={title} backgroundImage={backgroundImageUrl} hideSpeaker hideMenu />
          <div className="content__main powers-index">
            <p className="powers-index__rules">
              <Link to={`/systems/${system.slug}/power-systems/${powerSystem.slug}`}>{powerSystem.name} rules</Link>
            </p>
            <div className="powers-index__filters">
              <Search
                className="powers-index__search"
                placeholder="Search by name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Select
                id="powers-tier"
                aria-label={powerSystem.labels.tier}
                options={[{ value: "", label: `Any ${words.lower(powerSystem.labels.tier)}` }, ...tierOptions]}
                value={tier}
                onChange={(event) => setTier(event.target.value)}
              />
              {powerSystem.categories.length > 0 && (
                <Select
                  id="powers-category"
                  aria-label="Category"
                  options={[
                    { value: "", label: "Any category" },
                    ...powerSystem.categories.map((entry) => ({ value: entry.id, label: entry.name })),
                  ]}
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                />
              )}
              {lists.length > 0 && (
                <Select
                  id="powers-list"
                  aria-label="List"
                  options={[{ value: "", label: "Any list" }, ...lists.map(([value, label]) => ({ value, label }))]}
                  value={list}
                  onChange={(event) => setList(event.target.value)}
                />
              )}
              {damageTypes.length > 0 && (
                <Select
                  id="powers-damage-type"
                  aria-label="Damage type"
                  options={[
                    { value: "", label: "Any damage" },
                    ...damageTypes.map((entry) => ({ value: entry.id, label: entry.name })),
                  ]}
                  value={damageType}
                  onChange={(event) => setDamageType(event.target.value)}
                />
              )}
              {words.ritual && (
                <Checkbox
                  id="powers-ritual"
                  label={`${words.rituals} only`}
                  checked={ritualOnly}
                  onChange={(event) => setRitualOnly(event.target.checked)}
                />
              )}
              {words.concentration && (
                <Checkbox
                  id="powers-concentration"
                  label={`${words.concentration} only`}
                  checked={concentrationOnly}
                  onChange={(event) => setConcentrationOnly(event.target.checked)}
                />
              )}
            </div>

            {shown.length === 0 && (
              <p className="powers-index__empty">
                {narrowed ? "Nothing matches." : `This system has no ${words.lower(words.powers)} yet.`}
              </p>
            )}
            {shown.length > 0 && (
              <div className="powers-index__scroll">
                <table className="powers-index__table">
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">{powerSystem.labels.tier}</th>
                      {powerSystem.categories.length > 0 && <th scope="col">Category</th>}
                      <th scope="col">Casting Time</th>
                      <th scope="col">Range</th>
                      {powerSystem.components.length > 0 && <th scope="col">Components</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((power) => {
                      const texts = powerText(power, words, system.gameplay);
                      return (
                        <tr key={power.id}>
                          <th scope="row">
                            <Link to={`/systems/${system.slug}/powers/${powerSystem.slug}/${power.slug}`}>{power.name}</Link>
                            {texts.concentrating && (
                              <abbr className="powers-index__marker" title={words.concentration}>
                                {texts.concentrationMarker}
                              </abbr>
                            )}
                          </th>
                          <td>{words.tierName(power.tier)}</td>
                          {powerSystem.categories.length > 0 && <td>{power.category?.name ?? "—"}</td>}
                          <td>
                            {texts.castingTimeOnly}
                            {power.ritual && words.ritual && (
                              <abbr className="powers-index__marker" title={words.ritual}>
                                {texts.ritualMarker}
                              </abbr>
                            )}
                          </td>
                          <td>{texts.range}</td>
                          {powerSystem.components.length > 0 && (
                            <td>{power.components.join(", ") || "—"}</td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Powers;
