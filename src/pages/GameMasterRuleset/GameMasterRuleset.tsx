import { useParams } from "react-router-dom";
import { SystemProvider } from "../../provider/SystemProvider";

const GameMasterRuleset: React.FC = () => {
  const { systemSlug } = useParams();

  if (!systemSlug) {
    return <h1>Error: Missing system ID</h1>;
  }

  return (
    <SystemProvider systemSlug={systemSlug as string}>
      <GameMasterRulesetContent />
    </SystemProvider>
  );
};

const GameMasterRulesetContent: React.FC = () => {
  return (
    <div className="content-wrap">
      <div className="content">
        <div className="content__main-wrapper">
          <div className="content__main">
            <h1>Game Master Ruleset</h1>
            <p>Content coming soon...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameMasterRuleset;
