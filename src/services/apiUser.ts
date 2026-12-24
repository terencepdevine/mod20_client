import { UserRole, UserType } from "@mod20/types";
import { saveItem, saveWithToken } from "./apiClient";

export interface SignedIn {
  token: string;
  user: UserType;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
}

export const login = async (email: string, password: string): Promise<SignedIn> => {
  const { token, data } = await saveWithToken<UserType>("/users/login", { email, password }, "Login failed");
  return { token, user: data };
};

/** A new account (always a normal user; an admin can then change its role) */
export const signup = async (input: SignupInput): Promise<SignedIn> => {
  const { token, data } = await saveWithToken<UserType>("/users/signup", input, "Failed to create the account");
  return { token, user: data };
};

/** Changes a user's role (admins only) */
export const setUserRole = (userId: string, role: UserRole): Promise<UserType> =>
  saveItem("PATCH", `/users/${userId}`, { role }, "Failed to change the role");
