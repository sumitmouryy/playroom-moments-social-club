export const STITCH_SCREEN_IDS = [
  "broup_login_screen_1",
  "broup_login_screen_2",
  "broup_login_screen_alphabetical_country_index",
  "chats_inbox_multi_select_batch_pin_delete",
  "chats_inbox_screen",
  "chats_inbox_swipe_to_pin_delete",
  "create_voice_room_4_digit_pin_circles",
  "create_voice_room_interactive_password_toggle",
  "create_voice_room_modal_screen",
  "direct_chat_attachment_action_drawer_expanded",
  "direct_chat_conversation_screen",
  "discover_hub_connected_moments_feed",
  "discover_hub_interactive_feature_tiles",
  "discover_hub_screen",
  "games_and_voice_rooms_hub_interactive_matchmaking_modal",
  "games_and_voice_rooms_hub_screen",
  "normal_voice_room_screen",
  "profile_me_screen",
  "video_room_watch_together_screen",
  "voice_room_interactive_related_all_popular_tabs",
  "voice_room_lobby_screen",
  "voice_room_popular_tab_screen",
  "voice_room_related_tab_screen",
  "voice_room_swipeable_tabs_slide_transitions",
  "weplay_broup_mobile_gaming_social_app",
] as const;

export type StitchScreenId = (typeof STITCH_SCREEN_IDS)[number];

export const HOME_SCREEN_ID: StitchScreenId = "games_and_voice_rooms_hub_screen";

export function parseStitchScreen(value: string | null): StitchScreenId {
  return STITCH_SCREEN_IDS.find((screenId) => screenId === value) ?? HOME_SCREEN_ID;
}

export function getStitchScreenUrl(screenId: StitchScreenId): string {
  return `/stitch/screens/${screenId}/code.html`;
}