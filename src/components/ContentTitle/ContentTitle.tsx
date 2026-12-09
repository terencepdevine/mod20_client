import React, { useState, useEffect, useRef } from "react";
import "./ContentTitle.scss";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  EllipsisVerticalIcon,
  EyeIcon,
  TrashIcon,
} from "@heroicons/react/16/solid";
import Tooltip from "../Tooltip/Tooltip";
import IconD20 from "../IconD20/IconD20";
import Button from "../Button/Button";

interface ContentTitleProps {
  children: React.ReactNode;
  className?: string;
  systemSlug?: string;
  sectionSlug?: string;
  sectionType?: string;
  onDelete?: () => void;
  isDeleting?: boolean;
  entityName?: string;
  entityType?: string;
  onSave?: () => void;
  isSaving?: boolean;
  saveButtonText?: string;
  saveButtonTargetId?: string;
}

export const ContentTitle: React.FC<ContentTitleProps> = ({
  children,
  className = "",
  systemSlug,
  sectionSlug,
  sectionType,
  onDelete,
  isDeleting = false,
  entityName,
  entityType = "item",
  onSave,
  isSaving = false,
  saveButtonText = "Save",
  saveButtonTargetId = "primary-save-button",
}) => {
  const [showSaveButton, setShowSaveButton] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  let linkTo = "";
  let linkLabel = "";

  if (systemSlug && sectionSlug && sectionType) {
    linkTo = `/systems/${systemSlug}/${sectionType}/${sectionSlug}`;
    linkLabel = "View Item";
  } else if (systemSlug) {
    linkTo = `/systems/${systemSlug}`;
    linkLabel = "View System";
  }

  useEffect(() => {
    if (!onSave || !saveButtonTargetId) return;

    const targetElement = document.getElementById(saveButtonTargetId);
    if (!targetElement) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        setShowSaveButton(!entry.isIntersecting);
      },
      {
        threshold: 0,
        rootMargin: "-80px 0px 0px 0px",
      },
    );

    observerRef.current.observe(targetElement);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [onSave, saveButtonTargetId]);

  const handleDelete = () => {
    if (!onDelete || !entityName) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete the ${entityType} "${entityName}"? This will permanently delete ALL related data. This action cannot be undone.`,
    );

    if (confirmDelete) {
      onDelete();
    }
  };

  const optionsMenu = (
    <div className="content-title__options-menu">
      {onDelete && entityName && (
        <button
          className="content-title__option content-title__option--danger"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <TrashIcon className="w-4 h-4" />
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      )}
    </div>
  );

  return (
    <div className="content-title">
      <h1 className={`content-title__text ${className}`.trim()}>{children}</h1>
      <div className="content-title__links">
        {linkTo && (
          <Link
            to={linkTo}
            className="content-title__link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <EyeIcon className="w-4 h-4" />
            {linkLabel}
          </Link>
        )}
        <Tooltip
          content={optionsMenu}
          trigger="click"
          position="bottom-start"
          contentClassName="tooltip--menu"
        >
          <button className="content-title__link">
            <EllipsisVerticalIcon className="w-4 h-4" />
            Options
          </button>
        </Tooltip>
      </div>
      <AnimatePresence>
        {onSave && showSaveButton && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            <Button
              onClick={onSave}
              disabled={isSaving}
              type="button"
              variant="primary"
              size="base"
              icon={IconD20}
            >
              {isSaving ? "Saving..." : saveButtonText}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContentTitle;
