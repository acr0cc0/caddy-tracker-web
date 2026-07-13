import React from "react";
import ReactDOM from "react-dom/client";
import { CalendarDays, History, Plus, Search, Trash2, WalletCards } from "lucide-react";
import "./styles.css";

type CaddySession = {
  id: string;
  name: string;
  date: string;
  moneyEarned: number;
};

type Tab = "log" | "history";

const STORAGE_KEY = "caddy-sessions.json";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function todayInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeDate(dateValue: string) {
  return `${dateValue}T00:00:00.000Z`;
}

function dateLabel(isoDate: string) {
  return isoDate.slice(0, 10);
}

function compareSessions(left: CaddySession, right: CaddySession) {
  if (left.date === right.date) {
    return left.name.localeCompare(right.name, undefined, { sensitivity: "base" });
  }
  return new Date(right.date).getTime() - new Date(left.date).getTime();
}

function loadSessions(): CaddySession[] {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (!rawValue) return [];

    const parsedValue = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue
      .filter((session): session is CaddySession => {
        return (
          typeof session?.id === "string" &&
          typeof session?.name === "string" &&
          typeof session?.date === "string" &&
          typeof session?.moneyEarned === "number"
        );
      })
      .sort(compareSessions);
  } catch {
    return [];
  }
}

function saveSessions(sessions: CaddySession[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions, null, 2));
}

function totalMoney(sessions: CaddySession[]) {
  return sessions.reduce((total, session) => total + session.moneyEarned, 0);
}

function averageMoney(sessions: CaddySession[]) {
  return sessions.length === 0 ? 0 : totalMoney(sessions) / sessions.length;
}

function sessionsSince(sessions: CaddySession[], days: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days);

  return sessions.filter((session) => {
    const [year, month, day] = dateLabel(session.date).split("-").map(Number);
    return new Date(year, month - 1, day).getTime() >= start.getTime();
  });
}

function App() {
  const [sessions, setSessions] = React.useState<CaddySession[]>(loadSessions);
  const [activeTab, setActiveTab] = React.useState<Tab>("log");
  const [searchText, setSearchText] = React.useState("");

  React.useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  function addSession(session: CaddySession) {
    setSessions((currentSessions) => [...currentSessions, session].sort(compareSessions));
  }

  function deleteSession(id: string) {
    setSessions((currentSessions) => currentSessions.filter((session) => session.id !== id));
  }

  const filteredSessions = sessions.filter((session) => {
    const query = searchText.trim().toLowerCase();
    if (!query) return true;

    return session.name.toLowerCase().includes(query) || dateLabel(session.date).includes(query);
  });

  return (
    <main className="min-h-screen bg-slate-100 text-ink">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-slate-50 shadow-soft">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-5 pb-4 pt-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt=""
              className="h-12 w-12 rounded-[14px] object-cover shadow-sm"
            />
            <div>
              <p className="text-sm font-medium text-fairway-700">Caddy Tracker</p>
              <h1 className="text-2xl font-semibold tracking-normal">Loop Log</h1>
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto px-4 pb-28 pt-4">
          {activeTab === "log" ? (
            <LogView sessions={sessions} onAddSession={addSession} />
          ) : (
            <HistoryView
              sessions={filteredSessions}
              searchText={searchText}
              onSearchChange={setSearchText}
              onDeleteSession={deleteSession}
            />
          )}
        </section>

        <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md border-t border-slate-200 bg-white/95 px-4 pb-5 pt-2 backdrop-blur">
          <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <TabButton
              active={activeTab === "log"}
              icon={<Plus size={18} />}
              label="Log"
              onClick={() => setActiveTab("log")}
            />
            <TabButton
              active={activeTab === "history"}
              icon={<History size={18} />}
              label="History"
              onClick={() => setActiveTab("history")}
            />
          </div>
        </nav>
      </div>
    </main>
  );
}

function LogView({
  sessions,
  onAddSession,
}: {
  sessions: CaddySession[];
  onAddSession: (session: CaddySession) => void;
}) {
  const [name, setName] = React.useState("");
  const [date, setDate] = React.useState(todayInputValue);
  const [moneyEarned, setMoneyEarned] = React.useState("");
  const [validationMessage, setValidationMessage] = React.useState("");

  const parsedMoney = Number(moneyEarned);
  const canSubmit = name.trim().length > 0 && Number.isFinite(parsedMoney) && parsedMoney >= 0;

  function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) {
      setValidationMessage("Enter a name and valid money amount.");
      return;
    }

    onAddSession({
      id: crypto.randomUUID(),
      name: name.trim(),
      date: normalizeDate(date),
      moneyEarned: Math.round(parsedMoney * 100) / 100,
    });

    setName("");
    setDate(todayInputValue());
    setMoneyEarned("");
    setValidationMessage("");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submitForm} className="rounded-2xl border border-slate-200 bg-white">
        <SectionHeader title="New Loop" icon={<CalendarDays size={18} />} />
        <div className="divide-y divide-slate-100">
          <FieldRow label="Name">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Player or group"
              className="field-input"
            />
          </FieldRow>
          <FieldRow label="Date">
            <input
              value={date}
              onChange={(event) => setDate(event.target.value)}
              type="date"
              className="field-input"
            />
          </FieldRow>
          <FieldRow label="Money Earned">
            <input
              value={moneyEarned}
              onChange={(event) => setMoneyEarned(event.target.value)}
              inputMode="decimal"
              placeholder="0.00"
              className="field-input"
            />
          </FieldRow>
        </div>
        <div className="border-t border-slate-100 p-3">
          <button
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-fairway-600 text-sm font-semibold text-white transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={!canSubmit}
            type="submit"
          >
            <Plus size={18} />
            Add Loop
          </button>
        </div>
      </form>

      {validationMessage ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {validationMessage}
        </p>
      ) : null}

      <StatsSummary sessions={sessions} />
    </div>
  );
}

function HistoryView({
  sessions,
  searchText,
  onSearchChange,
  onDeleteSession,
}: {
  sessions: CaddySession[];
  searchText: string;
  onSearchChange: (value: string) => void;
  onDeleteSession: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white">
        <SectionHeader title="History" icon={<Search size={18} />} />
        <div className="p-3">
          <label className="flex h-12 items-center gap-2 rounded-xl bg-slate-100 px-3 text-slate-500">
            <Search size={18} />
            <input
              value={searchText}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search name or yyyy-mm-dd"
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white">
        <SectionHeader title="Saved Loops" icon={<History size={18} />} />
        {sessions.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="font-semibold text-slate-800">No Sessions</p>
            <p className="mt-1 text-sm text-slate-500">
              Saved loops matching your search will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sessions.map((session) => (
              <li key={session.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{session.name}</p>
                  <p className="text-sm text-slate-500">{dateLabel(session.date)}</p>
                </div>
                <p className="font-semibold tabular-nums">
                  {currencyFormatter.format(session.moneyEarned)}
                </p>
                <button
                  aria-label={`Delete ${session.name}`}
                  className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  onClick={() => onDeleteSession(session.id)}
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatsSummary({ sessions }: { sessions: CaddySession[] }) {
  const oneWeekSessions = sessionsSince(sessions, 7);
  const oneMonthSessions = sessionsSince(sessions, 30);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <SectionHeader title="Financial Tracking" icon={<WalletCards size={18} />} />
      <div className="divide-y divide-slate-100">
        <StatRow title="Total Earned" value={currencyFormatter.format(totalMoney(sessions))} />
        <StatRow
          title="Average per Session"
          value={currencyFormatter.format(averageMoney(sessions))}
        />
        <StatRow
          title="1 Week Total"
          value={currencyFormatter.format(totalMoney(oneWeekSessions))}
        />
        <StatRow
          title="1 Week Average"
          value={currencyFormatter.format(averageMoney(oneWeekSessions))}
        />
        <StatRow
          title="1 Month Total"
          value={currencyFormatter.format(totalMoney(oneMonthSessions))}
        />
        <StatRow
          title="1 Month Average"
          value={currencyFormatter.format(averageMoney(oneMonthSessions))}
        />
      </div>
    </section>
  );
}

function SectionHeader({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
      <span className="text-fairway-700">{icon}</span>
      {title}
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 px-4 py-3">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function StatRow({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <p className="text-sm text-slate-600">{title}</p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function TabButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
        active ? "bg-white text-fairway-700 shadow-sm" : "text-slate-500"
      }`}
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
