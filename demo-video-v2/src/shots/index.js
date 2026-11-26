// Map every plan.json shot id to a view and a builder. Builders receive the master timeline.
import {HookView, buildHook, EngineView, buildEngine, VideoView, buildVideo, EmbedView, buildEmbed, QuorumTitleView, buildQuorumTitle, OutroView, buildOutro, KiroView, buildKiro, buildSubs} from './scenes.jsx';
const videoIds = ['d_home', 'd_docs', 'd_chat1', 'd_chat2', 'd_dash', 'd_logs', 'q_create', 'q_settings', 'q_judging', 'q_people', 'q_subs', 'q_score', 'q_arena', 'q_board'];
export const SHOT_VIEWS = {hook: HookView, engine: EngineView, d_embed: EmbedView, q_title: QuorumTitleView, kiro: KiroView, outro: OutroView,
  ...Object.fromEntries(videoIds.map(id => [id, VideoView]))};
export const SHOT_BUILDERS = {hook: buildHook, engine: buildEngine, d_embed: buildEmbed, q_title: buildQuorumTitle, kiro: buildKiro, outro: buildOutro,
  ...Object.fromEntries(videoIds.map(id => [id, buildVideo(id)])), subs: buildSubs};
