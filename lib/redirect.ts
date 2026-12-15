import { redirect } from "next/navigation";

// Redirect to a page and show a message there (like Flask's flash + redirect).
export function redirectWithMessage(path: string, message: string): never {
  redirect(`${path}?message=${encodeURIComponent(message)}`);
}

export function redirectWithError(path: string, error: string): never {
  redirect(`${path}?error=${encodeURIComponent(error)}`);
}
