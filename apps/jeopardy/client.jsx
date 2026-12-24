import React, { useEffect, useRef, useState } from "react";
import { choose, pass, ranking, resolve, start } from "./game.js";
import { sample } from "./sample.js";
import "./board.css";

const effects = {
  select: new URL("./sounds/switch1.wav", import.meta.url).href,
  correct: new URL("./sounds/bell1.wav", import.meta.url).href,
  wrong: new URL("./sounds/steel1.wav", import.meta.url).href,
  final: new URL("./sounds/cracker1.wav", import.meta.url).href,
};

function Setup({ bank, setBank, teams, setTeams, onStart }) {
  const change = (index, field, value) => setTeams(teams.map((team, i) =>
    i === index ? { ...team, [field]: value } : team));
  return <form className="jp-setup" onSubmit={event => { event.preventDefault(); onStart(); }}>
    <section className="jp-panel">
      <h2>Build the board</h2>
      <p>Paste one question per line as <b>Category | Question | Answer</b>. Use five categories with five questions each, in order from 100 to 500 points.</p>
      <label>Question bank
        <textarea className="jp-bank" aria-label="Question bank" required value={bank} onChange={event => setBank(event.target.value)}
          placeholder={"Category | Question | Answer\nSpace | Which planet is red? | Mars"} />
      </label>
      <div className="jp-actions">
        <button type="button" onClick={() => setBank(sample)}>Use sample bank</button>
        <button type="button" onClick={() => setBank("")}>Clear bank</button>
      </div>
    </section>
    <section className="jp-panel">
      <h2>Teams</h2>
      <p>Separate names with commas or new lines. Each question draws one speaker at random.</p>
      {teams.map((team, i) => <fieldset key={i}>
        <label>Team name<input required value={team.name} onChange={event => change(i, "name", event.target.value)} /></label>
        <label>Participants<textarea required value={team.names} onChange={event => change(i, "names", event.target.value)}
          placeholder="Maya, Arjun, Sara" /></label>
        {teams.length > 1 && <button type="button" onClick={() => setTeams(teams.filter((_, j) => j !== i))}>Remove team</button>}
      </fieldset>)}
      <div className="jp-actions">
        <button type="button" onClick={() => setTeams([...teams, { name: "Team " + (teams.length + 1), names: "" }])}>Add team</button>
        <button className="jp-go">Start game</button>
      </div>
    </section>
  </form>;
}

function Board({ game, onChoose }) {
  return <>
    <div className="jp-board">
      {game.categories.map(category => <div className="jp-category" key={category.title}>{category.title}</div>)}
      {Array.from({ length: 25 }, (_, index) => {
        const column = index % 5;
        const row = Math.floor(index / 5);
        const points = (row + 1) * 100;
        const used = game.used.includes(column + "-" + row);
        return <button key={index} className="jp-tile" disabled={used}
          aria-label={game.categories[column].title + " " + points + (used ? " played" : " points")}
          onClick={() => onChoose(column, row)}>{used ? "✓" : points}</button>;
      })}
    </div>
    <div className="jp-teams">
      {game.teams.map((team, i) => <div className="jp-team" key={team.name} aria-current={game.turn === i}>
        <div><b>{team.name}</b>{game.turn === i && <small>Choose a tile</small>}</div>
        <strong>{team.score}</strong>
      </div>)}
    </div>
  </>;
}

function Clue({ game, card, onPass, onResolve, close }) {
  const [revealed, setRevealed] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={dialog} className="jp-dialog" onCancel={event => { if (revealed) event.preventDefault(); else close(); }} aria-labelledby="jp-question">
    <div className="jp-flip">
      <div className="jp-front" aria-hidden="true">{card.points}</div>
      <div className="jp-back">
        <h2>{game.categories[card.category].title} · {card.points} points</h2>
        <p aria-live="polite" className="jp-speaker">{game.teams[card.team].name} · <strong>{card.speaker}</strong></p>
        <div className="jp-question" id="jp-question">{card.question}</div>
        {revealed && <div className="jp-answer" role="status"><small>Answer</small>{card.answer}</div>}
        <div className="jp-actions">
          {!revealed ? <>
            <button onClick={close}>Back to board</button>
            {game.teams.length > 1 && card.attempts < game.teams.length &&
              <button onClick={onPass}>Pass to next team</button>}
            <button className="jp-go" onClick={() => setRevealed(true)}>Reveal answer</button>
          </> : <>
            <button onClick={() => onResolve("skip")}>No points</button>
            <button onClick={() => onResolve("wrong")}>Incorrect −{card.points}</button>
            <button className="jp-go" onClick={() => onResolve("correct")}>Correct</button>
          </>}
        </div>
      </div>
    </div>
  </dialog>;
}

function Results({ game, restart }) {
  const teams = ranking(game);
  const winners = teams.filter(team => team.place === 1);
  return <section className="jp-results">
    <h2>Scoreboard</h2>
    <p>{winners.length > 1 ? "Tied for first" : "Winner"} · {winners.map(team => team.name).join(" & ")}</p>
    <ol className="jp-ranking">{teams.map(team =>
      <li key={team.name} data-winner={team.place === 1}>
        <b>{team.place}</b> {team.name}<strong>{team.score}</strong>
      </li>)}</ol>
    <button onClick={restart}>Set up another game</button>
  </section>;
}

function Confetti({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1600);
    return () => clearTimeout(timer);
  }, [onDone]);
  return <div aria-hidden="true" className="jp-confetti">
    {Array.from({ length: 60 }, (_, index) => <i key={index} style={{
      left: (index * 37 % 100) + "%", animationDelay: (index % 10) * 30 + "ms",
      background: ["#ffc933", "#2b3fe0", "#ff6389", "#55daa2"][index % 4],
    }} />)}
  </div>;
}

export default function Jeopardy({ onBack }) {
  const [bank, setBank] = useState("");
  const [teams, setTeams] = useState([{ name: "Team 1", names: "" }, { name: "Team 2", names: "" }]);
  const [game, setGame] = useState(null);
  const [card, setCard] = useState(null);
  const [ended, setEnded] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sound, setSound] = useState(true);
  const [error, setError] = useState("");
  const [burst, setBurst] = useState(0);
  const audio = useRef(null);
  useEffect(() => () => audio.current?.pause(), []);

  function play(effect) {
    audio.current?.pause();
    if (!sound) return;
    audio.current = new Audio(effects[effect]);
    audio.current.volume = .55;
    audio.current.play().catch(() => setSound(false));
  }
  function celebrate() {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setBurst(Date.now());
  }
  function finish() {
    setEnded(true);
    setConfirm(false);
    play("final");
    celebrate();
  }
  function score(outcome) {
    const next = resolve(game, card, outcome);
    setGame(next);
    setCard(null);
    if (next.used.length === 25) finish();
    else if (outcome !== "skip") {
      play(outcome);
      celebrate();
    }
  }
  return <div className="jp">
    <header>
      <button onClick={onBack}>Back to Arcade</button>
      <h1>Jeopardy</h1>
      <button aria-pressed={sound} onClick={() => { audio.current?.pause(); setSound(!sound); }}>Sound {sound ? "on" : "off"}</button>
      {game && !ended && <>
        <b>{25 - game.used.length} left</b>
        {confirm ? <>
          <button onClick={() => setConfirm(false)}>Continue</button>
          <button className="jp-go" onClick={finish}>Show results</button>
        </> : <button onClick={() => setConfirm(true)}>End game</button>}
      </>}
    </header>
    {error && <p role="alert">{error}</p>}
    {!game ? <Setup bank={bank} setBank={setBank} teams={teams} setTeams={setTeams} onStart={() => {
      try {
        setGame(start(bank, teams));
        setError("");
        play("select");
      } catch (err) { setError(err.message); }
    }} /> : ended ? <Results game={game} restart={() => { setGame(null); setEnded(false); setBurst(0); }} /> :
      <Board game={game} onChoose={(column, row) => {
        setConfirm(false);
        setCard(choose(game, column, row));
        play("select");
      }} />}
    {card && <Clue game={game} card={card} onPass={() => { setCard(pass(game, card)); play("select"); }}
      close={() => setCard(null)} onResolve={score} />}
    {burst > 0 && <Confetti key={burst} onDone={() => setBurst(0)} />}
  </div>;
}
