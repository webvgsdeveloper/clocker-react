// utils/avatar.ts

// Brand tokens (vgsdarkblue / vgswhite) as raw values, because the SVG is
// rendered as an image and cannot read the Tailwind theme.
const BACKGROUND = "#0c224b";
const FOREGROUND = "#ffffff";

export const getInitials = (name?: string | null): string =>
  String(name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "U";

// Local placeholder avatar: initials on the brand color, no external request.
export const avatarPlaceholder = (name: string = "User"): string => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect width="64" height="64" fill="${BACKGROUND}"/>` +
    `<text x="50%" y="50%" dy=".35em" text-anchor="middle" fill="${FOREGROUND}" ` +
    `font-family="Poppins, system-ui, sans-serif" font-size="26" font-weight="500">` +
    `${getInitials(name).replace(/[<>&"']/g, "")}</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
