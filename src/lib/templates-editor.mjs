// URL of the visual template editor served by templates.laravelmail.com.
// The editor itself lives there (Unlayer, save/export, AI copy tools); the
// laravelmail.com template page embeds it so people can edit in place.
export const TEMPLATES_EDITOR_ORIGIN = "https://templates.laravelmail.com";

const SLUG = /^[a-z0-9][a-z0-9._-]*$/i;

export function templateEditorUrl(slug, origin = TEMPLATES_EDITOR_ORIGIN) {
  if (typeof slug !== "string" || !SLUG.test(slug)) {
    throw new Error(`Invalid template slug: ${JSON.stringify(slug)}`);
  }
  return `${origin.replace(/\/$/, "")}/templates/${encodeURIComponent(slug)}/edit`;
}
