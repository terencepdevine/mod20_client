import React from "react";
import Tooltip from "../Tooltip/Tooltip";
import { hasText } from "../../utils/htmlUtils";
import "./RulesTerm.scss";

interface RulesTermProps {
  name: string;
  description?: string; // Rich text rules (a list item's description)
  // Where the rules are on the page ("#property-..."); without it they show
  // in a tooltip
  href?: string;
}

/**
 * A rules term, such as a weapon property, that leads to its rules: a link
 * to them on the page, or a tooltip on hover and focus. A term without
 * rules is plain text.
 */
export const RulesTerm: React.FC<RulesTermProps> = ({ name, description, href }) => {
  if (href) {
    return (
      <a className="rules-term rules-term--link" href={href}>
        {name}
      </a>
    );
  }
  if (!hasText(description)) return <>{name}</>;

  return (
    <Tooltip
      content={
        <div className="rules-term__rules text-s" dangerouslySetInnerHTML={{ __html: description }} />
      }
    >
      <button type="button" className="rules-term">
        {name}
      </button>
    </Tooltip>
  );
};
