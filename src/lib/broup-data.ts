import avatarChloe from "@/assets/broup/avatar-chloe.jpg.asset.json";
import avatarKenji from "@/assets/broup/avatar-kenji.jpg.asset.json";
import avatarKajal from "@/assets/broup/avatar-kajal.jpg.asset.json";
import avatarMahiiii from "@/assets/broup/avatar-mahiiii.jpg.asset.json";
import avatarYuna from "@/assets/broup/avatar-yuna.jpg.asset.json";
import coupleRoom from "@/assets/broup/couple-room.jpg.asset.json";
import friendMeadow from "@/assets/broup/friend-meadow.jpg.asset.json";
import friendsGroup from "@/assets/broup/friends-group.jpg.asset.json";
import gameJackaroo from "@/assets/broup/game-jackaroo.jpg.asset.json";
import gameLudo from "@/assets/broup/game-ludo.jpg.asset.json";
import gameSpy from "@/assets/broup/game-spy.jpg.asset.json";
import momentCafe from "@/assets/broup/moment-cafe.jpg.asset.json";
import partyBanquet from "@/assets/broup/party-banquet.jpg.asset.json";
import partyBirthday from "@/assets/broup/party-birthday.jpg.asset.json";

export const BROUP_IMAGES = {
  avatarChloe: avatarChloe.url,
  avatarKenji: avatarKenji.url,
  avatarKajal: avatarKajal.url,
  avatarMahiiii: avatarMahiiii.url,
  avatarYuna: avatarYuna.url,
  coupleRoom: coupleRoom.url,
  friendMeadow: friendMeadow.url,
  friendsGroup: friendsGroup.url,
  gameJackaroo: gameJackaroo.url,
  gameLudo: gameLudo.url,
  gameSpy: gameSpy.url,
  momentCafe: momentCafe.url,
  partyBanquet: partyBanquet.url,
  partyBirthday: partyBirthday.url,
} as const;

export type RoomCategory = "Friends" | "Music" | "Game" | "Video" | "Chats";

export type DemoRoom = {
  id: string;
  title: string;
  host: string;
  category: RoomCategory;
  members: number;
  image: string;
  subtitle: string;
  access: "Open" | "Friends";
  passwordProtected: boolean;
};

export const INITIAL_ROOMS: DemoRoom[] = [
  {
    id: "room-sugar",
    title: "Sugar Rush",
    host: "Maya",
    category: "Friends",
    members: 18,
    image: BROUP_IMAGES.partyBirthday,
    subtitle: "Little wins, big laughs",
    access: "Open",
    passwordProtected: false,
  },
  {
    id: "room-after-hours",
    title: "After Hours, On Air",
    host: "Kenji",
    category: "Music",
    members: 32,
    image: BROUP_IMAGES.partyBanquet,
    subtitle: "Your late-night listening room",
    access: "Open",
    passwordProtected: false,
  },
  {
    id: "room-kaleshers",
    title: "KaleShers",
    host: "Chloe",
    category: "Friends",
    members: 9,
    image: BROUP_IMAGES.friendsGroup,
    subtitle: "A good place to meet the crew",
    access: "Open",
    passwordProtected: false,
  },
  {
    id: "room-duo",
    title: "Two Souls, One Playlist",
    host: "Yuna",
    category: "Chats",
    members: 7,
    image: BROUP_IMAGES.coupleRoom,
    subtitle: "Soft songs & softer conversations",
    access: "Friends",
    passwordProtected: false,
  },
  {
    id: "room-game-night",
    title: "Bingo + tea",
    host: "Kajal",
    category: "Game",
    members: 14,
    image: BROUP_IMAGES.momentCafe,
    subtitle: "One more round? You know it.",
    access: "Open",
    passwordProtected: false,
  },
  {
    id: "room-film",
    title: "Watch party: Friday",
    host: "MAHIIII",
    category: "Video",
    members: 23,
    image: BROUP_IMAGES.friendMeadow,
    subtitle: "Bring a snack and your best takes",
    access: "Open",
    passwordProtected: false,
  },
];

export type ChatThread = {
  id: string;
  name: string;
  preview: string;
  time: string;
  avatar: string;
  unread: number;
  group: boolean;
  official: boolean;
  pinned: boolean;
};

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: "sharma",
    name: "Sharma Ji",
    preview: "The JAS🥑 you follow invited you to a room",
    time: "07:02",
    avatar: BROUP_IMAGES.avatarMahiiii,
    unread: 2,
    group: false,
    official: true,
    pinned: true,
  },
  {
    id: "pro-legends",
    name: "Pro Legends",
    preview: "Naina ❤️: Voice Room is open — join us!",
    time: "22:40",
    avatar: BROUP_IMAGES.friendsGroup,
    unread: 1,
    group: true,
    official: false,
    pinned: false,
  },
  {
    id: "we-bhai",
    name: "We Bhai",
    preview: "📅 Nov 14–18 · Embrace the extraordinary",
    time: "Yesterday",
    avatar: BROUP_IMAGES.avatarYuna,
    unread: 0,
    group: true,
    official: true,
    pinned: false,
  },
  {
    id: "nyayadheesh",
    name: "Nyayadheesh",
    preview: "Bingo ended — your Golden ticket is ready",
    time: "Friday",
    avatar: BROUP_IMAGES.avatarKenji,
    unread: 3,
    group: false,
    official: true,
    pinned: false,
  },
  {
    id: "deepu",
    name: "Deepu",
    preview: "You: that song is staying on repeat",
    time: "Friday",
    avatar: BROUP_IMAGES.avatarChloe,
    unread: 0,
    group: false,
    official: false,
    pinned: false,
  },
  {
    id: "aaira",
    name: "Aaira 🎀",
    preview: "Sent an emote",
    time: "Thursday",
    avatar: BROUP_IMAGES.avatarKajal,
    unread: 0,
    group: false,
    official: false,
    pinned: false,
  },
  {
    id: "moumita",
    name: "Moumita & Herwin",
    preview: "6 messages · Captain: Voice Room lobby",
    time: "13:28",
    avatar: BROUP_IMAGES.coupleRoom,
    unread: 0,
    group: true,
    official: false,
    pinned: false,
  },
];

export type DemoMessage = {
  id: string;
  text: string;
  own: boolean;
  time: string;
};

export const INITIAL_MESSAGES: Record<string, DemoMessage[]> = {
  sharma: [
    { id: "s1", text: "Hey, are you joining the room?", own: false, time: "10:14" },
    { id: "s2", text: "On my way 🎧", own: true, time: "10:15" },
  ],
  "pro-legends": [
    { id: "p1", text: "Naina ❤️: Voice Room is open — join us!", own: false, time: "22:40" },
    { id: "p2", text: "Saving you a seat 🙌", own: false, time: "22:42" },
  ],
  "we-bhai": [
    { id: "w1", text: "Party starts at eight — bring your best playlist.", own: false, time: "20:10" },
  ],
  nyayadheesh: [
    { id: "n1", text: "Bingo ended — your Golden ticket is ready.", own: false, time: "Friday" },
  ],
  deepu: [
    { id: "d1", text: "I'm having fun in Voice Room, join me!", own: false, time: "11:38" },
  ],
  aaira: [{ id: "a1", text: "✨🎀", own: false, time: "Thursday" }],
  moumita: [
    { id: "m1", text: "Captain: Voice Room lobby is ready.", own: false, time: "13:28" },
  ],
};

export const STORY_USERS = [
  { id: "yuna", name: "Yuna", image: BROUP_IMAGES.avatarYuna, unseen: true },
  { id: "kenji", name: "Kenji", image: BROUP_IMAGES.avatarKenji, unseen: true },
  { id: "chloe", name: "Chloe", image: BROUP_IMAGES.avatarChloe, unseen: true },
  { id: "maya", name: "Maya", image: BROUP_IMAGES.friendMeadow, unseen: false },
  { id: "friends", name: "The crew", image: BROUP_IMAGES.friendsGroup, unseen: false },
];

export const GAME_TILES = [
  { id: "spy", name: "Who's the Spy", image: BROUP_IMAGES.gameSpy, players: "4–8 players" },
  { id: "ludo", name: "Ludo", image: BROUP_IMAGES.gameLudo, players: "2–4 players" },
  { id: "jackaroo", name: "Jackaroo", image: BROUP_IMAGES.gameJackaroo, players: "2–4 players" },
];

export const ONLINE_FRIENDS = [
  { id: "mahiiii", name: "MAHIIII", status: "In a Voice Room", image: BROUP_IMAGES.avatarMahiiii },
  { id: "kajal", name: "Kajal 🦋", status: "Ready to play", image: BROUP_IMAGES.avatarKajal },
  { id: "yuna", name: "Yuna", status: "Listening now", image: BROUP_IMAGES.avatarYuna },
];