import homeReference from "@/assets/stitch-references/home-reference.png.asset.json";
import profileReference from "@/assets/stitch-references/profile-reference.png.asset.json";
import whatsappAttachmentReference from "@/assets/stitch-references/whatsapp-attachment-reference.png.asset.json";
import whatsappChatReference from "@/assets/stitch-references/whatsapp-chat-reference.png.asset.json";
import whatsappVoiceRoomReference from "@/assets/stitch-references/whatsapp-voice-room-reference.png.asset.json";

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

export const STITCH_SCREEN_REFERENCES: Record<StitchReferenceScreenId, string> = {
  "weplay_games_and_voice_rooms.png": homeReference.url,
  "pastel_gradient_profile_screen.png": profileReference.url,
  "whatsapp_image_2026_11_20_at_11.46.59.jpeg": whatsappChatReference.url,
  "whatsapp_image_2026_11_20_at_11.49.40.jpeg": whatsappAttachmentReference.url,
  "whatsapp_image_2026_11_21_at_18.10.24.jpeg": whatsappVoiceRoomReference.url,
};

export const HOME_SCREEN_ID: StitchScreenId = "games_and_voice_rooms_hub_screen";

export function parseStitchScreen(value: string | null): StitchScreenId {
  return STITCH_SCREEN_IDS.find((screenId) => screenId === value) ?? HOME_SCREEN_ID;
}

export function isStitchReferenceScreen(screenId: StitchScreenId): screenId is StitchReferenceScreenId {
  return STITCH_REFERENCE_SCREEN_IDS.some((referenceId) => referenceId === screenId);
}

export function getStitchScreenUrl(screenId: StitchHtmlScreenId): string {
  return `/stitch/screens/${screenId}/code.html`;
}