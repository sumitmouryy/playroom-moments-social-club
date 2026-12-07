import { useEffect, useRef, useState } from "react";

import {
  getStitchScreenUrl,
  HOME_SCREEN_ID,
  isStitchReferenceScreen,
  parseStitchScreen,
  STITCH_SCREEN_REFERENCES,
  type StitchScreenId,
} from "@/lib/stitch-screens";

type PendingAction =
  | { type: "open-game"; game: "whos-the-spy" | "ludo" | "jackaroo" }
  | { type: "open-moments" }
  | { type: "open-feature"; feature: "church" | "family" | "nearby" };

const ROOM_LIST_SCREENS = new Set<StitchScreenId>([
  "voice_room_lobby_screen",
  "voice_room_related_tab_screen",
  "voice_room_popular_tab_screen",
  "voice_room_interactive_related_all_popular_tabs",
  "voice_room_swipeable_tabs_slide_transitions",
]);

const CREATE_ROOM_SCREENS = new Set<StitchScreenId>([
  "create_voice_room_modal_screen",
  "create_voice_room_interactive_password_toggle",
  "create_voice_room_4_digit_pin_circles",
]);

const LOGIN_SCREENS = new Set<StitchScreenId>([
  "broup_login_screen_1",
  "broup_login_screen_2",
  "broup_login_screen_alphabetical_country_index",
  "weplay_broup_mobile_gaming_social_app",
]);

function normalizedText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function isPrimaryTabBar(navText: string): boolean {
  const text = normalizedText(navText);
  return (
    (text.includes("BroUp") || text.includes("WePlay")) &&
    ["Voice Room", "Chats", "Discover", "Me"].every((label) => text.includes(label))
  );
}

function primaryTabScreen(label: string): StitchScreenId | null {
  if (label.includes("Voice Room")) return "voice_room_lobby_screen";
  if (label.includes("Chats")) return "chats_inbox_screen";
  if (label.includes("Discover")) return "discover_hub_screen";
  if (label.includes("Me")) return "profile_me_screen";
  if (label.includes("BroUp") || label.includes("WePlay")) return HOME_SCREEN_ID;
  return null;
}

function resolveTarget(target: EventTarget | null): Element | null {
  const node = target as { nodeType?: number; parentElement?: Element | null } | null;
  if (!node) return null;
  if (node.nodeType === 1) return node as Element;
  return node.parentElement ?? null;
}

export function StitchExperience() {
  const [screenId, setScreenId] = useState<StitchScreenId>(HOME_SCREEN_ID);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const currentScreenRef = useRef<StitchScreenId>(HOME_SCREEN_ID);
  const previousScreenRef = useRef<StitchScreenId>(HOME_SCREEN_ID);
  const pendingActionRef = useRef<PendingAction | null>(null);
  const bridgeHandlerRef = useRef<(frame: HTMLIFrameElement) => void>(() => {});

  currentScreenRef.current = screenId;

  useEffect(() => {
    const initialScreen = parseStitchScreen(new URL(window.location.href).searchParams.get("screen"));
    currentScreenRef.current = initialScreen;
    setScreenId(initialScreen);

    const syncFromHistory = () => {
      const nextScreen = parseStitchScreen(new URL(window.location.href).searchParams.get("screen"));
      currentScreenRef.current = nextScreen;
      pendingActionRef.current = null;
      setScreenId(nextScreen);
    };

    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, []);

  const visitScreen = (nextScreen: StitchScreenId, action: PendingAction | null = null) => {
    const currentScreen = currentScreenRef.current;
    if (currentScreen !== nextScreen) previousScreenRef.current = currentScreen;
    currentScreenRef.current = nextScreen;
    pendingActionRef.current = action;
    setScreenId(nextScreen);

    const url = new URL(window.location.href);
    if (nextScreen === HOME_SCREEN_ID) {
      url.searchParams.delete("screen");
    } else {
      url.searchParams.set("screen", nextScreen);
    }
    window.history.pushState({ screen: nextScreen }, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const returnToPreviousScreen = () => {
    visitScreen(previousScreenRef.current);
  };

  const handleFrameLoad = (frame: HTMLIFrameElement) => {
    const childDocument = frame.contentDocument;
    if (!childDocument) return;

    const loadedScreen = currentScreenRef.current;
    childDocument.addEventListener(
      "click",
      (clickEvent) => {
        const element = resolveTarget(clickEvent.target);
        if (!element) return;

        const control = element.closest("button, a, [role='button']") ?? element;
        const accessibleName = normalizedText(
          control.getAttribute("aria-label") ?? control.textContent ?? "",
        );
        const controlText = normalizedText(control.textContent ?? "");
        const nav = control.closest("nav");
        const navText = nav?.textContent ?? "";

        if (nav && isPrimaryTabBar(navText)) {
          const nextScreen = primaryTabScreen(accessibleName || controlText);
          if (nextScreen) {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen(nextScreen);
            return;
          }
        }

        if (loadedScreen === HOME_SCREEN_ID) {
          const banner = element.closest<HTMLElement>("[data-purpose^='banner-']");
          const bannerId = banner?.dataset["purpose"]?.replace("banner-", "");
          if (bannerId === "whos-the-spy" || bannerId === "ludo" || bannerId === "jackaroo") {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen("games_and_voice_rooms_hub_interactive_matchmaking_modal", {
              type: "open-game",
              game: bannerId,
            });
            return;
          }

          if (accessibleName.includes("In Voice Room")) {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen("normal_voice_room_screen");
            return;
          }
        }

        if (
          loadedScreen === "games_and_voice_rooms_hub_screen" &&
          accessibleName.includes("Game Room")
        ) {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("games_and_voice_rooms_hub_interactive_matchmaking_modal", {
            type: "open-game",
            game: "whos-the-spy",
          });
          return;
        }

        if (ROOM_LIST_SCREENS.has(loadedScreen)) {
          const topRegion = element.closest("[data-purpose*='top-navigation']") ?? nav;
          const topRegionText = normalizedText(topRegion?.textContent ?? "");
          const isRoomTabRegion = ["Related", "All", "Popular"].every((label) =>
            topRegionText.includes(label),
          );

          if (isRoomTabRegion && loadedScreen === "voice_room_lobby_screen") {
            if (accessibleName === "Related" || controlText === "Related") {
              clickEvent.preventDefault();
              clickEvent.stopImmediatePropagation();
              visitScreen("voice_room_related_tab_screen");
              return;
            }
            if (accessibleName === "Popular" || controlText === "Popular") {
              clickEvent.preventDefault();
              clickEvent.stopImmediatePropagation();
              visitScreen("voice_room_popular_tab_screen");
              return;
            }
          }

          const createRoom = accessibleName.includes("Create Voice Room") || accessibleName === "Create Room";
          if (createRoom) {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen("create_voice_room_4_digit_pin_circles");
            return;
          }

          const roomItem = element.closest(
            "[data-purpose^='room-card-'], [data-purpose='room-item']",
          );
          if (roomItem) {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen("normal_voice_room_screen");
            return;
          }
        }

        if (
          loadedScreen === "chats_inbox_screen" &&
          element.closest("#chat-list-scroll > div")
        ) {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("direct_chat_conversation_screen");
          return;
        }

        if (loadedScreen === "chats_inbox_screen" && accessibleName === "Inbox drawer") {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("chats_inbox_swipe_to_pin_delete");
          return;
        }

        if (
          loadedScreen === "direct_chat_conversation_screen" &&
          accessibleName === "More Actions"
        ) {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("direct_chat_attachment_action_drawer_expanded");
          return;
        }

        if (
          loadedScreen === "direct_chat_attachment_action_drawer_expanded" &&
          (accessibleName === "Go Back" || accessibleName === "System Back")
        ) {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("direct_chat_conversation_screen");
          return;
        }

        if (loadedScreen === "discover_hub_screen" || loadedScreen === "discover_hub_interactive_feature_tiles") {
          if (element.closest(".moments-card")) {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen("discover_hub_connected_moments_feed", { type: "open-moments" });
            return;
          }

          if (loadedScreen === "discover_hub_screen") {
            const tile = element.closest<HTMLElement>(".feature-card");
            const feature = normalizedText(tile?.textContent ?? "").toLowerCase();
            if (feature === "church" || feature === "family" || feature === "nearby") {
              clickEvent.preventDefault();
              clickEvent.stopImmediatePropagation();
              visitScreen("discover_hub_interactive_feature_tiles", {
                type: "open-feature",
                feature,
              });
              return;
            }
          }
        }

        if (CREATE_ROOM_SCREENS.has(loadedScreen)) {
          if (accessibleName === "Close modal" || accessibleName === "Back") {
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            returnToPreviousScreen();
            return;
          }

          if (element.closest("#confirm-btn")) {
            const modes = Array.from(childDocument.querySelectorAll<HTMLElement>(".room-mode-card"));
            const selectedMode = modes.find((mode) => mode.classList.contains("border-[#4FC3F7]"));
            const nextScreen = selectedMode?.dataset["mode"] === "Video"
              ? "video_room_watch_together_screen"
              : "normal_voice_room_screen";
            const returnScreen = previousScreenRef.current;
            clickEvent.preventDefault();
            clickEvent.stopImmediatePropagation();
            visitScreen(nextScreen);
            previousScreenRef.current = returnScreen;
            return;
          }
        }

        if (loadedScreen === "direct_chat_conversation_screen" && accessibleName === "Back") {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen("chats_inbox_screen");
          return;
        }

        if (LOGIN_SCREENS.has(loadedScreen) && element.closest("#btn-verify-otp")) {
          const digits = Array.from(childDocument.querySelectorAll<HTMLInputElement>(".otp-box"))
            .map((input) => input.value)
            .join("");
          if (digits === "1234") {
            window.setTimeout(() => visitScreen(HOME_SCREEN_ID), 1200);
          }
          return;
        }

        if (LOGIN_SCREENS.has(loadedScreen) && accessibleName === "Home") {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          visitScreen(HOME_SCREEN_ID);
          return;
        }

        if (
          (loadedScreen === "normal_voice_room_screen" || loadedScreen === "video_room_watch_together_screen") &&
          (accessibleName === "Back" || accessibleName === "Go back")
        ) {
          clickEvent.preventDefault();
          clickEvent.stopImmediatePropagation();
          returnToPreviousScreen();
        }
      },
      true,
    );

    const pendingAction = pendingActionRef.current;
    if (!pendingAction) return;

    window.setTimeout(() => {
      if (currentScreenRef.current !== loadedScreen || pendingActionRef.current !== pendingAction) return;

      if (pendingAction.type === "open-game") {
        const banner = childDocument.querySelector<HTMLElement>(
          `[data-purpose='banner-${pendingAction.game}']`,
        );
        if (!banner) return;
        pendingActionRef.current = null;
        banner.click();
      } else if (pendingAction.type === "open-moments") {
        const momentsCard = childDocument.querySelector<HTMLElement>(".moments-card");
        if (!momentsCard) return;
        pendingActionRef.current = null;
        momentsCard.click();
      } else {
        const featureTile = childDocument.querySelector<HTMLElement>(`.tile-${pendingAction.feature}`);
        if (!featureTile) return;
        pendingActionRef.current = null;
        featureTile.click();
      }
    }, 0);
  };

  bridgeHandlerRef.current = handleFrameLoad;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let attachedDocument: Document | null = null;
    const attachBridge = () => {
      const childDocument = frame.contentDocument;
      if (!childDocument || childDocument === attachedDocument) return;
      const expectedPath = `/stitch/screens/${currentScreenRef.current}/code.html`;
      if (!childDocument.URL.includes(expectedPath)) return;
      attachedDocument = childDocument;
      bridgeHandlerRef.current(frame);
    };

    frame.addEventListener("load", attachBridge);
    if (frame.contentDocument?.readyState === "complete") attachBridge();

    return () => frame.removeEventListener("load", attachBridge);
  }, [screenId]);

  if (isStitchReferenceScreen(screenId)) {
    return (
      <img
        alt="Imported Stitch screen reference"
        src={STITCH_SCREEN_REFERENCES[screenId]}
        className="fixed inset-0 h-dvh w-full bg-background object-contain"
      />
    );
  }

  return (
    <iframe
      key={screenId}
      ref={frameRef}
      title="BroUp imported Stitch screen"
      src={getStitchScreenUrl(screenId)}
      className="fixed inset-0 block h-dvh w-full border-0"
    />
  );
}