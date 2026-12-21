import React from "react";
import { Link } from "react-router-dom";
import { FeatGrantType, RoleColumn } from "@mod20/types";
import { formatScalingAmount } from "../../utils/scalingAmount";

interface FeatGrantTextProps {
  grant: FeatGrantType;
  systemSlug: string;
  columns: Pick<RoleColumn, "id" | "name">[]; // Column counts name a role column
  // What the system calls feats, lowercase: { singular: "feat", plural: "feats" }
  featLabels: { singular: string; plural: string };
}

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// Parts joined as 5e writes lists: "A", "A and B", "A, B and C" (or "or")
const joinParts = (parts: React.ReactNode[], conjunction: "and" | "or"): React.ReactNode =>
  parts.map((part, index) => (
    <React.Fragment key={index}>
      {index > 0 && (index === parts.length - 1 ? ` ${conjunction} ` : ", ")}
      {part}
    </React.Fragment>
  ));

/**
 * A feat grant as a sentence, linking each feat to its page and each
 * category to the feats index filtered to it:
 * - "You gain the Alert feat."
 * - "You gain one General feat of your choice."
 * - "You gain one of these feats of your choice: Archery or Defense."
 * - "You gain Fighting Style feats of your choice (number: Styles column)."
 */
export const FeatGrantText: React.FC<FeatGrantTextProps> = ({ grant, systemSlug, columns, featLabels }) => {
  const { singular: featLabel, plural } = featLabels;
  const featLinks = (grant.feats ?? []).map((feat) => (
    <Link key={feat.id} to={`/systems/${systemSlug}/feats/${feat.slug}`}>
      {feat.name}
    </Link>
  ));

  if (grant.type === "fixed") {
    return (
      <>
        You gain the {joinParts(featLinks, "and")} {featLinks.length === 1 ? featLabel : plural}.
      </>
    );
  }

  const fixedCount = grant.count.type === "fixed" ? grant.count.value : null;
  const amount = fixedCount !== null ? (NUMBER_WORDS[fixedCount] ?? String(fixedCount)) : "";
  const number = fixedCount === null ? ` (number: ${formatScalingAmount(grant.count, columns)})` : "";

  // Limited to some feats: name them
  if (featLinks.length) {
    return (
      <>
        You gain {amount ? `${amount} of these` : "a number of these"} {plural} of your choice
        {number}: {joinParts(featLinks, "or")}.
      </>
    );
  }

  const categoryLinks = grant.categories.map((category) => (
    <Link key={category.id} to={`/systems/${systemSlug}/feats?category=${category.slug}`}>
      {category.name}
    </Link>
  ));
  return (
    <>
      You gain {amount ? `${amount} ` : ""}
      {joinParts(categoryLinks, "or")} {fixedCount === 1 ? featLabel : plural} of your choice{number}.
    </>
  );
};
