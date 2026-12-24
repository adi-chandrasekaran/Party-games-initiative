import { useEffect, useState } from "react";
import { formatAppTitle, groupArcadeApps, initialsFor, profileActivity } from "./launcher";

/**
 * Recess shell (ADR-0008, docs/design/recess-reference.md).
 *
 * This file owns presentation only. Navigation state, launch handlers, deck selection, and the
 * not-yet-redesigned pages (statistics, chats, decks, in-shell games, the micro-app frame) stay
 * in ForgeShell and arrive here as props, so both shells share one source of behavior.
 *
 * Styles live in recess.css, which main.jsx imports after the legacy sheets.
 */

const PRIMARY_DESTINATIONS = [
  { id: "hub", label: "Home", icon: "home" },
  { id: "arcade", label: "Arcade", icon: "arcade" },
  { id: "planner", label: "Planner", icon: "planner" },
  { id: "clubs", label: "Clubs", icon: "clubs" },
  { id: "classes", label: "Classes", icon: "classes" },
];
const REQUESTS_DESTINATION = { id: "requests", label: "Requests", icon: "requests" };

const ICON_PATHS = {
  home: <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />,
  arcade: (
    <>
      <rect x="2" y="7" width="20" height="10" rx="5" />
      <path d="M7 10v4M5 12h4M15.5 12h.01M18 12h.01" />
    </>
  ),
  planner: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  clubs: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.7.8 2.7 2.5 3 5.2" />
    </>
  ),
  classes: (
    <>
      <path d="m2 9 10-5 10 5-10 5z" />
      <path d="M6 11.5V16c1.5 1.5 3.5 2.3 6 2.3s4.5-.8 6-2.3v-4.5" />
    </>
  ),
  requests: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" />
    </>
  ),
  admin: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15 10.5" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
    </>
  ),
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  // Launcher glyphs, keyed by the registry `icon` value.
  imposter: (
    <>
      <path d="M3 8c3-2 6-2 9 0 3-2 6-2 9 0 0 5-2 8-5 8-2 0-3-2-4-2s-2 2-4 2c-3 0-5-3-5-8z" />
      <path d="M7.5 11h2M14.5 11h2" />
    </>
  ),
  crossword: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6zM9 9h6v6H9z" />,
  jeopardy: <path d="M3 4h18v16H3zM3 9h18M3 14h18M9 4v16M15 4v16" />,
  flashcards: (
    <>
      <rect x="3" y="7" width="14" height="11" rx="2" />
      <path d="M7 4h12a2 2 0 0 1 2 2v9M7 11h6M7 14h4" />
    </>
  ),
  quizbowl: (
    <>
      <path d="m3 6 1.5 1.5L7 5M3 17l1.5 1.5L7 16M11 6.5h10M11 12h10M11 17.5h10" />
      <circle cx="5" cy="12" r="1.5" />
    </>
  ),
  wordmatch: (
    <>
      <rect x="2" y="4" width="8" height="5" rx="2.5" />
      <rect x="14" y="15" width="8" height="5" rx="2.5" />
      <path d="M10 6.5h3a3 3 0 0 1 3 3V15" />
    </>
  ),
  habit: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
      <path d="m4.8 6.5 1.2 1.2 2.2-2.4M15.8 17.5l1.2 1.2 2.2-2.4" />
    </>
  ),
  todo: (
    <>
      <rect x="3" y="4" width="5" height="16" rx="1.5" />
      <rect x="9.5" y="4" width="5" height="10" rx="1.5" />
      <rect x="16" y="4" width="5" height="13" rx="1.5" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M9.5 2h5" />
    </>
  ),
  assignments: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9.5h18M3 14.5h18M9 4v16" />
    </>
  ),
};

export function RxIcon({ name, className = "rx-icon" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICON_PATHS[name] || ICON_PATHS.arcade}
    </svg>
  );
}

function RxAvatar({ user, className = "" }) {
  if (user?.avatar) {
    return <img className={`rx-avatar ${className}`.trim()} src={user.avatar} alt="" />;
  }
  return (
    <span className={`rx-avatar rx-avatar--fallback ${className}`.trim()} aria-hidden="true">
      <RxIcon name="profile" className="rx-avatar__glyph" />
    </span>
  );
}

function NavButton({ item, active, onSelect, className }) {
  return (
    <button
      type="button"
      className={className}
      aria-current={active ? "page" : undefined}
      onClick={() => onSelect(item.id)}
    >
      <RxIcon name={item.icon} />
      <span>{item.label}</span>
    </button>
  );
}

function ThemeButton({ theme, onToggleTheme, className, showLabel = true }) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className={className} onClick={onToggleTheme} aria-label={`Switch to ${next} theme`}>
      <RxIcon name={next === "dark" ? "moon" : "sun"} />
      {showLabel ? <span>{next === "dark" ? "Dark" : "Light"}</span> : null}
    </button>
  );
}

function Rail({ activeView, onSelectView, theme, onToggleTheme, canOpenAdmin, onOpenAdmin, user }) {
  return (
    <nav className="rx-rail" aria-label="Primary">
      <button type="button" className="rx-brand" onClick={() => onSelectView("hub")} aria-label="Forge home">
        <span className="rx-brand__word">Forge</span>
      </button>
      <div className="rx-rail__group">
        {[...PRIMARY_DESTINATIONS, REQUESTS_DESTINATION].map((item) => (
          <NavButton key={item.id} item={item} active={activeView === item.id} onSelect={onSelectView} className="rx-rail__item" />
        ))}
        {canOpenAdmin ? (
          <button
            type="button"
            className="rx-rail__item"
            onClick={onOpenAdmin}
            aria-label="Admin panel"
            aria-current={activeView === "admin" ? "page" : undefined}
          >
            <RxIcon name="admin" />
            <span>Admin</span>
          </button>
        ) : null}
      </div>
      <div className="rx-rail__group rx-rail__group--end">
        <ThemeButton theme={theme} onToggleTheme={onToggleTheme} className="rx-rail__item" />
        <button
          type="button"
          className="rx-rail__item"
          aria-current={activeView === "profile" ? "page" : undefined}
          onClick={() => onSelectView("profile")}
        >
          {user?.avatar ? <RxAvatar user={user} className="rx-avatar--rail" /> : <RxIcon name="profile" />}
          <span>Profile</span>
        </button>
      </div>
    </nav>
  );
}

/** Narrow-width chrome: brand and secondary destinations on top, primary destinations below. */
function TopBar({ activeView, onSelectView, theme, onToggleTheme, canOpenAdmin, onOpenAdmin }) {
  return (
    <header className="rx-topbar">
      <button type="button" className="rx-brand" onClick={() => onSelectView("hub")} aria-label="Forge home">
        <span className="rx-brand__word">Forge</span>
      </button>
      <div className="rx-topbar__actions">
        {canOpenAdmin ? (
          <button
            type="button"
            className="rx-iconbtn"
            onClick={onOpenAdmin}
            aria-label="Admin panel"
            aria-current={activeView === "admin" ? "page" : undefined}
          >
            <RxIcon name="admin" />
          </button>
        ) : null}
        <ThemeButton theme={theme} onToggleTheme={onToggleTheme} className="rx-iconbtn" showLabel={false} />
        <button
          type="button"
          className="rx-iconbtn"
          aria-label="Requests"
          aria-current={activeView === "requests" ? "page" : undefined}
          onClick={() => onSelectView("requests")}
        >
          <RxIcon name="requests" />
        </button>
        <button
          type="button"
          className="rx-iconbtn"
          aria-label="Profile"
          aria-current={activeView === "profile" ? "page" : undefined}
          onClick={() => onSelectView("profile")}
        >
          <RxIcon name="profile" />
        </button>
      </div>
    </header>
  );
}

function BottomBar({ activeView, onSelectView }) {
  return (
    <nav className="rx-tabbar" aria-label="Primary">
      {PRIMARY_DESTINATIONS.map((item) => (
        <NavButton key={item.id} item={item} active={activeView === item.id} onSelect={onSelectView} className="rx-tabbar__item" />
      ))}
    </nav>
  );
}

export function PageHeader({ title, lede, children }) {
  return (
    <header className="rx-head">
      <div className="rx-head__copy">
        <h1 className="rx-title">{title}</h1>
        {lede ? <p className="rx-lede">{lede}</p> : null}
      </div>
      {children}
    </header>
  );
}

/**
 * The chrome around every Recess page: rail at desktop widths, top and bottom bars at narrow
 * ones. `chrome` carries the navigation state and handlers the three bars share.
 */
export function RecessFrame({ chrome, immersive = false, children }) {
  return (
    <div className="rx-shell" data-rx-immersive={immersive ? "true" : undefined}>
      <Rail {...chrome} />
      <TopBar {...chrome} />
      <main className="rx-main">{children}</main>
      <BottomBar activeView={chrome.activeView} onSelectView={chrome.onSelectView} />
    </div>
  );
}

/** Dark strip with one action; used to route people to Requests. */
function ActionStrip({ title, text, actionLabel, onAction }) {
  return (
    <div className="rx-strip">
      <div>
        <h2 className="rx-strip__title">{title}</h2>
        <p className="rx-strip__text">{text}</p>
      </div>
      <button type="button" className="rx-btn rx-btn--yellow" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}

function HomePage({ onSelectView }) {
  const openAreas = [
    { id: "arcade", title: "Arcade", text: "Learning games. Host a room for friends, or study on your own with a deck." },
    { id: "planner", title: "Planner", text: "Four personal tools: Habit Tracker, To-Do Board, Timer and Assignments." },
  ];
  const requestAreas = [
    { id: "clubs", title: "Clubs", text: "Private club spaces. Ask to join." },
    { id: "classes", title: "Classes", text: "Private classroom spaces. Ask to join." },
    { id: "requests", title: "Requests", text: "Need an app for your club or class? Ask for one." },
  ];

  const areaTile = (area, tone) => (
    <button key={area.id} type="button" className={`rx-area rx-area--${tone}`} onClick={() => onSelectView(area.id)}>
      <span className="rx-area__copy">
        <span className="rx-area__title">{area.title}</span>
        <span className="rx-area__text">{area.text}</span>
      </span>
      <RxIcon name="arrow" />
    </button>
  );

  return (
    <div className="rx-page">
      <div className="rx-hero-row">
        <section className="rx-block rx-block--cobalt rx-hero">
          <p className="rx-hero__eyebrow">The Forge</p>
          <h1 className="rx-hero__title">Student-built games and tools for AISC.</h1>
          <p className="rx-hero__text">
            The Forge turns school ideas into things you can use: multiplayer learning games, study apps, club dashboards, event systems and
            utilities teachers ask for.
          </p>
          <div className="rx-hero__actions">
            <button type="button" className="rx-btn rx-btn--light" onClick={() => onSelectView("arcade")}>
              Open the Arcade
            </button>
            <button type="button" className="rx-btn rx-btn--ghost" onClick={() => onSelectView("requests")}>
              Request an app
            </button>
          </div>
        </section>
        <section className="rx-block rx-block--raised rx-updates" aria-labelledby="rx-updates-title">
          <h2 id="rx-updates-title" className="rx-block__title">
            Updates
          </h2>
          <p className="rx-block__text">Nothing new yet. News from the Forge team will show up here.</p>
        </section>
      </div>

      <section className="rx-section">
        <h2 className="rx-section__title">Open to everyone</h2>
        <div className="rx-grid rx-grid--wide">{openAreas.map((area) => areaTile(area, "yellow"))}</div>
      </section>

      <section className="rx-section">
        <h2 className="rx-section__title">By request</h2>
        <div className="rx-grid">{requestAreas.map((area) => areaTile(area, "surface"))}</div>
      </section>
    </div>
  );
}

function LauncherTile({ app, tone, size, actionLabel, onLaunch }) {
  return (
    <button type="button" className={`rx-tile rx-tile--${tone} rx-tile--${size}`} onClick={() => onLaunch(app)}>
      <RxIcon name={app.icon} className="rx-tile__glyph" />
      <span className="rx-tile__copy">
        <span className="rx-tile__title">{formatAppTitle(app.title)}</span>
        <span className="rx-tile__text">{app.subtitle}</span>
      </span>
      <span className="rx-pill">{app.actionLabel || actionLabel}</span>
    </button>
  );
}

function WorkspacePage({ workspace, tab, onSelectTab, arcadeApps, plannerApps, onLaunchArcade, onLaunchPlanner, onSelectView, legacyContent }) {
  const isPlanner = workspace === "planner";
  const title = isPlanner ? "Planner" : "Arcade";
  const tabs = [
    { id: "home", label: isPlanner ? "Tools" : "Games" },
    { id: "decks", label: "Decks" },
    { id: "stats", label: "Stats" },
    { id: "chats", label: "Chats" },
  ];

  return (
    <div className="rx-page">
      <PageHeader
        title={title}
        lede={
          isPlanner
            ? "Four personal tools for habits, tasks, study time and assignments."
            : "Learning games built by AISC students. Host a room for friends, or study on your own with a deck."
        }
      >
        <nav className="rx-tabs" aria-label={`${title} sections`}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className="rx-tab"
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => onSelectTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </PageHeader>

      {tab !== "home" ? (
        <div className="rx-legacy">{legacyContent}</div>
      ) : isPlanner ? (
        <>
          <div className="rx-grid rx-grid--wide">
            {plannerApps.map((app) => (
              <LauncherTile key={app.id} app={app} tone="yellow" size="tall" actionLabel="Open" onLaunch={onLaunchPlanner} />
            ))}
          </div>
          <ActionStrip
            title="Missing a tool?"
            text="Ask the Forge team to build it."
            actionLabel="Request a tool"
            onAction={() => onSelectView("requests")}
          />
        </>
      ) : (
        groupArcadeApps(arcadeApps).map((group) => (
          <section key={group.id} className="rx-section">
            <div className="rx-section__head">
              <h2 className="rx-section__title">{group.title}</h2>
              <p className="rx-section__note">{group.note}</p>
            </div>
            <div className="rx-grid">
              {group.apps.map((app) => (
                <LauncherTile
                  key={app.id}
                  app={app}
                  tone={group.tone}
                  size={group.tone === "cobalt" ? "tall" : "row"}
                  actionLabel={group.actionLabel}
                  onLaunch={onLaunchArcade}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function CommunityPage({ kind, lede, cards, onSelectView }) {
  // Requests are not persisted yet (unchanged from the previous shell): the button records the
  // click for this visit only.
  const [requestedIds, setRequestedIds] = useState([]);
  const singular = kind === "Clubs" ? "club" : "class";

  return (
    <div className="rx-page">
      <PageHeader title={kind} lede={lede} />
      <ul className="rx-rows">
        {cards.map((card) => {
          const requested = requestedIds.includes(card.id);
          return (
            <li key={card.id} className="rx-row">
              <span className="rx-badge" aria-hidden="true">
                {initialsFor(card.name)}
              </span>
              <div className="rx-row__copy">
                <h2 className="rx-row__title">{card.name}</h2>
                <p className="rx-row__text">{card.description}</p>
                <p className="rx-row__meta">{[card.owner, card.members, card.visibility].filter(Boolean).join(" · ")}</p>
              </div>
              <button
                type="button"
                className={`rx-btn ${requested ? "rx-btn--outline" : "rx-btn--primary"}`}
                disabled={requested}
                onClick={() => setRequestedIds((current) => (current.includes(card.id) ? current : [...current, card.id]))}
              >
                {requested ? "Request sent" : "Request to join"}
              </button>
            </li>
          );
        })}
      </ul>
      <ActionStrip
        title={`Don't see your ${singular}?`}
        text="Ask the Forge team to set up a space for it."
        actionLabel="Request a space"
        onAction={() => onSelectView("requests")}
      />
    </div>
  );
}

function RequestsPage({ onSubmitFeedback }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setStatus("");
    setError("");
    setSubmitting(true);
    try {
      await onSubmitFeedback(message);
      setMessage("");
      setStatus("Feedback sent to the Forge team.");
    } catch (submissionError) {
      setError(submissionError.message || "Unable to send feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rx-page">
      <PageHeader
        title="Requests"
        lede="Need an app for your friends, your club or your students? Tell the Forge team what you have in mind."
      />
      <div className="rx-split">
        <form className="rx-block rx-block--surface rx-form" onSubmit={submit}>
          <label className="rx-block__title" htmlFor="feedback-message">
            Send feedback
          </label>
          <textarea
            id="feedback-message"
            name="message"
            className="rx-textarea"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tell the Forge team what you think."
            maxLength={2000}
            required
          />
          <div className="rx-form__foot">
            <p className="rx-form__hint">Goes straight to the Forge team.</p>
            <button type="submit" className="rx-btn rx-btn--primary" disabled={submitting || !message.trim()}>
              {submitting ? "Sending feedback…" : "Send feedback"}
            </button>
          </div>
          {status ? (
            <p className="rx-note rx-note--ok" role="status">
              {status}
            </p>
          ) : null}
          {error ? (
            <p className="rx-note rx-note--error" role="alert">
              {error}
            </p>
          ) : null}
        </form>
        <aside className="rx-block rx-block--yellow rx-tips" aria-labelledby="rx-tips-title">
          <h2 id="rx-tips-title" className="rx-block__title">
            A good request says
          </h2>
          <ul className="rx-tips__list">
            <li>Who it&apos;s for: a club, a class, or just friends.</li>
            <li>What it should do, in a sentence or two.</li>
            <li>When you need it by.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

function ProfilePage({ user, stats, theme, onSetTheme, onLogout, onUpdateProfile, canOpenAdmin, onOpenAdmin, isOwner, onCreateGameDraft }) {
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setUsername(user?.username || "");
    setAvatar(user?.avatar || "");
  }, [user]);

  const saveProfile = async () => {
    try {
      await onUpdateProfile({ username, avatar });
      setMessage("Profile updated.");
      setEditing(false);
    } catch (saveError) {
      setMessage(saveError.message || "Unable to update profile.");
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setMessage("");
    setUsername(user?.username || "");
    setAvatar(user?.avatar || "");
  };

  const loadAvatarFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const activity = profileActivity(stats);

  return (
    <div className="rx-page">
      <PageHeader title="Profile" lede="Your name and email come from your school account. Your username and picture are yours to change." />
      <div className="rx-split">
        <div className="rx-stack">
          <section className="rx-block rx-block--surface rx-identity" aria-label="Account">
            <RxAvatar user={editing ? { ...user, avatar } : user} className="rx-avatar--large" />
            <div className="rx-identity__copy">
              <h2 className="rx-identity__name">{user?.name || "Not set"}</h2>
              <p className="rx-identity__handle">@{user?.username || "username"}</p>
              <p className="rx-verified">
                <RxIcon name="check" />
                Verified AISC account
              </p>
            </div>
            {editing ? null : (
              <button type="button" className="rx-btn rx-btn--outline" onClick={() => setEditing(true)}>
                Edit profile
              </button>
            )}
          </section>

          <section className="rx-block rx-block--surface rx-details" aria-label="Account details">
            <div className="rx-detail">
              <span className="rx-detail__label">Full name</span>
              <span className="rx-detail__value">{user?.name || "Not set"}</span>
            </div>
            <div className="rx-detail">
              {editing ? (
                <>
                  <label className="rx-detail__label" htmlFor="rx-profile-username">
                    Username
                  </label>
                  <input
                    id="rx-profile-username"
                    className="rx-input"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                  />
                </>
              ) : (
                <>
                  <span className="rx-detail__label">Username</span>
                  <span className="rx-detail__value">{user?.username ? `@${user.username}` : "Not set"}</span>
                </>
              )}
            </div>
            <div className="rx-detail">
              <span className="rx-detail__label">Email</span>
              <span className="rx-detail__value">{user?.email || "Not set"}</span>
            </div>
            {editing ? (
              <>
                <div className="rx-detail">
                  <label className="rx-detail__label" htmlFor="rx-profile-picture">
                    Profile picture
                  </label>
                  <input id="rx-profile-picture" className="rx-file" type="file" accept="image/*" onChange={loadAvatarFile} />
                </div>
                <div className="rx-detail rx-detail--actions">
                  <button type="button" className="rx-btn rx-btn--primary" onClick={saveProfile}>
                    Save changes
                  </button>
                  <button type="button" className="rx-btn rx-btn--outline" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </>
            ) : null}
            {message ? (
              <p className="rx-note rx-note--ok" role="status">
                {message}
              </p>
            ) : null}
          </section>

          <div className="rx-profile-foot">
            <div className="rx-theme">
              <span id="rx-theme-label" className="rx-theme__label">
                Theme
              </span>
              <div className="rx-tabs" role="group" aria-labelledby="rx-theme-label">
                {["light", "dark"].map((option) => (
                  <button key={option} type="button" className="rx-tab" aria-pressed={theme === option} onClick={() => onSetTheme(option)}>
                    {option === "light" ? "Light" : "Dark"}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className="rx-btn rx-btn--outline" onClick={onLogout}>
              Log out
            </button>
          </div>

          {canOpenAdmin || isOwner ? (
            <section className="rx-block rx-block--surface rx-admin" aria-labelledby="rx-admin-title">
              <h2 id="rx-admin-title" className="rx-block__title">
                Admin
              </h2>
              <div className="rx-admin__actions">
                {canOpenAdmin ? (
                  <button type="button" className="rx-btn rx-btn--outline" onClick={onOpenAdmin}>
                    Open admin panel
                  </button>
                ) : null}
                {isOwner ? (
                  <>
                    <button type="button" className="rx-btn rx-btn--outline" onClick={() => onCreateGameDraft("public")}>
                      New public game
                    </button>
                    <button type="button" className="rx-btn rx-btn--outline" onClick={() => onCreateGameDraft("private")}>
                      New private game
                    </button>
                  </>
                ) : null}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="rx-activity" aria-label="Your activity">
          {activity.map((tile) => (
            <div key={tile.id} className="rx-block rx-block--yellow rx-stat">
              <span className={`rx-stat__value ${tile.empty ? "rx-stat__value--empty" : ""}`.trim()}>{tile.value}</span>
              <span className="rx-stat__label">{tile.label}</span>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}

export default function RecessShell({
  user,
  stats,
  theme,
  onToggleTheme,
  onSetTheme,
  activeView,
  onSelectView,
  canOpenAdmin,
  onOpenAdmin,
  isOwner,
  onCreateGameDraft,
  workspace,
  workspaceTab,
  onSelectWorkspaceTab,
  arcadeApps,
  plannerApps,
  onLaunchArcade,
  onLaunchPlanner,
  immersive,
  legacyContent,
  clubs,
  classes,
  onLogout,
  onUpdateProfile,
  onSubmitFeedback,
}) {
  const chrome = { activeView, onSelectView, theme, onToggleTheme, canOpenAdmin, onOpenAdmin, user };

  let page;
  if (activeView === "hub") {
    page = <HomePage onSelectView={onSelectView} />;
  } else if (activeView === "arcade" || activeView === "planner") {
    // A running game or micro-app takes the whole content area; it supplies its own back control.
    page = immersive ? (
      <div className="rx-page rx-page--immersive">
        <div className="rx-legacy">{legacyContent}</div>
      </div>
    ) : (
      <WorkspacePage
        workspace={workspace}
        tab={workspaceTab}
        onSelectTab={onSelectWorkspaceTab}
        arcadeApps={arcadeApps}
        plannerApps={plannerApps}
        onLaunchArcade={onLaunchArcade}
        onLaunchPlanner={onLaunchPlanner}
        onSelectView={onSelectView}
        legacyContent={legacyContent}
      />
    );
  } else if (activeView === "profile") {
    page = (
      <ProfilePage
        user={user}
        stats={stats}
        theme={theme}
        onSetTheme={onSetTheme}
        onLogout={onLogout}
        onUpdateProfile={onUpdateProfile}
        canOpenAdmin={canOpenAdmin}
        onOpenAdmin={onOpenAdmin}
        isOwner={isOwner}
        onCreateGameDraft={onCreateGameDraft}
      />
    );
  } else if (activeView === "clubs") {
    page = (
      <CommunityPage
        key="clubs"
        kind="Clubs"
        lede="Each club has a private space for its own apps and tools. Ask to join and you get in once your request is approved."
        cards={clubs}
        onSelectView={onSelectView}
      />
    );
  } else if (activeView === "classes") {
    page = (
      <CommunityPage
        key="classes"
        kind="Classes"
        lede="Each class has a private space for its own apps and resources. Ask to join and you get in once your request is approved."
        cards={classes}
        onSelectView={onSelectView}
      />
    );
  } else {
    page = <RequestsPage onSubmitFeedback={onSubmitFeedback} />;
  }

  return (
    <RecessFrame chrome={chrome} immersive={immersive}>
      {page}
    </RecessFrame>
  );
}
