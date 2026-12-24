import { SubroleInput, SubroleType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

const subrolesUrl = (systemSlug: string, roleSlug: string) =>
  `${API_URL}/systems/${systemSlug}/roles/${roleSlug}/subroles`;

// The API's error message, or a fallback
const errorMessage = async (res: Response, fallback: string): Promise<string> => {
  const body = await res.json().catch(() => ({}));
  return body.message || `${fallback} (${res.status})`;
};

/**
 * One subrole, with its features and its role's summary (columns, subrole level)
 */
export async function getSubrole(
  systemSlug: string,
  roleSlug: string,
  subroleSlug: string,
): Promise<SubroleType> {
  const res = await fetch(`${subrolesUrl(systemSlug, roleSlug)}/${subroleSlug}`);
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting subrole ${subroleSlug}`));

  const { data }: { data: { subrole: SubroleType } } = await res.json();
  return data.subrole;
}

export async function createSubrole(
  systemSlug: string,
  roleSlug: string,
  subrole: SubroleInput,
): Promise<SubroleType> {
  const res = await fetch(subrolesUrl(systemSlug, roleSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(subrole),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed creating subrole"));

  const { data }: { data: { subrole: SubroleType } } = await res.json();
  return data.subrole;
}

export async function updateSubrole(
  systemSlug: string,
  roleSlug: string,
  subroleSlug: string,
  subrole: Partial<SubroleInput>,
): Promise<SubroleType> {
  const res = await fetch(`${subrolesUrl(systemSlug, roleSlug)}/${subroleSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(subrole),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed updating subrole ${subroleSlug}`));

  const { data }: { data: { subrole: SubroleType } } = await res.json();
  return data.subrole;
}

export async function deleteSubrole(
  systemSlug: string,
  roleSlug: string,
  subroleSlug: string,
): Promise<void> {
  const res = await fetch(`${subrolesUrl(systemSlug, roleSlug)}/${subroleSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await errorMessage(res, `Failed deleting subrole ${subroleSlug}`));
}

/**
 * A role's subroles, by name, with their casting
 */
export async function getSubroles(systemSlug: string, roleSlug: string): Promise<SubroleType[]> {
  const res = await fetch(subrolesUrl(systemSlug, roleSlug));
  if (!res.ok) throw new Error(await errorMessage(res, `Failed getting the subroles of ${roleSlug}`));

  const { data }: { data: { subroles: SubroleType[] } } = await res.json();
  return data.subroles;
}
