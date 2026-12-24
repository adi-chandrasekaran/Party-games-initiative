import React, { useEffect, useRef, useState } from "react";
import { API_CONTRACTS } from "@forge/contracts";
import "./crossword.css";

function time(ms) {
  const whole = Math.floor(ms / 1000);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function Setup({ decks, selectedDeckId, onSelectDeck, send, busy }) {
  const deckText = id => decks.find(deck => deck.id === id)?.items?.map(item =>
    item.term + " : " + item.definition).join("\n") || "";
  const [text, setText] = useState(() => deckText(selectedDeckId));
  const [minutes, setMinutes] = useState("");
  const [code, setCode] = useState("");
  function select(id) {
    onSelectDeck(id);
    setText(deckText(id));
  }
  return <div className="cw-setup">
    <form onSubmit={event => {
      event.preventDefault();
      send({ action: "create", text, duration: Number(minutes) * 60 });
    }}>
      <h2>Host a race</h2>
      <label>Shared deck<select value={selectedDeckId} onChange={e => select(e.target.value)}>
        <option value="">Enter your own terms</option>
        {decks.map(deck => <option value={deck.id} key={deck.id}>{deck.title}</option>)}
      </select></label>
      <label>Terms and definitions
        <textarea required maxLength={16000} value={text} onChange={e => { setText(e.target.value); onSelectDeck(""); }}
          placeholder={"Orbit : A path around a planet\nComet : An icy body with a tail\nMeteor : A streak across the sky"} />
      </label>
      <p>One term per line, followed by a colon and its clue. Use 2–40 terms.</p>
      <label>Timer in minutes<input min="1" max="120" type="number" placeholder="No time limit"
        value={minutes} onChange={e => setMinutes(e.target.value)} /></label>
      <button className="cw-primary" disabled={busy}>Create room</button>
    </form>
    <form className="cw-join" onSubmit={event => {
      event.preventDefault();
      send({ action: "join", code });
    }}>
      <h2>Join a race</h2>
      <label>Room code<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
        placeholder="6 digits" value={code} onChange={e => setCode(e.target.value)} /></label>
      <button disabled={busy}>Join room</button>
      <p>Work on your own laptop. Most correct letters wins. Speed breaks ties.</p>
    </form>
  </div>;
}

function Grid({ grid, draft, send, saved, busy }) {
  const [letters, setLetters] = useState(() => draft || " ".repeat(grid.cells.length));
  const [active, setActive] = useState(grid.clues[0]);
  const [confirm, setConfirm] = useState(false);
  const inputs = useRef([]);
  const [index, setIndex] = useState(active.cells[0]);
  const filled = letters.replaceAll(" ", "").length;

  function focus(i, clue = active) {
    if (i === undefined) return;
    setIndex(i);
    setActive(clue);
    inputs.current[i]?.focus();
    inputs.current[i]?.select();
  }
  function selectCell(i, toggle) {
    const options = grid.clues.filter(clue => clue.cells.includes(i));
    const current = options.findIndex(clue => clue.number === active.number && clue.direction === active.direction);
    focus(i, options[current < 0 ? 0 : (current + Number(toggle)) % options.length]);
  }
  function enter(i, value) {
    const letter = value.toUpperCase().slice(-1);
    if (letter && !/^[A-Z0-9]$/.test(letter)) return;
    const next = letters.slice(0, i) + (letter || " ") + letters.slice(i + 1);
    setLetters(next);
    send({ action: "save", letters: next });
    if (letter) focus(active.cells[active.cells.indexOf(i) + 1]);
  }
  function navigate(event, i) {
    const offset = active.cells.indexOf(i);
    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      enter(i, "");
      if (event.key === "Backspace") focus(active.cells[offset - 1]);
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const along = event.key === "ArrowRight" || event.key === "ArrowLeft";
      const direction = along ? "Across" : "Down";
      const clue = grid.clues.find(c => c.direction === direction && c.cells.includes(i));
      if (clue) {
        const step = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1;
        focus(clue.cells[clue.cells.indexOf(i) + step] ?? i, clue);
      }
    } else if (event.key === "Enter") selectCell(i, true);
  }
  return <>
    <div className="cw-progress">
      <strong>{filled} / {grid.cells.length} letters</strong>
      <progress max={grid.cells.length} value={filled} />
      <span role="status">{saved ? "Saved" : busy ? "Saving…" : "Unsaved"}</span>
    </div>
    <div className="cw-play">
      <div className="cw-board">
        <div className="cw-clue"><b>{active.number} {active.direction}</b> {active.definition}</div>
        <div className="cw-scroll">
          <div className="cw-grid" style={{ gridTemplateColumns: "repeat(" + grid.width + ", var(--cell))" }}>
            {grid.cells.map((cell, i) => <div key={i} className="cw-cell" style={{
              gridColumn: cell.x + 1, gridRow: cell.y + 1,
              background: i === index ? "var(--rx-yellow)" : active.cells.includes(i) ? "#dce3ff" : "white",
            }}>
              <small>{cell.number}</small>
              <input aria-label={"Cell " + (i + 1)} ref={element => { inputs.current[i] = element; }}
                autoComplete="off" spellCheck={false} value={letters[i].trim()}
                onFocus={() => { if (i !== index && !active.cells.includes(i)) selectCell(i, false); }}
                onClick={event => selectCell(i, event.detail > 1)}
                onChange={e => enter(i, e.target.value)} onKeyDown={e => navigate(e, i)} />
            </div>)}
          </div>
        </div>
      </div>
      <div className="cw-clues">
        {["Across", "Down"].map(direction => <section key={direction}>
          <h2>{direction}</h2>
          {grid.clues.filter(clue => clue.direction === direction).map(clue =>
            <button key={clue.number} aria-pressed={clue.number === active.number && direction === active.direction}
              onClick={() => focus(clue.cells.find(i => letters[i] === " ") ?? clue.cells[0], clue)}>
              <b>{clue.number}</b> {clue.definition}
            </button>)}
        </section>)}
      </div>
    </div>
    <div className="cw-actions">
      {!saved && !busy && <button onClick={() => send({ action: "save", letters })}>Save again</button>}
      {confirm ? <>
        <strong>Submit {filled} letters? Your puzzle will lock.</strong>
        <button onClick={() => setConfirm(false)}>Keep playing</button>
        <button className="cw-primary" disabled={busy} onClick={() => send({ action: "finish", letters })}>Submit answers</button>
      </> : <button className="cw-primary" onClick={() => setConfirm(true)}>Finish puzzle</button>}
    </div>
  </>;
}

function Results({ room }) {
  const winner = room.results[0];
  const tied = room.results.filter(p => p.correct === winner.correct && p.elapsed === winner.elapsed);
  return <section className="cw-results">
    <h2>Scoreboard</h2>
    <h3>{tied.length > 1 ? "Tie" : "Winner"} · {tied.map(p => p.name).join(" & ")}</h3>
    <table><thead><tr><th>Player</th><th>Correct</th><th>Time</th></tr></thead>
      <tbody>{room.results.map((player, i) => <tr key={i}>
        <td>{player.name}{!player.submitted && <small> · Open draft</small>}</td>
        <td>{player.correct} / {room.total}</td>
        <td>{time(player.elapsed)}.{String(player.elapsed % 1000).padStart(3, "0")}</td>
      </tr>)}</tbody>
    </table>
  </section>;
}

export default function Crossword({ request, onBack, ...props }) {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const [pending, setPending] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const queue = useRef(Promise.resolve());
  const code = useRef(new URLSearchParams(window.location.search).get("room"));
  const send = body => {
    if (body.action !== "status") setPending(count => count + 1);
    queue.current = queue.current.then(async () => {
      try {
        const result = await request(API_CONTRACTS.crossword.path, {
          method: "POST", body: { code: code.current, ...body },
        });
        code.current = result.code;
        setRoom(result);
        if (body.action !== "status" || !unsaved) setError("");
        if (body.action === "save") setUnsaved(false);
        const url = new URL(window.location.href);
        url.searchParams.set("room", result.code);
        window.history.replaceState({}, "", url);
      } catch (err) {
        if (body.action === "save") setUnsaved(true);
        setError(err.message);
      } finally {
        if (body.action !== "status") setPending(count => count - 1);
      }
    });
  };
  useEffect(() => {
    if (code.current) send({ action: "status" });
  }, []);
  useEffect(() => {
    if (!room || room.ended || pending) return;
    const timer = setTimeout(() => send({ action: "status" }), 900);
    return () => clearTimeout(timer);
  }, [room, pending]);

  const remaining = room?.duration ? Math.max(0, room.duration * 1000 - room.elapsed) : room?.elapsed;
  return <main className="cw">
    <header><button onClick={onBack}>Back to Arcade</button><h1>Crossword</h1>
      {room && <strong>Room <span data-code>{room.code}</span></strong>}
      {room?.started && !room.ended && <strong className="cw-clock">{time(remaining)}</strong>}
    </header>
    {error && <p role="alert">{error}</p>}
    {!room ? <Setup {...props} send={send} busy={pending > 0} /> : room.ended ? <Results room={room} /> :
      room.host || !room.started || room.finished ? <section className="cw-sheet">
        <h2>{room.host ? (room.started ? "Finish sheet" : "Invite players") : room.finished ? "Puzzle submitted" : "Waiting for the host"}</h2>
        <p>{room.host ? "Share the room code with your class." : "Hosted by " + room.hostName}
        {!room.started && (room.duration ? " · " + time(room.duration * 1000) + " limit" : " · No time limit")}
      </p>
        <h3>{room.players.length} players · {room.players.filter(p => p.finished).length} finished</h3>
        <ul>{room.players.map((p, i) => <li key={i}>{p.name}<b>{p.finished ? "Finished" : room.started ? "Playing" : "Ready"}</b></li>)}</ul>
        {room.host && <div className="cw-actions">
          {!room.started ? <button className="cw-primary" disabled={!room.players.length || pending > 0}
            onClick={() => send({ action: "start" })}>Start game</button> :
            confirm ? <><button onClick={() => setConfirm(false)}>Keep playing</button>
              <button className="cw-primary" onClick={() => send({ action: "end" })}>Show results</button></> :
              <button onClick={() => setConfirm(true)}>End game</button>}
        </div>}
      </section> : <Grid grid={room.grid} draft={room.draft} send={send} saved={!unsaved && !pending} busy={pending > 0} />}
  </main>;
}
