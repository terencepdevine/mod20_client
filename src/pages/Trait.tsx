import { TraitType } from "@mod20/types";
import { getLabel } from "../utils/systemLabels";
import { useParams, useNavigation } from "react-router-dom";
import { motion } from "motion/react";
import { useTrait, useSystem } from "../hooks/useProvider";
import { TraitProvider } from "../provider/TraitProvider";
import { SystemProvider } from "../provider/SystemProvider";
import Hero from "../components/Hero/Hero";
import Loading from "../components/Loading/Loading";

const Trait: React.FC = () => {
  const { systemSlug, sectionSlug } = useParams();

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <TraitProvider
        systemSlug={systemSlug as string}
        sectionSlug={sectionSlug as string}
      >
        <TraitContent />
      </TraitProvider>
    </SystemProvider>
  );
};

const TraitContent: React.FC = () => {
  const navigation = useNavigation();
  const { data, isError, error } = useTrait();
  const { data: systemData } = useSystem();
  const trait = data as TraitType;


  // Show loading during navigation
  if (navigation.state === "loading" || !data) {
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

  return (
    <motion.div
      className="content-wrap"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
    >
      <Hero name={trait.name} backgroundImage={systemData?.backgroundImage} />
      <div className="content">
        <div className="content__main wysiwyg">
          {trait.description && (
            <div 
              className="trait-description" 
              dangerouslySetInnerHTML={{ __html: trait.description }} 
            />
          )}
          
          {!trait.description && (
            <p className="text-muted">No description available for this trait.</p>
          )}
        </div>
        <div className="content__sidebar">
          <div className="nav-page-wrap">
            <nav className="nav-page">
              <h4>{getLabel(systemData, "trait")} Details</h4>
              <div className="trait-meta">
                {trait.system && (
                  <p><strong>System:</strong> {systemData?.name || trait.system}</p>
                )}
                {trait.createdAt && (
                  <p><strong>Created:</strong> {new Date(trait.createdAt).toLocaleDateString()}</p>
                )}
              </div>
            </nav>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Trait;