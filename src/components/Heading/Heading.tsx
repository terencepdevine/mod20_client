import React from "react";
import { LinkIcon } from "@heroicons/react/20/solid";
import "./Heading.scss";

type HeadingSize = "small" | "medium" | "large";

interface HeadingProps {
  children: React.ReactNode;
  size?: HeadingSize;
  id?: string;
}

const headingTagMap: Record<HeadingSize, keyof JSX.IntrinsicElements> = {
  small: "h4",
  medium: "h3",
  large: "h2",
};

export const Heading: React.FC<HeadingProps> = ({
  children,
  size = "medium",
  id,
}) => {
  const Tag = headingTagMap[size];

  const handleCopyLink = () => {
    if (id) {
      const url = `${window.location.pathname}#${id}`;
      navigator.clipboard.writeText(window.location.origin + url);
    }
  };

  return (
    <Tag id={id} className={`heading heading--${size}`}>
      <span className="heading__text">{children}</span>
      {id && (
        <button
          className="heading__link-button"
          onClick={handleCopyLink}
          aria-label="Copy link to section"
        >
          <LinkIcon className="heading__link-icon" />
        </button>
      )}
    </Tag>
  );
};
