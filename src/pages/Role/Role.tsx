import { useParams } from "react-router-dom";
import { RoleType } from "@mod20/types";
import { useRole, useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import { RoleProvider } from "../../provider/RoleProvider";
import { SystemProvider } from "../../provider/SystemProvider";
import Hero from "../../components/Hero/Hero";
import EntitySidebar from "../../components/EntitySidebar";
import { BreadcrumbItem } from "../../components/Breadcrumbs/Breadcrumbs";
import { joinWithComma } from "../../utils/joinWithComma";
import "./Role.scss";

const Role: React.FC = () => {
  const { systemSlug, sectionSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <RoleProvider
        systemSlug={systemSlug as string}
        sectionSlug={sectionSlug as string}
      >
        <RoleContent />
      </RoleProvider>
    </SystemProvider>
  );
};

const RoleContent: React.FC = () => {
  const { data, isPending, isError, error } = useRole();
  const { data: systemData } = useSystem();
  const role = data as RoleType;

  const {
    galleryImageUrls,
    backgroundImageUrl: roleBackgroundUrl,
  } = useEntityImages(role);
  const { backgroundImageUrl: systemBackgroundUrl } =
    useEntityImages(systemData);

  if (isPending) return <h1>Loading...</h1>;
  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  if (!data) {
    return <div>Error: Role data is missing.</div>;
  }

  const backgroundImageUrl = roleBackgroundUrl || systemBackgroundUrl;

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: systemData?.name || "System",
      href: `/systems/${systemData?.slug}`,
    },
    {
      label: "Roles",
    },
  ];

  const navItems = [
    { id: "hit-points", label: "Hit Points" },
    { id: "proficiencies", label: "Proficiencies" },
  ];

  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main">
          <Hero name={role.name} backgroundImage={backgroundImageUrl} breadcrumbs={breadcrumbs} />
          <div className="wysiwyg">

          {role.introduction && (
            <div
              id="introduction"
              className="text-lg"
              dangerouslySetInnerHTML={{ __html: role.introduction as string }}
            ></div>
          )}

          <div>
            <h2>Class Features</h2>
            <p>As a {role.name}, you gain the following class features.</p>
          </div>

          <div id="hit-points">
            <h3>Hit Points</h3>
            <p>
              <strong>Hit Points:</strong> 1d{role.hp_dice} per {role.name}{" "}
              level
            </p>
            <p>
              <strong>Hit Points at 1st Level:</strong> {role.hp_dice} + your{" "}
              {role.primaryAbility?.name || "primary ability"} modifier.
            </p>
            <p>
              <strong>Hit Points at Higher Levels:</strong> 1d{role.hp_dice} +
              your {role.primaryAbility?.name || "primary ability"} modifier per{" "}
              {role.name} level after 1st.
            </p>
          </div>

          <div id="proficiencies">
            <h3>Proficiencies</h3>
            {role.armorTaxonomies && (
              <p>
                <strong>Armor: </strong>
                {role.armorTaxonomies
                  ? joinWithComma(role.armorTaxonomies.map((item) => item.name))
                  : "None"}
              </p>
            )}
            {role.weaponTaxonomies && (
              <p>
                <strong>Weapons: </strong>
                {role.weaponTaxonomies
                  ? joinWithComma(
                      role.weaponTaxonomies.map((item) => item.name),
                    )
                  : "None"}
              </p>
            )}
            <p>
              <strong>Tools: </strong>
              {role.tools ? joinWithComma(role.tools) : "None"}
            </p>
            {role.savingThrows && (
              <p>
                <strong>Saving Throws: </strong>
                {role.savingThrows
                  ? joinWithComma(role.savingThrows)
                  : "None"}
              </p>
            )}
            {role.skills && (
              <p>
                <strong>Skills: </strong>
                {role.skills
                  ? joinWithComma(role.skills.map((item) => 
                      item.relatedAbility 
                        ? `${item.name} (${item.relatedAbility.name})`
                        : item.name
                    ))
                  : "None"}
              </p>
            )}
          </div>
          </div>
        </div>
        <EntitySidebar
          entityName={role.name}
          galleryImageUrls={galleryImageUrls}
          characterSheets={role.characterSheets}
          category="roles"
          navItems={navItems}
        />
      </div>
    </div>
  );
};

export default Role;
