import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DownloadableFileType } from "@mod20/types";
import { QueueListIcon } from "@heroicons/react/16/solid";
import ImageGallery from "../ImageGallery/ImageGallery";
import CharacterSheetsList from "../CharacterSheetsList";

interface NavItem {
  id: string;
  label: string;
}

interface EntitySidebarProps {
  entityName: string;
  galleryImageUrls: string[];
  characterSheets?: DownloadableFileType[];
  category: 'roles' | 'races' | 'systems';
  navItems: NavItem[];
}

export const EntitySidebar: React.FC<EntitySidebarProps> = ({
  entityName,
  galleryImageUrls,
  characterSheets,
  category,
  navItems,
}) => {
  const [activeSection, setActiveSection] = useState("introduction");

  useEffect(() => {
    const allSections = ["introduction", ...navItems.map(item => item.id)];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-100px 0px -80% 0px",
        threshold: 0,
      }
    );

    allSections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      allSections.forEach((id) => {
        const element = document.getElementById(id);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, [navItems]);

  return (
    <div className="content__sidebar">
      {galleryImageUrls.length > 0 && (
        <ImageGallery
          images={galleryImageUrls}
          basePath=""
          alt={`${entityName} images`}
        />
      )}

      {characterSheets && characterSheets.length > 0 && (
        <CharacterSheetsList sheets={characterSheets} category={category} />
      )}

      <div className="nav-page-wrap">
        <nav className="nav-page">
          <h4 className="nav-page__heading">
            <QueueListIcon className="nav-page__icon" />
            On This Page
          </h4>
          <ul className="nav-page__list">
            <li className="nav-page__item">
              <Link
                to="#introduction"
                className={`nav-page__link ${activeSection === "introduction" ? "nav-page__link--active" : ""}`}
              >
                Introduction
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.id} className="nav-page__item">
                <Link
                  to={`#${item.id}`}
                  className={`nav-page__link ${activeSection === item.id ? "nav-page__link--active" : ""}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default EntitySidebar;
