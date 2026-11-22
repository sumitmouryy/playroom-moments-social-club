import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Camera,
  CalendarDays,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Gamepad2,
  Gift,
  Hand,
  Heart,
  Headphones,
  House,
  Image,
  LockKeyhole,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Mic,
  MicOff,
  MoreHorizontal,
  Phone,
  Play,
  Plus,
  Radio,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  UserRound,
  Users,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  BROUP_IMAGES,
  GAME_TILES,
  INITIAL_CHATS,
  INITIAL_MESSAGES,
  INITIAL_ROOMS,
  ONLINE_FRIENDS,
  STORY_USERS,
  type ChatThread,
  type DemoMessage,
  type DemoRoom,
  type RoomCategory,
} from "@/lib/broup-data";
import { DEMO_OTP_CODE, isDemoOtpValid, isRoomPinValid } from "@/lib/broup-rules";

type TabId = "games" | "rooms" | "chats" | "discover" | "me";

const NAV_ITEMS = [
  { id: "games", label: "WePlay", icon: Gamepad2 },
  { id: "rooms", label: "Voice Room", icon: House },
  { id: "chats", label: "Chats", icon: MessageCircle },
  { id: "discover", label: "Discover", icon: Compass },
  { id: "me", label: "Me", icon: UserRound },
] satisfies Array<{ id: TabId; label: string; icon: LucideIcon }>;

const ROOM_CATEGORIES: RoomCategory[] = ["Friends", "Music", "Game", "Chats"];

function Avatar({
  src,
  alt,
  size = "md",
  ring = false,
}: {
  src: string;
  alt: string;
  size?: "sm" | "md" | "lg";
  ring?: boolean;
}) {
  const sizeClass = size === "sm" ? "size-9" : size === "lg" ? "size-16" : "size-12";
  return (
    <img
      src={src}
      alt={alt}
      className={`${sizeClass} shrink-0 rounded-full object-cover ${ring ? "avatar-ring" : ""}`}
      loading="lazy"
    />
  );
}

function AppHeader({
  onOpenSignIn,
  onNotify,
  signedIn,
}: {
  onOpenSignIn: () => void;
  onNotify: () => void;
  signedIn: boolean;
}) {
  return (
    <header className="broup-topbar">
      <div className="flex min-w-0 items-center gap-3">
        <div className="brand-mark" aria-hidden="true">
          <Sparkles className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="brand-name">BroUp</p>
          <p className="brand-caption">Find your people</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="coin-chip" aria-label="190 coins">
          <span className="coin-dot">✦</span> 190
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="icon-button"
          aria-label="Notifications"
          title="Notifications"
          onClick={onNotify}
        >
          <Bell />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="header-avatar-button"
          aria-label={signedIn ? "Open profile" : "Sign in"}
          title={signedIn ? "Profile" : "Sign in"}
          onClick={onOpenSignIn}
        >
          <Avatar src={BROUP_IMAGES.avatarChloe} alt="Your profile" size="sm" />
        </Button>
      </div>
    </header>
  );
}

function BottomNavigation({
  activeTab,
  onChange,
  unreadCount,
}: {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  unreadCount: number;
}) {
  return (
    <nav className="broup-bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const selected = activeTab === id;
        return (
          <Button
            key={id}
            type="button"
            variant="ghost"
            className={`nav-item ${selected ? "nav-item-active" : ""}`}
            aria-current={selected ? "page" : undefined}
            onClick={() => onChange(id)}
          >
            <span className="relative inline-flex">
              <Icon className="size-5" />
              {id === "chats" && unreadCount > 0 && (
                <span className="nav-count">{unreadCount > 99 ? "99+" : unreadCount}</span>
              )}
            </span>
            <span>{label}</span>
          </Button>
        );
      })}
    </nav>
  );
}

function PageHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
      </div>
      {action}
    </div>
  );
}

function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="section-title">{title}</h2>
      {action}
    </div>
  );
}

function VoiceRoomsView({
  rooms,
  onCreate,
  onJoin,
  onToast,
}: {
  rooms: DemoRoom[];
  onCreate: () => void;
  onJoin: (room: DemoRoom) => void;
  onToast: (message: string) => void;
}) {
  const [topTab, setTopTab] = useState<"Related" | "All" | "Popular">("All");
  const [category, setCategory] = useState<"All" | RoomCategory>("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const shownRooms = useMemo(() => {
    let result = rooms.filter((room) => category === "All" || room.category === category);
    if (topTab === "Related") result = result.filter((room) => room.category === "Friends");
    if (topTab === "Popular") result = [...result].sort((a, b) => b.members - a.members);
    if (query.trim()) {
      const term = query.trim().toLowerCase();
      result = result.filter(
        (room) => room.title.toLowerCase().includes(term) || room.host.toLowerCase().includes(term),
      );
    }
    return result;
  }, [category, query, rooms, topTab]);

  return (
    <div className="screen-content space-y-6">
      <PageHeading
        eyebrow="A little louder together"
        title="Voice rooms"
        action={
          <Button
            type="button"
            variant="default"
            size="icon"
            className="primary-icon-button"
            aria-label="Create a room"
            title="Create a room"
            onClick={onCreate}
          >
            <Plus />
          </Button>
        }
      />

      <div className="segmented-tabs" role="tablist" aria-label="Room collection">
        {(["Related", "All", "Popular"] as const).map((tab) => (
          <Button
            key={tab}
            type="button"
            variant="ghost"
            role="tab"
            aria-selected={topTab === tab}
            className={`segment-button ${topTab === tab ? "segment-button-active" : ""}`}
            onClick={() => setTopTab(tab)}
          >
            {tab}
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="icon-button ml-auto"
          aria-label={searchOpen ? "Close room search" : "Search rooms"}
          onClick={() => {
            setSearchOpen((open) => !open);
            setQuery("");
          }}
        >
          {searchOpen ? <X /> : <Search />}
        </Button>
      </div>

      {searchOpen && (
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search rooms or hosts"
          aria-label="Search rooms or hosts"
          className="search-input"
        />
      )}

      <Button
        type="button"
        variant="ghost"
        className="featured-room-card"
        onClick={() => {
          const featuredRoom = rooms[1] ?? rooms[0];
          if (featuredRoom) onJoin(featuredRoom);
          else onToast("There are no rooms to join yet.");
        }}
      >
        <img src={BROUP_IMAGES.partyBanquet} alt="A lively room party" loading="lazy" />
        <span className="featured-room-shade" />
        <span className="featured-room-copy">
          <span className="featured-kicker"><Radio className="size-3.5" /> LIVE TONIGHT</span>
          <span className="featured-title">The after-hours club</span>
          <span className="featured-subtitle">Good songs. Better company.</span>
        </span>
        <span className="featured-room-action"><Headphones className="size-4" /> Join in</span>
      </Button>

      <div className="space-y-3">
        <SectionHeading
          title="Rooms to drop into"
          action={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="quiet-action"
              onClick={() => onToast("You’re seeing all rooms in this preview.")}
            >
              See all <ChevronRight className="size-4" />
            </Button>
          }
        />
        <div className="category-strip" aria-label="Filter rooms">
          {["All", ...ROOM_CATEGORIES].map((item) => (
            <Button
              key={item}
              type="button"
              variant="ghost"
              size="sm"
              className={`category-chip ${category === item ? "category-chip-active" : ""}`}
              aria-pressed={category === item}
              onClick={() => setCategory(item as "All" | RoomCategory)}
            >
              {item}
            </Button>
          ))}
        </div>

        <div className="space-y-2.5">
          {shownRooms.length === 0 ? (
            <div className="empty-state">
              <Search className="size-6" />
              <p>No rooms match that search.</p>
            </div>
          ) : (
            shownRooms.map((room) => <RoomListCard key={room.id} room={room} onJoin={onJoin} />)
          )}
        </div>
      </div>

      <div className="friendly-note">
        <Sparkles className="size-4 shrink-0" />
        <p>Find a room that feels like your kind of people.</p>
      </div>
    </div>
  );
}

function RoomListCard({ room, onJoin }: { room: DemoRoom; onJoin: (room: DemoRoom) => void }) {
  return (
    <article className="room-list-card">
      <img className="room-image" src={room.image} alt="" loading="lazy" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate font-semibold text-foreground">{room.title}</h3>
          {room.passwordProtected && <LockKeyhole className="size-3.5 shrink-0 text-muted-foreground" />}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{room.subtitle}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="room-category-label">{room.category}</span>
          <span><Users className="mr-1 inline size-3.5" />{room.members}</span>
          <span>by {room.host}</span>
        </div>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="join-button"
        onClick={() => onJoin(room)}
      >
        Join
      </Button>
    </article>
  );
}

function GamesView({
  onPlay,
  onOpenRooms,
  onToast,
}: {
  onPlay: (gameName: string) => void;
  onOpenRooms: () => void;
  onToast: (message: string) => void;
}) {
  return (
    <div className="screen-content space-y-6">
      <div className="game-welcome-row">
        <div>
          <p className="eyebrow">The fun starts here</p>
          <h1 className="page-title">WePlay</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pick a game. Bring your people.</p>
        </div>
        <div className="game-coins"><span className="coin-dot">✦</span><b>190</b><Button type="button" variant="ghost" size="icon" className="mini-plus" aria-label="Get coins" onClick={() => onToast("Coin shop is a preview screen.")}><Plus /></Button></div>
      </div>

      <div className="quick-links-row">
        <QuickLink icon={Trophy} label="Ranking" tint="gold" onClick={() => onToast("Your ranking is ready to explore.")} />
        <QuickLink icon={CalendarDays} label="Events" tint="coral" onClick={() => onToast("New events are coming soon.")} />
        <QuickLink icon={Users} label="Friends" tint="mint" onClick={onOpenRooms} />
      </div>

      <div className="space-y-3">
        <SectionHeading
          title="Games"
          action={
            <Button type="button" variant="outline" size="sm" className="outline-pill" onClick={onOpenRooms}>
              <House className="size-4" /> Game room
            </Button>
          }
        />
        <div className="recent-game-line">
          <span>Recently played</span><span className="recent-game"><Gamepad2 className="size-3.5" /> Jackaroo</span>
        </div>
        <div className="space-y-3">
          {GAME_TILES.map((game) => (
            <Button
              key={game.id}
              type="button"
              variant="ghost"
              className="game-banner-button"
              aria-label={`Play ${game.name}`}
              onClick={() => onPlay(game.name)}
            >
              <img src={game.image} alt={game.name} loading="lazy" />
              <span className="sr-only">{game.name} · {game.players}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <SectionHeading
          title="Friends around"
          action={<Button type="button" variant="ghost" size="sm" className="quiet-action" onClick={() => onToast("Showing friends in the sample community.")}>All friends <ChevronRight className="size-4" /></Button>}
        />
        <div className="space-y-2.5">
          {ONLINE_FRIENDS.map((friend) => (
            <div key={friend.id} className="friend-row">
              <Avatar src={friend.image} alt={friend.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{friend.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="online-dot" />{friend.status}</p>
              </div>
              <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label={`Invite ${friend.name}`} title={`Invite ${friend.name}`} onClick={() => onToast(`Invite sent to ${friend.name}.`)}><UserPlus /></Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuickLink({
  icon: Icon,
  label,
  tint,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tint: "gold" | "coral" | "mint";
  onClick: () => void;
}) {
  return (
    <Button type="button" variant="ghost" className="quick-link" onClick={onClick}>
      <span className={`quick-link-icon quick-link-${tint}`}><Icon className="size-5" /></span>
      <span>{label}</span>
    </Button>
  );
}

function ChatsView({
  chats,
  editMode,
  selectedIds,
  onToggleEdit,
  onOpenChat,
  onToggleSelection,
  onSelectAll,
  onPinSelected,
  onDeleteSelected,
}: {
  chats: ChatThread[];
  editMode: boolean;
  selectedIds: string[];
  onToggleEdit: () => void;
  onOpenChat: (chat: ChatThread) => void;
  onToggleSelection: (id: string) => void;
  onSelectAll: () => void;
  onPinSelected: () => void;
  onDeleteSelected: () => void;
}) {
  const [filter, setFilter] = useState<"All" | "Unread" | "Groups" | "Official">("All");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const visibleChats = useMemo(() => chats.filter((chat) => {
    const matchesFilter = filter === "All" ||
      (filter === "Unread" && chat.unread > 0) ||
      (filter === "Groups" && chat.group) ||
      (filter === "Official" && chat.official);
    const matchesSearch = !query.trim() || chat.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesSearch;
  }), [chats, filter, query]);

  return (
    <div className="screen-content space-y-5">
      <div className="flex items-center justify-between gap-3">
        <PageHeading title="Chats" eyebrow="Keep the good conversations going" />
        <div className="flex shrink-0 items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Search chats" onClick={() => { setSearchOpen((open) => !open); setQuery(""); }}>
            {searchOpen ? <X /> : <Search />}
          </Button>
          <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="New chat" onClick={() => onOpenChat({ id: "deepu", name: "Deepu", preview: "", time: "Now", avatar: BROUP_IMAGES.avatarChloe, unread: 0, group: false, official: false, pinned: false })}>
            <Plus />
          </Button>
        </div>
      </div>

      {searchOpen && <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people or groups" aria-label="Search people or groups" className="search-input" />}

      {editMode ? (
        <div className="batch-toolbar">
          <Button type="button" variant="ghost" size="sm" className="quiet-action" onClick={onSelectAll}>Select all</Button>
          <span className="batch-count">{selectedIds.length} selected</span>
          <Button type="button" variant="ghost" size="icon" className="batch-icon" aria-label="Pin selected chats" title="Pin selected" disabled={selectedIds.length === 0} onClick={onPinSelected}><Bookmark /></Button>
          <Button type="button" variant="ghost" size="icon" className="batch-icon batch-delete" aria-label="Delete selected chats" title="Delete selected" disabled={selectedIds.length === 0} onClick={onDeleteSelected}><X /></Button>
          <Button type="button" variant="ghost" size="sm" className="quiet-action" onClick={onToggleEdit}>Done</Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <div className="category-strip flex-1">
            {(["All", "Unread", "Groups", "Official"] as const).map((item) => (
              <Button key={item} type="button" variant="ghost" size="sm" className={`category-chip ${filter === item ? "category-chip-active" : ""}`} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</Button>
            ))}
          </div>
          <Button type="button" variant="ghost" size="sm" className="quiet-action" onClick={onToggleEdit}>Edit</Button>
        </div>
      )}

      <div className="chat-list">
        {visibleChats.length === 0 ? (
          <div className="empty-state"><MessageCircle className="size-6" /><p>No chats found.</p></div>
        ) : visibleChats.map((chat) => (
          <ChatRow
            key={chat.id}
            chat={chat}
            editMode={editMode}
            selected={selectedIds.includes(chat.id)}
            onClick={() => editMode ? onToggleSelection(chat.id) : onOpenChat(chat)}
          />
        ))}
      </div>

      {!editMode && (
        <div className="friendly-note">
          <MessagesSquare className="size-4 shrink-0" />
          <p>Room invites and little life updates land here.</p>
        </div>
      )}
    </div>
  );
}

function ChatRow({
  chat,
  editMode,
  selected,
  onClick,
}: {
  chat: ChatThread;
  editMode: boolean;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Button type="button" variant="ghost" className={`chat-row ${selected ? "chat-row-selected" : ""}`} onClick={onClick}>
      {editMode ? <span className={`select-circle ${selected ? "select-circle-on" : ""}`}>{selected && <Check className="size-3.5" />}</span> : null}
      <span className="chat-avatar-wrap">
        <Avatar src={chat.avatar} alt={chat.name} />
        {chat.unread > 0 && <span className="chat-online-dot" />}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-foreground">{chat.name}</span>
          {chat.official && <span className="official-label">Official</span>}
          {chat.pinned && <Bookmark className="size-3.5 shrink-0 text-bro-gold" aria-label="Pinned" />}
        </span>
        <span className="mt-1 block truncate text-xs text-muted-foreground">{chat.preview}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-[11px] text-muted-foreground">{chat.time}</span>
        {chat.unread > 0 && <span className="unread-badge">{chat.unread}</span>}
      </span>
    </Button>
  );
}

function DirectChatView({
  chat,
  messages,
  onBack,
  onSend,
  onAttachment,
  onCall,
}: {
  chat: ChatThread;
  messages: DemoMessage[];
  onBack: () => void;
  onSend: (text: string) => void;
  onAttachment: () => void;
  onCall: () => void;
}) {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft("");
  };

  return (
    <div className="conversation-screen">
      <header className="conversation-header">
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Back to chats" onClick={onBack}><ArrowLeft /></Button>
        <Avatar src={chat.avatar} alt={chat.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{chat.name}</p>
          <p className="text-xs text-muted-foreground">{chat.group ? "Group conversation" : "Usually around"}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Voice chat" onClick={onCall}><Phone /></Button>
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="More conversation options" onClick={onAttachment}><MoreHorizontal /></Button>
      </header>

      <div className="conversation-scroll">
        <div className="conversation-day">TODAY</div>
        <div className="message-stack">
          {messages.map((message) => (
            <div key={message.id} className={`message-line ${message.own ? "message-line-own" : ""}`}>
              {!message.own && <Avatar src={chat.avatar} alt="" size="sm" />}
              <div className={`message-bubble ${message.own ? "message-bubble-own" : ""}`}>
                <p>{message.text}</p>
                <span className="message-time">{message.time}</span>
              </div>
            </div>
          ))}
          <div className="conversation-invite-card">
            <div className="invite-icon"><Headphones className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Meet in a voice room</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Pick up the conversation together.</p>
            </div>
            <Button type="button" variant="secondary" size="sm" className="join-button" onClick={onCall}>Join</Button>
          </div>
        </div>
      </div>

      <form className="composer-row" onSubmit={handleSubmit}>
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Add attachment" onClick={onAttachment}><Plus /></Button>
        <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" aria-label="Write a message" className="composer-input" />
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Add a smile" onClick={() => setDraft((text) => `${text}${text ? " " : ""}😊`)}><Smile /></Button>
        <Button type="submit" variant="default" size="icon" className="send-button" aria-label="Send message" disabled={!draft.trim()}><Send /></Button>
      </form>
    </div>
  );
}

function DiscoverView({
  newMoment,
  onCreateMoment,
  onToast,
}: {
  newMoment: string | null;
  onCreateMoment: () => void;
  onToast: (message: string) => void;
}) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [feature, setFeature] = useState<string | null>(null);

  return (
    <div className="screen-content space-y-6">
      <PageHeading
        eyebrow="A window into your people"
        title="Discover"
        action={<Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Discover settings" onClick={() => onToast("Your discovery preferences are up to date.")}><Search /></Button>}
      />

      <section className="moments-strip">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2"><span className="moments-symbol"><Sparkles className="size-4" /></span><h2 className="section-title">Moments</h2></div>
          <Button type="button" variant="ghost" size="sm" className="quiet-action" onClick={onCreateMoment}><Plus className="size-4" /> Add yours</Button>
        </div>
        <div className="story-strip">
          <Button type="button" variant="ghost" className="story-card story-card-new" onClick={onCreateMoment}>
            <span className="story-add"><Plus className="size-4" /></span><span>Your story</span>
          </Button>
          {STORY_USERS.map((story) => (
            <Button key={story.id} type="button" variant="ghost" className="story-card" onClick={() => onToast(`${story.name}’s moment is in your feed.`)}>
              <Avatar src={story.image} alt={story.name} ring={story.unseen} />
              <span className="truncate">{story.name}</span>
            </Button>
          ))}
        </div>
      </section>

      <div className="feature-tile-grid" aria-label="Explore communities">
        <FeatureTile icon={Heart} label="Church" tint="coral" onClick={() => setFeature("Church")}/>
        <FeatureTile icon={ShieldCheck} label="Family" tint="gold" onClick={() => setFeature("Family")}/>
        <FeatureTile icon={MapPin} label="Nearby" tint="mint" onClick={() => setFeature("Nearby")}/>
      </div>

      {newMoment && (
        <MomentCard
          name="You"
          caption="Just now · your moment"
          text={newMoment}
          image={BROUP_IMAGES.momentCafe}
          liked={false}
          saved={false}
          onLike={() => onToast("Your moment is live in this preview.")}
          onSave={() => onToast("Your moment is live in this preview.")}
          onComment={() => onToast("Comments are only shown in this preview.")}
        />
      )}

      <MomentCard
        name="Yuna"
        caption="18 min ago · Kyoto late-night café"
        text="Midnight matcha, deep talks, and the whole crew still online. Who’s staying up for one more song? 🍵✨"
        image={BROUP_IMAGES.momentCafe}
        liked={liked}
        saved={saved}
        onLike={() => setLiked((value) => !value)}
        onSave={() => setSaved((value) => !value)}
        onComment={() => onToast("There are 34 replies in this sample moment.")}
      />

      <div className="feature-spotlight">
        <img src={BROUP_IMAGES.friendsGroup} alt="Friends gathering outdoors" loading="lazy" />
        <div className="feature-spotlight-copy">
          <span className="feature-overline">FAMILY CLAN HUB</span>
          <h2>Better together</h2>
          <p>24 friends online · tonight’s room starts at 8</p>
          <Button type="button" variant="secondary" size="sm" className="spotlight-button" onClick={() => onToast("You’re on the list for tonight’s family room.")}>Visit the hall <ChevronRight className="size-4" /></Button>
        </div>
      </div>

      {feature && <FeatureDialog feature={feature} open={Boolean(feature)} onOpenChange={(open) => { if (!open) setFeature(null); }} />}
    </div>
  );
}

function FeatureTile({
  icon: Icon,
  label,
  tint,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tint: "coral" | "gold" | "mint";
  onClick: () => void;
}) {
  return (
    <Button type="button" variant="ghost" className="feature-tile" onClick={onClick}>
      <span className={`feature-tile-icon feature-tile-${tint}`}><Icon className="size-5" /></span>
      <span>{label}</span>
    </Button>
  );
}

function MomentCard({
  name,
  caption,
  text,
  image,
  liked,
  saved,
  onLike,
  onSave,
  onComment,
}: {
  name: string;
  caption: string;
  text: string;
  image: string;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  onComment: () => void;
}) {
  const personImage = name === "Yuna" ? BROUP_IMAGES.avatarYuna : BROUP_IMAGES.avatarChloe;
  return (
    <article className="moment-card">
      <div className="moment-author-row">
        <Avatar src={personImage} alt={name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{name}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{caption}</p>
        </div>
        <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="More moment options" onClick={() => onComment()}><MoreHorizontal /></Button>
      </div>
      <p className="moment-copy">{text}</p>
      <img className="moment-image" src={image} alt="A warm café full of friends" loading="lazy" />
      <div className="moment-action-row">
        <Button type="button" variant="ghost" className={`moment-action ${liked ? "moment-action-liked" : ""}`} aria-pressed={liked} onClick={onLike}><Heart className="size-4" /> {liked ? "129" : "128"}</Button>
        <Button type="button" variant="ghost" className="moment-action" onClick={onComment}><MessageCircle className="size-4" /> 34</Button>
        <Button type="button" variant="ghost" className={`moment-action ml-auto ${saved ? "moment-action-saved" : ""}`} aria-pressed={saved} onClick={onSave}><Bookmark className="size-4" /> {saved ? "Saved" : "Save"}</Button>
      </div>
    </article>
  );
}

function MeView({
  signedIn,
  onSignIn,
  onToast,
}: {
  signedIn: boolean;
  onSignIn: () => void;
  onToast: (message: string) => void;
}) {
  const rows = [
    { icon: Heart, label: "Moments", detail: "Your latest stories" },
    { icon: Trophy, label: "Stats", detail: "Level 41 · 456/460 XP" },
    { icon: UserRound, label: "Visitors", detail: "15 new visitors" },
    { icon: UserPlus, label: "Invite friends", detail: "Grow your circle" },
    { icon: Star, label: "Badges", detail: "3 new to collect" },
    { icon: Sparkles, label: "Contributions", detail: "Your community streak" },
    { icon: Settings, label: "Settings", detail: "Language, privacy & more" },
    { icon: ShieldCheck, label: "Safety center", detail: "Your space, your rules" },
  ];
  return (
    <div className="screen-content space-y-6">
      <div className="profile-card">
        <div className="profile-top-row">
          <Avatar src={BROUP_IMAGES.avatarChloe} alt="Sandy profile" size="lg" ring />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2"><h1 className="truncate text-xl font-bold">sandy 🌿</h1><span className="level-pill">LV.41</span></div>
            <p className="mt-1 text-xs text-muted-foreground">A little sunshine, a lot of playlists.</p>
            <div className="mt-3 flex items-center gap-2"><div className="level-track"><span /></div><span className="shrink-0 text-[11px] text-muted-foreground">456/460</span></div>
          </div>
          <Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="Edit profile" onClick={() => onToast("Your profile preview is up to date.")}><Settings /></Button>
        </div>
        <div className="profile-shortcuts">
          <ProfileShortcut icon={Crown} label="VIP Center" tint="gold" onClick={() => onToast("VIP Center is a sample screen.")} />
          <ProfileShortcut icon={Gift} label="Shop" tint="coral" onClick={() => onToast("Shop is a sample screen.")} />
          <ProfileShortcut icon={Play} label="PLAY Show" tint="blue" onClick={() => onToast("PLAY Show is a sample screen.")} />
          <ProfileShortcut icon={House} label="My Home" tint="mint" onClick={() => onToast("Your home is ready for a new room.")} />
        </div>
      </div>

      {!signedIn && (
        <div className="sign-in-nudge">
          <div className="sign-in-mark"><LockKeyhole className="size-5" /></div>
          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">Try the sign-in preview</p><p className="mt-0.5 text-xs text-muted-foreground">No SMS is sent; use the demo code.</p></div>
          <Button type="button" variant="default" size="sm" className="join-button" onClick={onSignIn}>Sign in</Button>
        </div>
      )}
      {signedIn && <div className="signed-in-note"><Check className="size-4" /> Demo profile active <span>·</span> no account is saved</div>}

      <div className="profile-list">
        {rows.map(({ icon: Icon, label, detail }) => (
          <Button key={label} type="button" variant="ghost" className="profile-row" onClick={() => onToast(`${label} is available in this preview.`)}>
            <span className="profile-row-icon"><Icon className="size-5" /></span>
            <span className="min-w-0 flex-1 text-left"><span className="block text-sm font-medium">{label}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{detail}</span></span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        ))}
      </div>
      <div className="profile-footer"><ShieldCheck className="size-4" /> Your community, your pace.</div>
    </div>
  );
}

function ProfileShortcut({
  icon: Icon,
  label,
  tint,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tint: "gold" | "coral" | "blue" | "mint";
  onClick: () => void;
}) {
  return (
    <Button type="button" variant="ghost" className="profile-shortcut" onClick={onClick}>
      <span className={`shortcut-icon shortcut-${tint}`}><Icon className="size-5" /></span>
      <span>{label}</span>
    </Button>
  );
}

function VoiceRoomView({
  room,
  onLeave,
  onToast,
}: {
  room: DemoRoom;
  onLeave: () => void;
  onToast: (message: string) => void;
}) {
  const [micOn, setMicOn] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(["Maya: this playlist is a good idea", "Kenji: saving the next song for you 🎧"]);
  const seats = [
    { name: room.host, image: room.host === "You" ? BROUP_IMAGES.avatarChloe : BROUP_IMAGES.avatarKenji, speaking: true },
    { name: "Yuna", image: BROUP_IMAGES.avatarYuna, speaking: false },
    { name: "Kajal", image: BROUP_IMAGES.avatarKajal, speaking: false },
    { name: "Chloe", image: BROUP_IMAGES.avatarChloe, speaking: false },
    { name: room.host === "You" ? "Maya" : "You", image: room.host === "You" ? BROUP_IMAGES.friendMeadow : BROUP_IMAGES.avatarChloe, speaking: false },
    { name: "Open seat", image: null, speaking: false },
  ];
  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setMessages((current) => [...current, `You: ${draft.trim()}`]);
    setDraft("");
  };

  return (
    <div className="voice-room-screen">
      <header className="room-live-header">
        <Button type="button" variant="ghost" size="icon" className="room-icon-button" aria-label="Leave room" onClick={onLeave}><ArrowLeft /></Button>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{room.title}</p><p className="mt-0.5 text-xs text-background/70">Hosted by {room.host} · {room.members} here</p></div>
        <span className="room-preview-pill"><span className="room-live-dot" /> PREVIEW</span>
        <Button type="button" variant="ghost" size="icon" className="room-icon-button" aria-label="Room options" onClick={() => onToast("Room options are available in this preview.")}><MoreHorizontal /></Button>
      </header>

      <div className="room-live-body">
        <div className="room-live-title"><span className="room-category-label">{room.category}</span><h1>{room.subtitle}</h1><p>Come as you are. Stay for a song.</p></div>
        <div className="speaker-grid">
          {seats.map((seat, index) => (
            <div key={`${seat.name}-${index}`} className={`speaker-seat ${seat.speaking ? "speaker-seat-speaking" : ""} ${seat.name === "You" && micOn ? "speaker-seat-speaking" : ""}`}>
              {seat.image ? <Avatar src={seat.image} alt={seat.name} size="lg" /> : <span className="empty-seat"><Plus className="size-5" /></span>}
              <span className="speaker-name">{seat.name}</span>
              {seat.name === "You" && <span className="speaker-mic-state">{micOn ? <Mic className="size-3" /> : <MicOff className="size-3" />}</span>}
            </div>
          ))}
        </div>

        <div className="room-chat-panel">
          <div className="room-chat-heading"><span><MessagesSquare className="mr-1.5 inline size-4" />Room chat</span><span className="room-sample-tag">Messages are a preview</span></div>
          <div className="room-message-list">
            {messages.map((message, index) => <p key={`${message}-${index}`}><span>{message.split(":")[0]}:</span> {message.split(":").slice(1).join(":").trim()}</p>)}
          </div>
          <form className="room-message-form" onSubmit={handleSend}>
            <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Say something nice…" aria-label="Room message" className="room-chat-input" />
            <Button type="submit" variant="ghost" size="icon" className="room-icon-button" aria-label="Send room message" disabled={!draft.trim()}><Send /></Button>
          </form>
        </div>
      </div>

      <div className="room-controls">
        <Button type="button" variant="ghost" className={`room-control ${micOn ? "room-control-active" : ""}`} aria-pressed={micOn} onClick={() => setMicOn((value) => !value)}><span className="room-control-icon">{micOn ? <Mic /> : <MicOff />}</span><span>{micOn ? "Mic on" : "Mic off"}</span></Button>
        <Button type="button" variant="ghost" className={`room-control ${speakerOn ? "room-control-active" : ""}`} aria-pressed={speakerOn} onClick={() => setSpeakerOn((value) => !value)}><span className="room-control-icon">{speakerOn ? <Volume2 /> : <VolumeX />}</span><span>Sound</span></Button>
        <Button type="button" variant="ghost" className={`room-control ${handRaised ? "room-control-active" : ""}`} aria-pressed={handRaised} onClick={() => setHandRaised((value) => !value)}><span className="room-control-icon">{handRaised ? <Check /> : <Hand />}</span><span>{handRaised ? "Lower hand" : "Raise hand"}</span></Button>
        <Button type="button" variant="ghost" className="room-control" onClick={() => onToast("A friend invite is ready to share.")}><span className="room-control-icon"><UserPlus /></span><span>Invite</span></Button>
        <Button type="button" variant="destructive" size="icon" className="room-leave-button" aria-label="Leave voice room" onClick={onLeave}><Phone /></Button>
      </div>
    </div>
  );
}

function CreateRoomDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (title: string, category: RoomCategory, privateRoom: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState("Normal");
  const [category, setCategory] = useState<RoomCategory>("Friends");
  const [privateRoom, setPrivateRoom] = useState(false);
  const [pin, setPin] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !isRoomPinValid(privateRoom, pin)) return;
    onCreate(title.trim(), category, privateRoom);
    setTitle("");
    setPin("");
    setMode("Normal");
    setCategory("Friends");
    setPrivateRoom(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Start a voice room</DialogTitle>
          <DialogDescription>Set the mood. Your friends can join in.</DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={submit}>
          <label className="form-field">
            <span>Room name</span>
            <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={40} placeholder="e.g. Friday night lounge" className="form-input" required />
          </label>

          <fieldset className="form-field">
            <legend>Room mode</legend>
            <div className="option-grid five-options">
              {["Normal", "Acquaint", "Auction", "Video", "Games"].map((item) => (
                <Button key={item} type="button" variant="ghost" className={`option-chip ${mode === item ? "option-chip-active" : ""}`} aria-pressed={mode === item} onClick={() => setMode(item)}>{item}</Button>
              ))}
            </div>
          </fieldset>

          <fieldset className="form-field">
            <legend>Room tag</legend>
            <div className="option-grid four-options">
              {ROOM_CATEGORIES.map((item) => (
                <Button key={item} type="button" variant="ghost" className={`option-chip ${category === item ? "option-chip-active" : ""}`} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</Button>
              ))}
            </div>
          </fieldset>

          <div className="password-control">
            <div className="min-w-0"><p className="text-sm font-medium">Password</p><p className="mt-0.5 text-xs text-muted-foreground">Keep this room just for your circle.</p></div>
            <Switch checked={privateRoom} onCheckedChange={setPrivateRoom} aria-label="Password protect room" />
          </div>
          {privateRoom && (
            <label className="form-field">
              <span>4-digit room code</span>
              <Input value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="••••" className="form-input pin-input" aria-label="4-digit room code" />
            </label>
          )}

          <Button type="submit" variant="default" className="dialog-submit" disabled={!title.trim() || !isRoomPinValid(privateRoom, pin)}>Create room <ArrowRightIcon /></Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ArrowRightIcon() {
  return <ChevronRight className="size-4" />;
}

function MatchmakingDialog({
  open,
  onOpenChange,
  gameName,
  onToast,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameName: string;
  onToast: (message: string) => void;
}) {
  const [ready, setReady] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog">
        <DialogHeader>
          <DialogTitle>{gameName}</DialogTitle>
          <DialogDescription>4–8 players · voice enabled</DialogDescription>
        </DialogHeader>
        <div className="matchmaking-list">
          <div className="matchmaking-heading"><span>Lobby</span><span>3 of 6 ready</span></div>
          {[{ name: "You", image: BROUP_IMAGES.avatarChloe, mine: true }, ...ONLINE_FRIENDS.slice(0, 2).map((friend) => ({ name: friend.name, image: friend.image, mine: false }))].map((player) => (
            <div className="match-player" key={player.name}>
              <Avatar src={player.image} alt={player.name} size="sm" />
              <span className="flex-1 text-sm font-medium">{player.name}</span>
              <span className={`ready-label ${player.mine && !ready ? "ready-label-pending" : ""}`}>{player.mine && !ready ? "Not ready" : "Ready"}</span>
            </div>
          ))}
          <Button type="button" variant="outline" className="invite-friend-button" onClick={() => onToast("Your invite link is ready to share.")}><UserPlus className="size-4" /> Invite a friend</Button>
        </div>
        <div className="dialog-button-row">
          <Button type="button" variant={ready ? "secondary" : "default"} className="dialog-submit" onClick={() => { if (ready) { setReady(false); return; } setReady(true); }}>
            {ready ? <><Check className="size-4" /> You’re ready</> : "I’m ready"}
          </Button>
          <Button type="button" variant="ghost" className="quiet-action" onClick={() => { onOpenChange(false); onToast("Matchmaking is a preview; no live game was started."); }}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LoginDialog({
  open,
  onOpenChange,
  onSignIn,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSignIn: () => void;
}) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [error, setError] = useState("");
  const confirm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === "phone") {
      if (phone.trim().length < 6) {
        setError("Enter a phone number to continue.");
        return;
      }
      setStep("code");
      setError("");
      return;
    }
    if (!isDemoOtpValid(code)) {
      setError("That demo code didn’t match. Try 1234.");
      return;
    }
    onSignIn();
    onOpenChange(false);
    setStep("phone");
    setCode("");
    setPhone("");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { onOpenChange(nextOpen); if (!nextOpen) { setStep("phone"); setError(""); setCode(""); } }}>
      <DialogContent className="app-dialog">
        <DialogHeader>
          <div className="login-brand"><span className="brand-mark"><Sparkles className="size-5" /></span><span>BroUp</span></div>
          <DialogTitle>{step === "phone" ? "Welcome to the party" : "Enter your 4-digit code"}</DialogTitle>
          <DialogDescription>{step === "phone" ? "Sign in to keep your people close." : `Code sent to ${phone}`}</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={confirm}>
          {step === "phone" ? (
            <div className="phone-input-row">
              <select className="country-select" aria-label="Country calling code" defaultValue="+1">
                <option value="+1">🇺🇸 +1</option>
                <option value="+91">🇮🇳 +91</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+84">🇻🇳 +84</option>
              </select>
              <Input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" placeholder="Phone number" aria-label="Phone number" className="form-input" />
            </div>
          ) : (
            <Input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="1234" aria-label="4-digit verification code" className="form-input pin-input" autoFocus />
          )}
          <p className="demo-auth-note"><ShieldCheck className="size-4 shrink-0" /> Demo only · no SMS is sent · use <b>{DEMO_OTP_CODE}</b></p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button type="submit" variant="default" className="dialog-submit" disabled={step === "code" && code.length !== 4}>
            {step === "phone" ? "Get demo code" : "Verify & continue"}
          </Button>
          {step === "code" && <Button type="button" variant="ghost" className="dialog-back" onClick={() => { setStep("phone"); setCode(""); setError(""); }}>Edit phone number</Button>}
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AttachmentDialog({
  open,
  onOpenChange,
  onChoose,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChoose: (option: string) => void;
}) {
  const options = [
    { label: "Album", icon: Image },
    { label: "Camera", icon: Camera },
    { label: "Games", icon: Gamepad2 },
    { label: "Voice chat", icon: Headphones },
    { label: "Gift", icon: Gift },
    { label: "Contact card", icon: UserRound },
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog">
        <DialogHeader><DialogTitle>Send something</DialogTitle><DialogDescription>Make the conversation a little more fun.</DialogDescription></DialogHeader>
        <div className="attachment-grid">
          {options.map(({ label, icon: Icon }) => (
            <Button key={label} type="button" variant="ghost" className="attachment-option" onClick={() => { onChoose(label); onOpenChange(false); }}>
              <span className="attachment-icon"><Icon className="size-5" /></span><span>{label}</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function NewMomentDialog({
  open,
  onOpenChange,
  onPublish,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPublish: (text: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onPublish(draft.trim());
    setDraft("");
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog">
        <DialogHeader><DialogTitle>Share a moment</DialogTitle><DialogDescription>A small update for your people.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={240} placeholder="What’s happening?" className="moment-textarea" aria-label="Moment text" />
          <div className="flex items-center justify-between text-xs text-muted-foreground"><span>Only visible in this preview.</span><span>{draft.length}/240</span></div>
          <Button type="submit" variant="default" className="dialog-submit" disabled={!draft.trim()}>Post moment</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FeatureDialog({
  feature,
  open,
  onOpenChange,
}: {
  feature: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="app-dialog">
        <DialogHeader><DialogTitle>{feature}</DialogTitle><DialogDescription>Find your corner of the BroUp community.</DialogDescription></DialogHeader>
        <div className="feature-dialog-content">
          <div className="feature-dialog-mark"><Sparkles className="size-6" /></div>
          <p>{feature === "Nearby" ? "There are 34 people nearby in this sample community." : "Your people are here. The room is warming up for tonight."}</p>
          <Button type="button" variant="default" className="dialog-submit" onClick={() => onOpenChange(false)}>Sounds good</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function BroupApp() {
  const [activeTab, setActiveTab] = useState<TabId>("rooms");
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [messagesByChat, setMessagesByChat] = useState<Record<string, DemoMessage[]>>(() =>
    Object.fromEntries(Object.entries(INITIAL_MESSAGES).map(([id, items]) => [id, [...items]])),
  );
  const [currentRoom, setCurrentRoom] = useState<DemoRoom | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);
  const [matchGame, setMatchGame] = useState("Who’s the Spy");
  const [signInOpen, setSignInOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [momentOpen, setMomentOpen] = useState(false);
  const [newMoment, setNewMoment] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedChatIds, setSelectedChatIds] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const selectedChat = chats.find((chat) => chat.id === selectedChatId) ?? null;

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const createRoom = (title: string, category: RoomCategory, passwordProtected: boolean) => {
    const room: DemoRoom = {
      id: `room-${Date.now()}`,
      title,
      host: signedIn ? "sandy" : "You",
      category,
      members: 1,
      image: BROUP_IMAGES.partyBirthday,
      subtitle: "Your room is open. Say hello!",
      access: passwordProtected ? "Friends" : "Open",
      passwordProtected,
    };
    setRooms((current) => [room, ...current]);
    setActiveTab("rooms");
    setCurrentRoom(room);
    showToast("Room created in this preview.");
  };

  const joinRoom = (room: DemoRoom) => {
    setCurrentRoom(room);
  };

  const openChat = (chat: ChatThread) => {
    setSelectedChatId(chat.id);
    setChats((current) => current.map((item) => item.id === chat.id ? { ...item, unread: 0 } : item));
  };

  const sendMessage = (chatId: string, text: string) => {
    const message: DemoMessage = { id: `message-${Date.now()}`, text, own: true, time: "Now" };
    setMessagesByChat((current) => ({ ...current, [chatId]: [...(current[chatId] ?? []), message] }));
    setChats((current) => current.map((chat) => chat.id === chatId ? { ...chat, preview: `You: ${text}`, time: "Now" } : chat));
  };

  const toggleChatSelection = (id: string) => {
    setSelectedChatIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const selectAllChats = () => {
    setSelectedChatIds((current) => current.length === chats.length ? [] : chats.map((chat) => chat.id));
  };

  const pinSelectedChats = () => {
    setChats((current) => current.map((chat) => selectedChatIds.includes(chat.id) ? { ...chat, pinned: true } : chat));
    setSelectedChatIds([]);
    showToast("Selected chats pinned.");
  };

  const deleteSelectedChats = () => {
    setChats((current) => current.filter((chat) => !selectedChatIds.includes(chat.id)));
    setSelectedChatIds([]);
    showToast("Selected chats removed from this preview.");
  };

  const playGame = (gameName: string) => {
    setMatchGame(gameName);
    setMatchOpen(true);
  };

  const body = currentRoom ? (
    <VoiceRoomView room={currentRoom} onLeave={() => setCurrentRoom(null)} onToast={showToast} />
  ) : selectedChat ? (
    <DirectChatView
      chat={selectedChat}
      messages={messagesByChat[selectedChat.id] ?? []}
      onBack={() => setSelectedChatId(null)}
      onSend={(text) => sendMessage(selectedChat.id, text)}
      onAttachment={() => setAttachmentsOpen(true)}
      onCall={() => {
        setSelectedChatId(null);
        const room = INITIAL_ROOMS.find((item) => item.id === "room-after-hours");
        if (room) setCurrentRoom(room);
        else showToast("No room is available right now.");
      }}
    />
  ) : activeTab === "rooms" ? (
    <VoiceRoomsView rooms={rooms} onCreate={() => setCreateRoomOpen(true)} onJoin={joinRoom} onToast={showToast} />
  ) : activeTab === "games" ? (
    <GamesView onPlay={playGame} onOpenRooms={() => setActiveTab("rooms")} onToast={showToast} />
  ) : activeTab === "chats" ? (
    <ChatsView
      chats={chats}
      editMode={editMode}
      selectedIds={selectedChatIds}
      onToggleEdit={() => { setEditMode((value) => !value); setSelectedChatIds([]); }}
      onOpenChat={openChat}
      onToggleSelection={toggleChatSelection}
      onSelectAll={selectAllChats}
      onPinSelected={pinSelectedChats}
      onDeleteSelected={deleteSelectedChats}
    />
  ) : activeTab === "discover" ? (
    <DiscoverView newMoment={newMoment} onCreateMoment={() => setMomentOpen(true)} onToast={showToast} />
  ) : (
    <MeView signedIn={signedIn} onSignIn={() => setSignInOpen(true)} onToast={showToast} />
  );

  const unreadChatCount = chats.reduce((sum, chat) => sum + chat.unread, 0);
  return (
    <div className="broup-stage">
      <main className="broup-shell">
        {!currentRoom && !selectedChat && (
          <AppHeader onOpenSignIn={() => setSignInOpen(true)} onNotify={() => showToast("You’re all caught up.")} signedIn={signedIn} />
        )}
        <div className={`broup-main ${currentRoom || selectedChat ? "broup-main-full" : ""}`} key={currentRoom ? "room" : selectedChat ? "chat" : activeTab}>
          {body}
        </div>
        {!currentRoom && !selectedChat && <BottomNavigation activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setEditMode(false); setSelectedChatIds([]); }} unreadCount={unreadChatCount} />}

        <CreateRoomDialog open={createRoomOpen} onOpenChange={setCreateRoomOpen} onCreate={createRoom} />
        <MatchmakingDialog open={matchOpen} onOpenChange={setMatchOpen} gameName={matchGame} onToast={showToast} />
        <LoginDialog open={signInOpen} onOpenChange={setSignInOpen} onSignIn={() => { setSignedIn(true); showToast("Welcome to BroUp — demo profile active."); }} />
        <AttachmentDialog open={attachmentsOpen} onOpenChange={setAttachmentsOpen} onChoose={(option) => showToast(`${option} is a preview action.`)} />
        <NewMomentDialog open={momentOpen} onOpenChange={setMomentOpen} onPublish={(text) => { setNewMoment(text); setActiveTab("discover"); showToast("Your moment is live in this preview."); }} />

        {toast && <div className="app-toast" role="status" aria-live="polite"><Sparkles className="size-4" />{toast}</div>}
      </main>
    </div>
  );
}