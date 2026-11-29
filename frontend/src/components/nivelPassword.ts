export function nivelPassword(password: string): string {
  const tipos = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((r) =>
    r.test(password)
  ).length;

  if (password.length >= 10 && tipos >= 3) return "Segura";
  if (password.length >= 8 && tipos >= 2) return "Media";
  return "No segura";
}