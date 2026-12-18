// Keys for rows that have no id yet (React keys and drag handles)
let nextDraftKey = 0;
export const newDraftKey = (): string => `draft-${nextDraftKey++}`;
