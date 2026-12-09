export const STITCH_HTML_SCREEN_IDS = [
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

export const STITCH_REFERENCE_SCREEN_IDS = [
  "weplay_games_and_voice_rooms.png",
  "pastel_gradient_profile_screen.png",
  "whatsapp_image_2026_11_20_at_11.46.59.jpeg",
  "whatsapp_image_2026_11_20_at_11.49.40.jpeg",
  "whatsapp_image_2026_11_21_at_18.10.24.jpeg",
] as const;

export const STITCH_SCREEN_IDS = [
  ...STITCH_HTML_SCREEN_IDS,
  ...STITCH_REFERENCE_SCREEN_IDS,
] as const;

export type StitchHtmlScreenId = (typeof STITCH_HTML_SCREEN_IDS)[number];
export type StitchReferenceScreenId = (typeof STITCH_REFERENCE_SCREEN_IDS)[number];
export type StitchScreenId = (typeof STITCH_SCREEN_IDS)[number];

const SCREENSHOT_SCREEN_REDIRECTS: Record<StitchReferenceScreenId, StitchHtmlScreenId> = {
  "weplay_games_and_voice_rooms.png": "games_and_voice_rooms_hub_screen",
  "pastel_gradient_profile_screen.png": "profile_me_screen",
  "whatsapp_image_2026_11_20_at_11.46.59.jpeg": "direct_chat_conversation_screen",
  "whatsapp_image_2026_11_20_at_11.49.40.jpeg": "direct_chat_attachment_action_drawer_expanded",
  "whatsapp_image_2026_11_21_at_18.10.24.jpeg": "normal_voice_room_screen",
};

export const HOME_SCREEN_ID: StitchScreenId = "games_and_voice_rooms_hub_screen";

export function parseStitchScreen(value: string | null): StitchScreenId {
  return STITCH_SCREEN_IDS.find((screenId) => screenId === value) ?? HOME_SCREEN_ID;
}

export function isStitchReferenceScreen(screenId: StitchScreenId): screenId is StitchReferenceScreenId {
  return STITCH_REFERENCE_SCREEN_IDS.some((referenceId) => referenceId === screenId);
}

export function resolveStitchHtmlScreenId(screenId: StitchScreenId): StitchHtmlScreenId {
  return isStitchReferenceScreen(screenId) ? SCREENSHOT_SCREEN_REDIRECTS[screenId] : screenId;
}

export function getStitchScreenUrl(screenId: StitchScreenId): string {
  const htmlScreenId = resolveStitchHtmlScreenId(screenId);
  return `/stitch/screens/${htmlScreenId}/code.html`;
}