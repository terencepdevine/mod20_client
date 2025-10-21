import React, { useState, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import Card from "../Card/Card";
import "./Accordion.scss";

interface AccordionProps {
  heading: string;
  subheading?: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: ReactNode;
  defaultExpanded?: boolean;
}

export const Accordion: React.FC<AccordionProps> = ({
  heading,
  subheading,
  icon: Icon,
  children,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <Card>
      <div className="accordion">
        <button
          className={`accordion__header ${
            isExpanded ? "accordion__header--active" : ""
          }`}
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
        >
          {Icon && <Icon className="accordion__header-icon" />}
          <div className="accordion__header-content">
            {subheading && (
              <span className="accordion__subheading">{subheading}</span>
            )}
            <h4 className="accordion__heading">{heading}</h4>
          </div>
          <ChevronDownIcon
            className={`accordion__icon ${
              isExpanded ? "accordion__icon--expanded" : ""
            }`}
          />
        </button>
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              className="accordion__content"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ duration: 0.12, ease: "easeInOut" }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};

export default Accordion;
