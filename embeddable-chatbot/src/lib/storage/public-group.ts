import type { GroupRecord } from './adapter';

/** Fields the public widget needs for branding; owner data and prompts stay private. */
export function publicGroup(g: GroupRecord) {
  return {
    id: g.id,
    name: g.name,
    slug: g.slug,
    botName: g.botName,
    welcomeMessage: g.welcomeMessage,
    accentColor: g.accentColor,
    position: g.position,
    quickPrompts: g.quickPrompts,
  };
}
