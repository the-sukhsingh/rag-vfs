// Map every plan.json shot id to a view and a builder. Builders receive the master timeline.
import {HookView, buildHook, EngineView, buildEngine, VideoView, buildVideo, EmbedView, buildEmbed, QuorumTitleView, buildQuorumTitle, OutroView, buildOutro, buildSubs} from './scenes.jsx';
export const SHOT_VIEWS = {hook: HookView, engine: EngineView, d_home: VideoView, d_chat1: VideoView, d_chat2: VideoView, d_dash: VideoView,
  d_embed: EmbedView, q_title: QuorumTitleView, q_hacks: VideoView, q_score: VideoView, q_board: VideoView, outro: OutroView};
export const SHOT_BUILDERS = {hook: buildHook, engine: buildEngine, d_home: buildVideo('d_home'), d_chat1: buildVideo('d_chat1'), d_chat2: buildVideo('d_chat2'),
  d_dash: buildVideo('d_dash'), d_embed: buildEmbed, q_title: buildQuorumTitle, q_hacks: buildVideo('q_hacks'), q_score: buildVideo('q_score'),
  q_board: buildVideo('q_board'), outro: buildOutro, subs: buildSubs};
