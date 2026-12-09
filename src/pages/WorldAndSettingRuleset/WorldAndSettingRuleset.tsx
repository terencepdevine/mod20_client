import { useParams } from "react-router-dom";
import { SystemProvider } from "../../provider/SystemProvider";

const WorldAndSettingRuleset: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system ID</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <WorldAndSettingRulesetContent />
    </SystemProvider>
  );
};

const WorldAndSettingRulesetContent: React.FC = () => {
  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__main">
            <h1>World and Setting Ruleset</h1>
            <p>Content coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorldAndSettingRuleset;
