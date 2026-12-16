import { useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { SystemProvider } from "../../provider/SystemProvider";
import { useSystem } from "../../hooks/useProvider";
import { useEntityImages } from "../../hooks/useImages";
import Hero from "../../components/Hero/Hero";
import Loading from "../../components/Loading/Loading";
import { Breadcrumbs, type BreadcrumbItem } from "@mds/ui";

const Equipment: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system slug</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug}>
      <EquipmentContent />
    </SystemProvider>
  );
};

const EquipmentContent: React.FC = () => {
  const navigation = useNavigation();
  const { data: system, isError, error } = useSystem();
  const { backgroundImageUrl: systemBackgroundUrl } = useEntityImages(system);

  if (navigation.state === "loading" || !system) {
    return (
      <div className="content-wrap">
        <div className="content">
          <Loading />
        </div>
      </div>
    );
  }

  if (isError && error !== null)
    return <h1>Error: {error.message || "Something went wrong"}</h1>;

  const breadcrumbs: BreadcrumbItem[] = [
    {
      label: system?.name || "System",
      href: `/systems/${system?.slug}`,
    },
    {
      label: "Equipment",
    },
  ];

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
          <Hero
            name="Equipment"
            backgroundImage={systemBackgroundUrl}
            hideSpeaker
            hideMenu
          />
          <div className="content__main wysiwyg">
            <p>Equipment content coming soon.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Equipment;
