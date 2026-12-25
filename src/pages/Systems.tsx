import { Link, useLoaderData } from "react-router-dom";
import { SystemListSummary } from "@mod20/types";

/**
 * Every system, by name: its name and excerpt, from the list of system
 * summaries (one request for all of them)
 */
const Systems: React.FC = () => {
  const systems = useLoaderData() as SystemListSummary[];

  return (
    <div className="flex flex-col p-8">
      <h1 className="text-3xl">Systems</h1>
      {systems.map((system) => (
        <div key={system.id}>
          <Link to={`/systems/${system.slug}`}>{system.name}</Link>
          {system.excerpt && <p>{system.excerpt}</p>}
        </div>
      ))}
    </div>
  );
};

export default Systems;
