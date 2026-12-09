import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { LinkIcon } from "@heroicons/react/20/solid";
import "./Heading.scss";
import IconLink from "../IconLink/IconLink";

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
  const [showCopied, setShowCopied] = useState(false);

  useEffect(() => {
    if (showCopied) {
      const timer = setTimeout(() => {
        setShowCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showCopied]);

  const handleCopyLink = () => {
    if (id) {
      const url = `${window.location.pathname}#${id}`;
      navigator.clipboard.writeText(window.location.origin + url);
      setShowCopied(true);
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
          <IconLink className="heading__icon-link" />
          <AnimatePresence>
            {showCopied && (
              <motion.span
                className="heading__copied-tooltip"
                initial={{ opacity: 0, x: "-50%", y: -4 }}
                animate={{ opacity: 1, x: "-50%", y: 0 }}
                exit={{ opacity: 0, x: "-50%", y: 4 }}
                transition={{ duration: 0.2 }}
              >
                Copied
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      )}
      <div className="heading__divider"></div>
    </Tag>
  );
};
