import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TrashIcon } from "@heroicons/react/16/solid";
import Button from "../../components/Button/Button";
import Loading from "../../components/Loading/Loading";
import { getSystems } from "../../services/apiSystem";
import { useDeleteSystem } from "../../hooks/useDeleteSystem";

const AdminSystems: React.FC = () => {
  const { data: systems, isPending, isError, error } = useQuery({
    queryKey: ["systems"],
    queryFn: getSystems,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus to reduce flashing
  });

  const { mutate: deleteSystem, isPending: isDeleting } = useDeleteSystem();

  const handleDelete = (systemSlug: string, systemName: string) => {
    if (window.confirm(`Are you sure you want to delete "${systemName}"? This cannot be undone.`)) {
      deleteSystem({ systemSlug });
    }
  };

  // Only show loading if we don't have any data at all
  if (isPending && !systems) {
    return <Loading message="Loading systems..." className="content-wrap" />;
  }

  if (isError) {
    return (
      <div className="content-wrap">
        <div className="error-message">
          Error: {error?.message || "Failed to load systems"}
        </div>
      </div>
    );
  }

  return (
    <div className="content-wrap" style={{ minHeight: '200px' }}>
      <div className="flex justify-between items-center mb-4">
        <h1>Systems</h1>
        <Button to="/admin/systems/new" type="link">
          Create System
        </Button>
      </div>
      <ul>
        {systems?.map((system) => {
          return (
            <li key={system.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <Link to={`/admin/systems/${system.slug}`}>{system.name}</Link>
              <button
                onClick={() => handleDelete(system.slug, system.name)}
                disabled={isDeleting}
                style={{
                  padding: '4px 8px',
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--border-radius-sm)',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  opacity: isDeleting ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <TrashIcon style={{ width: '16px', height: '16px' }} />
                Delete
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default AdminSystems;
