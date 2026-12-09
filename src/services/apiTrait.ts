import { TraitInput, TraitType } from "@mod20/types";
import { getAuthHeaders } from "../utils/fetchWithAuth";

const API_URL = "http://127.0.0.1:3000/api/v1";

// Traits belong to a system and their slugs are only unique within it
const traitsUrl = (systemSlug: string) =>
  `${API_URL}/systems/${systemSlug}/traits`;

const errorMessage = async (res: Response, fallback: string) => {
  const errorData = await res
    .json()
    .catch(() => ({ message: res.statusText }));
  return errorData.message || fallback;
};

export async function getTraits(systemSlug: string): Promise<TraitType[]> {
  const res = await fetch(traitsUrl(systemSlug));
  if (!res.ok) throw new Error(`Failed getting traits for ${systemSlug}`);

  const { data }: { data: TraitType[] } = await res.json();
  return data;
}

export async function getTrait(
  systemSlug: string,
  traitSlug: string,
): Promise<TraitType> {
  const res = await fetch(`${traitsUrl(systemSlug)}/${traitSlug}`);
  if (!res.ok) throw new Error(`Failed getting trait ${traitSlug}`);

  const { data }: { data: { trait: TraitType } } = await res.json();
  return data.trait;
}

export async function createTrait(
  systemSlug: string,
  newTrait: TraitInput,
): Promise<TraitType> {
  const res = await fetch(traitsUrl(systemSlug), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(newTrait),
  });

  if (!res.ok) {
    throw new Error(
      `Failed to create trait: ${await errorMessage(res, "Unknown error")}`,
    );
  }

  const { data }: { data: { trait: TraitType } } = await res.json();
  return data.trait;
}

export async function updateTrait(
  systemSlug: string,
  traitSlug: string,
  updatedTrait: Partial<TraitInput>,
): Promise<TraitType> {
  const res = await fetch(`${traitsUrl(systemSlug)}/${traitSlug}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(updatedTrait),
  });

  if (!res.ok) {
    throw new Error(
      `Failed to update trait: ${await errorMessage(res, "Unknown error")}`,
    );
  }

  const { data }: { data: { trait: TraitType } } = await res.json();
  return data.trait;
}

export async function deleteTrait(
  systemSlug: string,
  traitSlug: string,
): Promise<void> {
  const res = await fetch(`${traitsUrl(systemSlug)}/${traitSlug}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error(
      `Failed to delete trait: ${await errorMessage(res, "Unknown error")}`,
    );
  }
}
