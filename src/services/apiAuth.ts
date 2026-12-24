import { saveItem } from "./apiClient";

/**
 * Asks for a password reset email. The API answers the same whether or not
 * the address has an account; returns its message.
 */
export const requestPasswordReset = async (email: string): Promise<string> =>
  (await saveItem<{ message: string }>("POST", "/users/forgotPassword", { email }, "Failed sending the reset email")).message;

/** Sets a new password with the token from a reset email */
export const resetPassword = async (token: string, password: string, passwordConfirm: string): Promise<void> => {
  await saveItem("PATCH", `/users/resetPassword/${encodeURIComponent(token)}`, { password, passwordConfirm }, "Failed resetting the password");
};
