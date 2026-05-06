import React, { useState, useEffect } from "react";
import { Check, Plus, Trash2, Edit2, Flame, FileText, Settings, X, ChevronLeft } from "lucide-react";

const STORAGE_KEY = "morgenroutine-v1";

const COLORS = {
  dark: "#10442b",
  green: "#0e653d",
  cream: "#f2eee0",
};

const DEFAULT_ITEMS = [
  { id: "1", text: "Glas Wasser" },
  { id: "2", text: "5 Min Stille / Atmung" },
  { id: "3", text: "Tagesziel notieren" },
  { id: "4", text: "Bewegung (10 Min)" },
];

const todayKey = () => new Date().toISOString().slice(0, 10);

const dateAddDays = (dateStr, days) => {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const isDayComplete = (dayLog) =>
  dayLog && dayLog.target > 0 && dayLog.completed.length >= dayLog.target;

const calculateStreak = (log) => {
  const today = todayKey();
  let streak = 0;
  const todayLog = log[today];
  let cursor = isDayComplete(todayLog) ? today : dateAddDays(today, -1);
  while (true) {
    const dayLog = log[cursor];
    if (!isDayComplete(dayLog)) break;
    streak++;
    cursor = dateAddDays(cursor, -1);
  }
  return streak;
};

const calculateLongestStreak = (log) => {
  const days = Object.keys(log).sort();
  let longest = 0;
  let current = 0;
  let prevDay = null;
  for (const day of days) {
    if (isDayComplete(log[day])) {
      if (prevDay && dateAddDays(prevDay, 1) === day) current++;
      else current = 1;
      longest = Math.max(longest, current);
      prevDay = day;
    } else {
      current = 0;
      prevDay = null;
    }
  }
  return longest;
};

const countCompleteDays = (log) =>
  Object.values(log).filter(isDayComplete).length;

export default function Morgenroutine() {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [log, setLog] = useState({});
  const [view, setView] = useState("today");
  const [newItem, setNewItem] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loaded, setLoaded] = useState(false);

  const today = todayKey();
  const todayLog = log[today] || { completed: [], notes: "", target: items.length };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.items) setItems(data.items);
        if (data.log) setLog(data.log);
      }
    } catch {}
    setLoaded(true);
  }, []);

  const persist = (nextItems, nextLog) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items: nextItems, log: nextLog })
      );
    } catch (e) {
      console.error("Speichern fehlgeschlagen", e);
    }
  };

  const toggleItem = (id) => {
    const current = log[today] || { completed: [], notes: "", target: items.length };
    const completed = current.completed.includes(id)
      ? current.completed.filter((x) => x !== id)
      : [...current.completed, id];
    const updated = {
      ...current,
      completed,
      target: current.target || items.length,
    };
    const nextLog = { ...log, [today]: updated };
    setLog(nextLog);
    persist(items, nextLog);
  };

  const updateNotes = (text) => {
    const current = log[today] || { completed: [], notes: "", target: items.length };
    const updated = { ...current, notes: text, target: current.target || items.length };
    const nextLog = { ...log, [today]: updated };
    setLog(nextLog);
    persist(items, nextLog);
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    const next = [...items, { id: Date.now().toString(), text: newItem.trim() }];
    setItems(next);
    setNewItem("");
    persist(next, log);
  };

  const deleteItem = (id) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    persist(next, log);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const saveEdit = () => {
    if (!editText.trim()) return;
    const next = items.map((i) =>
      i.id === editingId ? { ...i, text: editText.trim() } : i
    );
    setItems(next);
    setEditingId(null);
    persist(next, log);
  };

  const streak = calculateStreak(log);
  const longest = calculateLongestStreak(log);
  const completedCount = todayLog.completed.length;
  const percent = items.length
    ? Math.round((completedCount / items.length) * 100)
    : 0;
  const completeDays = countCompleteDays(log);

  const dateFormatted = new Date().toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  if (!loaded) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: COLORS.cream }}
      >
        <p
          className="uppercase text-xs"
          style={{
            color: COLORS.green,
            fontFamily: "Inter, sans-serif",
            letterSpacing: "0.2em",
          }}
        >
          Lade…
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: COLORS.cream,
        fontFamily: "Inter, sans-serif",
      }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div className="px-6 pt-10 pb-7" style={{ backgroundColor: COLORS.dark }}>
        <div className="flex justify-between items-start mb-7">
          <div>
            <p
              className="uppercase mb-2"
              style={{
                color: COLORS.cream,
                opacity: 0.6,
                fontSize: 10,
                letterSpacing: "0.25em",
                fontWeight: 500,
              }}
            >
              Morgenroutine
            </p>
            <h1
              style={{
                color: COLORS.cream,
                fontFamily: "Playfair Display, serif",
                fontSize: 22,
                lineHeight: 1.2,
                fontWeight: 400,
              }}
            >
              {dateFormatted}
            </h1>
          </div>
          <button
            onClick={() => setView(view === "settings" ? "today" : "settings")}
            className="p-2 -mr-2"
            style={{ color: COLORS.cream }}
            aria-label="Einstellungen"
          >
            {view === "settings" ? <X size={20} /> : <Settings size={20} />}
          </button>
        </div>

        {view === "today" && (
          <div className="flex gap-3">
            <div
              className="flex-1 px-4 py-3 rounded"
              style={{ backgroundColor: COLORS.green }}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Flame size={12} style={{ color: COLORS.cream, opacity: 0.7 }} />
                <p
                  className="uppercase"
                  style={{
                    color: COLORS.cream,
                    opacity: 0.7,
                    fontSize: 9,
                    letterSpacing: "0.2em",
                    fontWeight: 500,
                  }}
                >
                  Streak
                </p>
              </div>
              <p
                style={{
                  color: COLORS.cream,
                  fontFamily: "Playfair Display, serif",
                  fontSize: 30,
                  lineHeight: 1,
                  fontWeight: 400,
                }}
              >
                {streak}
                <span
                  style={{
                    fontSize: 12,
                    opacity: 0.6,
                    marginLeft: 6,
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  Tage
                </span>
              </p>
            </div>
            <div
              className="flex-1 px-4 py-3 rounded"
              style={{ backgroundColor: COLORS.green }}
            >
              <p
                className="uppercase mb-1"
                style={{
                  color: COLORS.cream,
                  opacity: 0.7,
                  fontSize: 9,
                  letterSpacing: "0.2em",
                  fontWeight: 500,
                }}
              >
                Heute
              </p>
              <p
                style={{
                  color: COLORS.cream,
                  fontFamily: "Playfair Display, serif",
                  fontSize: 30,
                  lineHeight: 1,
                  fontWeight: 400,
                }}
              >
                {percent}
                <span
                  style={{
                    fontSize: 12,
                    opacity: 0.6,
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  %
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* TODAY VIEW */}
      {view === "today" && (
        <div className="px-6 py-7">
          <div className="space-y-2 mb-9">
            {items.length === 0 && (
              <div
                className="text-center py-10 rounded"
                style={{
                  border: `1px dashed ${COLORS.green}`,
                  color: COLORS.green,
                  opacity: 0.7,
                  fontSize: 14,
                }}
              >
                Noch keine Routine.<br />Tippe oben auf das Zahnrad.
              </div>
            )}
            {items.map((item) => {
              const checked = todayLog.completed.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className="w-full flex items-center gap-3 px-4 py-4 rounded text-left transition-colors"
                  style={{
                    backgroundColor: checked ? COLORS.green : "transparent",
                    border: `1.5px solid ${COLORS.green}`,
                    color: checked ? COLORS.cream : COLORS.dark,
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: checked ? COLORS.cream : "transparent",
                      border: `1.5px solid ${
                        checked ? COLORS.cream : COLORS.green
                      }`,
                    }}
                  >
                    {checked && (
                      <Check
                        size={12}
                        style={{ color: COLORS.green }}
                        strokeWidth={3}
                      />
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: 15,
                      textDecoration: checked ? "line-through" : "none",
                      opacity: checked ? 0.85 : 1,
                    }}
                  >
                    {item.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Notes */}
          <div className="mb-9">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={12} style={{ color: COLORS.green }} />
              <p
                className="uppercase"
                style={{
                  color: COLORS.green,
                  fontSize: 10,
                  letterSpacing: "0.25em",
                  fontWeight: 500,
                }}
              >
                Notiz heute
              </p>
            </div>
            <textarea
              value={todayLog.notes}
              onChange={(e) => updateNotes(e.target.value)}
              placeholder="Was beschäftigt dich heute?"
              rows={4}
              className="w-full p-4 rounded resize-none"
              style={{
                backgroundColor: "transparent",
                border: `1.5px solid ${COLORS.green}`,
                color: COLORS.dark,
                fontFamily: "Inter, sans-serif",
                fontSize: 14,
                outline: "none",
                lineHeight: 1.5,
              }}
            />
          </div>

          {/* Stats */}
          <div
            className="pt-6 grid grid-cols-2 gap-6"
            style={{ borderTop: `1px solid ${COLORS.green}` }}
          >
            <div>
              <p
                className="uppercase mb-1.5"
                style={{
                  color: COLORS.green,
                  fontSize: 9,
                  letterSpacing: "0.25em",
                  fontWeight: 500,
                  opacity: 0.8,
                }}
              >
                Längste Streak
              </p>
              <p
                style={{
                  color: COLORS.dark,
                  fontFamily: "Playfair Display, serif",
                  fontSize: 24,
                  fontWeight: 400,
                  lineHeight: 1,
                }}
              >
                {longest}
                <span
                  style={{
                    fontSize: 11,
                    marginLeft: 4,
                    opacity: 0.6,
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  Tage
                </span>
              </p>
            </div>
            <div>
              <p
                className="uppercase mb-1.5"
                style={{
                  color: COLORS.green,
                  fontSize: 9,
                  letterSpacing: "0.25em",
                  fontWeight: 500,
                  opacity: 0.8,
                }}
              >
                Komplette Tage
              </p>
              <p
                style={{
                  color: COLORS.dark,
                  fontFamily: "Playfair Display, serif",
                  fontSize: 24,
                  fontWeight: 400,
                  lineHeight: 1,
                }}
              >
                {completeDays}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS VIEW */}
      {view === "settings" && (
        <div className="px-6 py-7">
          <button
            onClick={() => setView("today")}
            className="flex items-center gap-1 mb-6 -ml-1"
            style={{ color: COLORS.green, fontSize: 13 }}
          >
            <ChevronLeft size={16} />
            <span>Zurück</span>
          </button>

          <p
            className="uppercase mb-4"
            style={{
              color: COLORS.green,
              fontSize: 10,
              letterSpacing: "0.25em",
              fontWeight: 500,
            }}
          >
            Routine bearbeiten
          </p>

          <div className="space-y-2 mb-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 px-3 py-3 rounded"
                style={{ border: `1.5px solid ${COLORS.green}` }}
              >
                {editingId === item.id ? (
                  <>
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                      className="flex-1 px-1"
                      style={{
                        backgroundColor: "transparent",
                        color: COLORS.dark,
                        outline: "none",
                        border: "none",
                        fontFamily: "Inter, sans-serif",
                        fontSize: 14,
                      }}
                      autoFocus
                    />
                    <button
                      onClick={saveEdit}
                      className="p-1"
                      style={{ color: COLORS.green }}
                    >
                      <Check size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <span
                      className="flex-1"
                      style={{ color: COLORS.dark, fontSize: 14 }}
                    >
                      {item.text}
                    </span>
                    <button
                      onClick={() => startEdit(item)}
                      className="p-1.5"
                      style={{ color: COLORS.green, opacity: 0.7 }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-1.5"
                      style={{ color: COLORS.green, opacity: 0.7 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder="Neuer Punkt…"
              className="flex-1 px-4 py-3 rounded"
              style={{
                backgroundColor: "transparent",
                border: `1.5px solid ${COLORS.green}`,
                color: COLORS.dark,
                outline: "none",
                fontFamily: "Inter, sans-serif",
                fontSize: 14,
              }}
            />
            <button
              onClick={addItem}
              className="px-4 rounded flex items-center justify-center"
              style={{ backgroundColor: COLORS.green, color: COLORS.cream }}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-8 mt-2 text-center">
        <p
          className="uppercase"
          style={{
            color: COLORS.green,
            opacity: 0.5,
            fontSize: 9,
            letterSpacing: "0.3em",
            fontWeight: 500,
          }}
        >
          Simple · Daily · {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
