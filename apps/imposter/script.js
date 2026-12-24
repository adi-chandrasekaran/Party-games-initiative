// =========================
// ORIGINAL VARIABLES
// =========================

const roster = [];
let players = [];
let assignments = [];
let currentIndex = 0;
let word = "";
let imposters = 1;

let votingTurnIndex = 0;
let voteCounts = {};
let starterIndex = 0;

let sharedDecks = [];
let selectedSharedDeckId = "";
const sharedDeckStorageKey = "imposter:selectedSharedDeckId";

if (
  window.__FORGE_LOCAL_PREVIEW__ === true &&
  new URLSearchParams(window.location.search).get("dev-auth") === "1"
) {
  document.documentElement.dataset.forgePreview = "figma";
  document.querySelectorAll("a[href^='/?workspace=']").forEach((link) => {
    const target = new URL(link.href, window.location.origin);
    target.searchParams.set("dev-auth", "1");
    link.href = `${target.pathname}${target.search}`;
  });
}


// =========================
// 🔥 WORD BANK (UNCHANGED)
// =========================
const wordBank = {
  English: {

    Movies: [
      "Titanic","Avatar","Inception","Gladiator","Frozen","Joker","Matrix","Batman","Spiderman","Superman",
      "Iron Man","Avengers","Interstellar","Lion King","Harry Potter","Jurassic Park","Shrek","Toy Story","Up","Cars",
      "Finding Nemo","Aladdin","Coco","Moana","Deadpool","Thor","Hulk","Black Panther","Doctor Strange","Dune",
      "Top Gun","Rocky","Rambo","Godfather","Scarface","Jaws","E.T.","Terminator","Transformers","Fast and Furious",
      "Mission Impossible","Pirates Caribbean","Frozen 2","Inside Out","Minions","Despicable Me","Kung Fu Panda","Madagascar","Ice Age","Megamind"
    ],

    Food: [
      "Pizza","Burger","Pasta","Sushi","Taco","Biryani","Sandwich","Fries","Noodles","Salad",
      "Steak","Chicken","Rice","Bread","Cheese","Chocolate","Ice Cream","Cake","Donut","Pancake",
      "Waffle","Soup","Dumpling","Curry","Hotdog","Kebab","Nachos","Popcorn","Apple","Banana",
      "Orange","Mango","Strawberry","Grapes","Watermelon","Coffee","Tea","Milk","Juice","Smoothie",
      "Egg","Fish","Shrimp","Lobster","Butter","Jam","Honey","Peanut Butter","Cereal","Oatmeal"
    ],

    Brands: [
      "Apple","Google","Microsoft","Amazon","Tesla","Nike","Adidas","Coca Cola","Pepsi","McDonalds",
      "Starbucks","Netflix","Disney","Samsung","Sony","Intel","BMW","Mercedes","Toyota","Honda",
      "Uber","Airbnb","Spotify","Snapchat","Instagram","Facebook","Twitter","YouTube","PayPal","Visa",
      "Mastercard","Zara","H&M","Gucci","Louis Vuitton","Rolex","Puma","Dell","HP","Lenovo",
      "LG","Panasonic","Philips","Nvidia","AMD","Red Bull","KFC","Burger King","Subway","Dominos"
    ],

    FamousPeople: [
      "Einstein","Newton","Elon Musk","Bill Gates","Steve Jobs","Taylor Swift","Drake","Rihanna","Beyonce","Kanye West",
      "Messi","Ronaldo","Neymar","LeBron James","Michael Jordan","Serena Williams","Roger Federer","Usain Bolt","Virat Kohli","MS Dhoni",
      "Barack Obama","Donald Trump","Joe Biden","Narendra Modi","Mahatma Gandhi","Nelson Mandela","Martin Luther King","Winston Churchill","Cleopatra","Napoleon",
      "Leonardo da Vinci","Picasso","Shakespeare","J.K. Rowling","Stephen King","Albert Camus","Mark Twain","Charles Darwin","Galileo","Hawking",
      "Ariana Grande","Ed Sheeran","Bruno Mars","Justin Bieber","Selena Gomez","Zendaya","Tom Cruise","Leonardo DiCaprio","Will Smith","Dwayne Johnson"
    ],

    Countries: [
      "USA","India","China","Japan","Germany","France","UK","Canada","Australia","Brazil",
      "Russia","Italy","Spain","Mexico","South Korea","Indonesia","Turkey","Saudi Arabia","Argentina","South Africa",
      "Egypt","Nigeria","Kenya","Thailand","Vietnam","Malaysia","Singapore","Philippines","Pakistan","Bangladesh",
      "Netherlands","Belgium","Switzerland","Sweden","Norway","Denmark","Finland","Poland","Ukraine","Greece",
      "Portugal","Ireland","New Zealand","Chile","Colombia","Peru","Iran","Iraq","Israel","UAE"
    ],

    Books: [
      "Harry Potter","Lord of the Rings","Hobbit","1984","Animal Farm","To Kill a Mockingbird","Great Gatsby","Moby Dick","War and Peace","Crime and Punishment",
      "Pride and Prejudice","Jane Eyre","Wuthering Heights","Dracula","Frankenstein","Sherlock Holmes","Da Vinci Code","Angels and Demons","Twilight","Hunger Games",
      "Divergent","Maze Runner","Percy Jackson","Game of Thrones","The Alchemist","The Little Prince","The Kite Runner","Life of Pi","The Book Thief","The Road",
      "The Shining","It","Carrie","The Stand","Green Mile","Eragon","Narnia","Charlotte's Web","Matilda","Charlie and the Chocolate Factory",
      "Diary of a Wimpy Kid","Goosebumps","Anne Frank","The Giver","Bridge to Terabithia","Holes","Hatchet","Wonder","The Outsiders","Catch-22"
    ],

    TVShows: [
      "Friends","Breaking Bad","Game of Thrones","Stranger Things","The Office","Brooklyn Nine Nine","Sherlock","Money Heist","Dark","Narcos",
      "Suits","House of Cards","The Crown","The Witcher","Black Mirror","Peaky Blinders","Lost","Prison Break","Dexter","The Boys",
      "The Mandalorian","Loki","WandaVision","Euphoria","Gossip Girl","Riverdale","How I Met Your Mother","Big Bang Theory","Modern Family","Rick and Morty",
      "South Park","Family Guy","Simpsons","The Walking Dead","Vikings","The Flash","Arrow","Supernatural","Smallville","Lucifer",
      "Grey's Anatomy","House","Scrubs","CSI","NCIS","The Good Doctor","Shameless","Westworld","True Detective","Ozark"
    ]
  },

  Spanish: {
    "Los colores": [
      "rojo","roja","anaranjado","anaranjada","amarillo","amarilla","verde","azul","morado","morada",
      "rosado","rosada","blanco","blanca","negro","negra","gris","marrón"
    ],

    "Los meses del año": [
      "enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre",
      "noviembre","diciembre"
    ],

    "Los días de la semana": [
      "lunes","martes","miércoles","jueves","viernes","sábado","domingo"
    ],

    "Las estaciones": [
      "primavera","verano","otoño","invierno"
    ],

    "El tiempo": [
      "sol","lluvia","nieve","viento","nube","niebla","tormenta","granizo","trueno","relámpago",
      "calor","frío","soleado","soleada","lluvioso","lluviosa","nublado","nublada","nevado","nevada",
      "ventoso","ventosa","húmedo","húmeda","fresco","fresca","caluroso","calurosa"
    ],

    "Las materias escolares": [
      "español","inglés","francés","matemáticas","ciencias","biología","química","física",
      "historia","geografía","educación física","arte","música","informática","literatura","filosofía"
    ],

    "Las partes de la escuela": [
      "aula","biblioteca","gimnasio","cafetería","baño","pasillo","oficina","laboratorio",
      "patio","auditorio","cancha de fútbol","sala de profesores","recepción","estacionamiento","entrada"
    ],

    "Las actividades en la escuela": [
      "estudiar","leer","escribir","escuchar","hablar","preguntar","contestar","aprender",
      "enseñar","hacer la tarea","tomar apuntes","sacar buenas notas","participar",
      "trabajar en grupo","presentar","dibujar","calcular","investigar",
      "usar la computadora","almorzar","llegar"
    ],

    "Las frutas": [
      "manzana","plátano","naranja","fresa","uva","mango","piña","melón","sandía","durazno",
      "pera","limón","lima","papaya","coco","cereza","kiwi","aguacate","guayaba","mandarina"
    ],

    "Las verduras": [
      "zanahoria","brócoli","lechuga","tomate","cebolla","ajo","papa","maíz","pepino","pimiento",
      "espinaca","apio","guisantes","frijoles","calabaza","champiñón","berenjena","chile","rábano","coliflor"
    ],

    "Las proteínas": [
      "pollo","carne de res","cerdo","pescado","camarón","atún","salmón","huevo","jamón","pavo",
      "queso","frijoles","lentejas","garbanzos","tofu","nueces","cacahuates","crema de maní","yogur","leche"
    ],

    "Las bebidas": [
      "agua","agua mineral","jugo","leche","té","café","chocolate caliente","refresco",
      "limonada","batido","té helado"
    ],

    "Los medios de transporte": [
      "coche","autobús","metro","tren","avión","bicicleta","motocicleta","taxi","barco","caminar"
    ],

    "Los lugares de vacaciones": [
      "ciudad","playa","montañas","museo","monumento","parque nacional","campo","lago","río","isla",
      "castillo","ruinas","templo","catedral","mercado","zoológico","parque de atracciones",
      "hotel","aeropuerto","centro histórico"
    ],

    "Las actividades de vacaciones": [
      "viajar","visitar","explorar","caminar","nadar","bucear","esquiar","escalar","acampar","descansar",
      "tomar fotos","conocer","comprar recuerdos","probar la comida","bailar","cantar",
      "montar en bicicleta","pasear","ver un espectáculo","hacer surf","hacer senderismo"
    ],

  },

  French: {
    Movies: [
      "Titanic","Avatar","Inception","Gladiator","La Reine des Neiges","Joker","Matrix","Batman","Spiderman","Superman",
      "Iron Man","Avengers","Interstellar","Le Roi Lion","Harry Potter","Jurassic Park","Shrek","Toy Story","Là-haut","Cars",
      "Le Monde de Nemo","Aladdin","Coco","Moana","Deadpool","Thor","Hulk","Black Panther","Doctor Strange","Dune",
      "Top Gun","Rocky","Rambo","Le Parrain","Scarface","Les Dents de la Mer","E.T.","Terminator","Transformers","Fast and Furious",
      "Mission Impossible","Pirates des Caraïbes","Frozen 2","Vice Versa","Minions","Moi Moche et Méchant","Kung Fu Panda","Madagascar","L’Âge de Glace","Megamind"
      ],

      Food: [
      "pizza","burger","pâtes","sushi","taco","biryani","sandwich","frites","nouilles","salade",
      "steak","poulet","riz","pain","fromage","chocolat","glace","gâteau","donut","crêpe",
      "gaufre","soupe","ravioli","curry","hotdog","kebab","nachos","popcorn","pomme","banane",
      "orange","mangue","fraise","raisin","pastèque","café","thé","lait","jus","smoothie",
      "œuf","poisson","crevette","homard","beurre","confiture","miel","beurre de cacahuète","céréales","avoine"
      ],

      Brands: [
        "Apple","Google","Microsoft","Amazon","Tesla","Nike","Adidas","Coca Cola","Pepsi","McDonalds",
        "Starbucks","Netflix","Disney","Samsung","Sony","Intel","BMW","Mercedes","Toyota","Honda",
        "Uber","Airbnb","Spotify","Snapchat","Instagram","Facebook","Twitter","YouTube","PayPal","Visa",
        "Mastercard","Zara","H&M","Gucci","Louis Vuitton","Rolex","Puma","Dell","HP","Lenovo",
        "LG","Panasonic","Philips","Nvidia","AMD","Red Bull","KFC","Burger King","Subway","Dominos"
      ],

      FamousPeople: [
        "Einstein","Newton","Elon Musk","Bill Gates","Steve Jobs","Taylor Swift","Drake","Rihanna","Beyonce","Kanye West",
        "Messi","Ronaldo","Neymar","LeBron James","Michael Jordan","Serena Williams","Roger Federer","Usain Bolt","Virat Kohli","MS Dhoni",
        "Barack Obama","Donald Trump","Joe Biden","Narendra Modi","Mahatma Gandhi","Nelson Mandela","Martin Luther King","Winston Churchill","Cleopatra","Napoleon",
        "Leonardo da Vinci","Picasso","Shakespeare","J.K. Rowling","Stephen King","Albert Camus","Mark Twain","Charles Darwin","Galileo","Hawking",
        "Ariana Grande","Ed Sheeran","Bruno Mars","Justin Bieber","Selena Gomez","Zendaya","Tom Cruise","Leonardo DiCaprio","Will Smith","Dwayne Johnson"
      ],

      Countries: [
        "États-Unis","Inde","Chine","Japon","Allemagne","France","Royaume-Uni","Canada","Australie","Brésil",
        "Russie","Italie","Espagne","Mexique","Corée du Sud","Indonésie","Turquie","Arabie Saoudite","Argentine","Afrique du Sud",
        "Égypte","Nigeria","Kenya","Thaïlande","Vietnam","Malaisie","Singapour","Philippines","Pakistan","Bangladesh",
        "Pays-Bas","Belgique","Suisse","Suède","Norvège","Danemark","Finlande","Pologne","Ukraine","Grèce",
        "Portugal","Irlande","Nouvelle-Zélande","Chili","Colombie","Pérou","Iran","Irak","Israël","Émirats Arabes Unis"
      ],

      Books: [
        "Harry Potter","Le Seigneur des Anneaux","Le Hobbit","1984","La Ferme des Animaux","Ne tirez pas sur l’oiseau moqueur","Gatsby le Magnifique","Moby Dick","Guerre et Paix","Crime et Châtiment",
        "Orgueil et Préjugés","Jane Eyre","Les Hauts de Hurlevent","Dracula","Frankenstein","Sherlock Holmes","Le Code Da Vinci","Anges et Démons","Twilight","Hunger Games",
        "Divergente","Le Labyrinthe","Percy Jackson","Game of Thrones","L’Alchimiste","Le Petit Prince","Les Cerfs-volants de Kaboul","L’Histoire de Pi","La Voleuse de livres","La Route",
        "Shining","Ça","Carrie","La Tour Sombre","La Ligne Verte","Eragon","Narnia","Charlotte aux fraises","Matilda","Charlie et la Chocolaterie",
        "Journal d’un dégonflé","Chair de Poule","Journal d’Anne Frank","Le Passeur","Un pont vers Terabithia","Holes","Hatchet","Wonder","Les Outsiders","Catch-22"
      ],

      TVShows: [
        "Friends","Breaking Bad","Game of Thrones","Stranger Things","The Office","Brooklyn 99","Sherlock","La Casa de Papel","Dark","Narcos",
        "Suits","House of Cards","The Crown","The Witcher","Black Mirror","Peaky Blinders","Lost","Prison Break","Dexter","The Boys",
        "The Mandalorian","Loki","WandaVision","Euphoria","Gossip Girl","Riverdale","How I Met Your Mother","The Big Bang Theory","Modern Family","Rick et Morty",
        "South Park","Family Guy","Les Simpson","The Walking Dead","Vikings","The Flash","Arrow","Supernatural","Smallville","Lucifer",
        "Grey’s Anatomy","Dr House","Scrubs","CSI","NCIS","The Good Doctor","Shameless","Westworld","True Detective","Ozark"
      ],
  }
};

async function loadSpanishVocabulary() {
  const response = await fetch("./spanish-hard-vocab.txt");
  if (!response.ok) return [];
  const headings = new Set([
    "El medio ambiente", "Las fiestas y celebraciones en los países hispanohablantes",
    "La inmigración", "Los deportes", "El arte", "La música", "El cine y las películas",
    "Los libros y la literatura", "La tecnología", "La salud", "La educación",
    "Sustantivos", "Verbos", "Adjetivos",
  ]);
  const lines = (await response.text()).split(/\r?\n/).map(line => line.trim());
  return [...new Set(lines.filter(line => line && !headings.has(line)))];
}

function updateCategories() {
  const language = document.getElementById("language").value;
  const topicSelect = document.getElementById("topicSelect");
  topicSelect.replaceChildren();
  if (language === "Spanish" && !wordBank.Spanish["Vocabulario avanzado"]) {
    loadSpanishVocabulary().then(words => {
      if (!words.length || wordBank.Spanish["Vocabulario avanzado"]) return;
      wordBank.Spanish["Vocabulario avanzado"] = words;
      if (document.getElementById("language").value === "Spanish") {
        topicSelect.add(new Option("Vocabulario avanzado", "Vocabulario avanzado"));
      }
    }).catch(() => {});
  }
  for (const topic of Object.keys(wordBank[language])) {
    topicSelect.add(new Option(topic.replace(/([a-z])([A-Z])/g, "$1 $2"), topic));
  }
}

function topicWords(language, topic, difficulty) {
  const words = wordBank[language]?.[topic] || [];
  if (difficulty === "any") return words;
  const threshold = difficulty === "hard" ? 8 : difficulty === "medium" ? 6 : 4;
  const filtered = words.filter(word => difficulty === "hard" ? word.length >= threshold : word.length <= threshold);
  return filtered.length ? filtered : words;
}

function parseDeckWords(text) {
  if (!text) return [];

  return Array.from(
    new Set(
      text
        .split(/\r?\n|[•·\-–—•]|[,;|]/g)
        .map((entry) => entry.trim())
        .map((entry) => entry.replace(/^\s*(?:\d+[\).\-\:]?|[a-zA-Z][\).\-\:])\s*/g, ""))
        .map((entry) => entry.replace(/\s+/g, " ").trim())
        .filter((entry) => {
          if (!entry) return false;
          if (entry.length < 2) return false;
          return /[a-zA-ZÀ-ÿ]/.test(entry);
        })
    )
  );
}

function getSelectedSharedDeck() {
  return sharedDecks.find((entry) => entry.id === selectedSharedDeckId) || null;
}

function pickRandomFromList(items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  return items[Math.floor(Math.random() * items.length)] || "";
}

function updateWordMode() {
  const mode = document.getElementById("modeSelect").value;
  document.getElementById("wordWrap").hidden = mode !== "manual";
  document.getElementById("topicWrap").hidden = mode !== "topic";
  document.getElementById("deckWrap").hidden = mode !== "deck";
  document.getElementById("setupError").textContent = "";
  if (mode === "deck") loadSharedDecks();
}

// =========================
// SCREEN SWITCH
// =========================

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}


// =========================
// RANDOM WORD SYSTEM
// =========================

async function loadSharedDecks() {
  const picker = document.getElementById("sharedDeckSelect");
  const status = document.getElementById("sharedDeckStatus");
  picker.disabled = true;
  picker.replaceChildren(new Option("Loading decks…", ""));
  sharedDecks = [];
  status.textContent = "Loading decks…";
  try {
    const response = await fetch("/api/decks", { credentials: "include" });
    if (!response.ok) throw new Error("Deck library unavailable");
    const payload = await response.json();
    sharedDecks = Array.isArray(payload.decks) ? payload.decks : [];
    picker.replaceChildren(new Option("Choose a shared deck", ""));
    for (const deck of sharedDecks) {
      picker.add(new Option(deck.title || deck.fileName || "Shared deck", deck.id));
    }
    const saved = selectedSharedDeckId || window.localStorage.getItem(sharedDeckStorageKey);
    picker.value = sharedDecks.some(deck => deck.id === saved) ? saved : "";
    selectSharedDeck(picker.value);
    picker.disabled = !sharedDecks.length;
  } catch {
    sharedDecks = [];
    picker.replaceChildren(new Option("Decks unavailable", ""));
    status.textContent = "Could not load decks. Select Upload deck again to retry.";
  }
}

function deckWords(deck) {
  if (!deck) return [];
  if (!Array.isArray(deck.items)) return parseDeckWords(deck.text);
  return [...new Set(deck.items.map(item => item.term?.trim()).filter(Boolean))];
}

function selectSharedDeck(deckId) {
  selectedSharedDeckId = deckId;
  if (deckId) window.localStorage.setItem(sharedDeckStorageKey, deckId);
  else window.localStorage.removeItem(sharedDeckStorageKey);
  const terms = deckWords(getSelectedSharedDeck());
  document.getElementById("sharedDeckStatus").textContent = !deckId
    ? "Choose a deck from Arcade → Decks."
    : terms.length ? terms.length + " terms ready" : "This deck has no usable terms.";
  document.getElementById("setupError").textContent = "";
}

function goToPlayers() {
  const mode = document.getElementById("modeSelect").value;
  const error = document.getElementById("setupError");
  if (mode === "manual") {
    word = document.getElementById("word").value.trim();
  } else if (mode === "topic") {
    word = pickRandomFromList(topicWords(
      document.getElementById("language").value,
      document.getElementById("topicSelect").value,
      document.getElementById("difficultySelect").value,
    ));
  } else {
    word = pickRandomFromList(deckWords(getSelectedSharedDeck()));
  }
  if (!word) {
    error.textContent = mode === "deck" ? "Choose a deck with usable terms." : "Enter a secret word.";
    return;
  }

  imposters = Number(document.getElementById("imposters").value);
  if (!Number.isInteger(imposters) || imposters < 1) {
    error.textContent = "Choose at least one imposter.";
    return;
  }
  error.textContent = "";
  document.getElementById("playerError").textContent = "";
  show("playersScreen");
  window.scrollTo(0, 0);
}

// =========================
// PLAYER SETUP (UPDATED)
// =========================

function addPlayer() {
  const input = document.getElementById("playerName");
  const name = input.value.trim();

  if (!name) return;

  roster.push(name);

  input.value = "";

  renderPlayers();
}

// 🆕 REMOVE PLAYER
function removePlayer(index) {
  roster.splice(index, 1);
  renderPlayers();
}

function renderPlayers() {
  const list = document.getElementById("playersList");
  list.replaceChildren();
  roster.forEach((name, index) => {
    const tag = document.createElement("div");
    tag.className = "playerTag";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "removePlayerBtn";
    remove.setAttribute("aria-label", "Remove " + name);
    remove.textContent = "X";
    remove.onclick = () => removePlayer(index);
    tag.append(name, remove);
    list.append(tag);
  });
  document.getElementById("playerError").textContent = "";
}

// =========================
// GAME START (UPDATED)
// =========================

function startGame() {
  const error = document.getElementById("playerError");
  if (roster.length < 3) {
    error.textContent = "Need at least 3 players.";
    return;
  }

  if (imposters >= roster.length) {
    error.textContent = "Choose fewer imposters than players.";
    return;
  }
  error.textContent = "";

  // Voting can eliminate players from this game without changing the setup roster.
  players = [...roster];
  assignments = players.map(() => word);

  const shuffled = players.map((_, i) => i).sort(() => 0.5 - Math.random());

  for (let i = 0; i < imposters; i++) {
    assignments[shuffled[i]] = "IMPOSTER";
  }

  currentIndex = 0;

  show("passScreen");
  updatePlayer();
}


// =========================
// PASS PHONE
// =========================

function updatePlayer() {
  document.getElementById("currentPlayer").innerText = players[currentIndex];

  document.getElementById("wordDisplay").innerText = "";
}

function revealWord() {
  document.getElementById("wordDisplay").innerText =
    assignments[currentIndex];
}

function hideWord() {
  document.getElementById("wordDisplay").innerText = "";
}

function nextPlayer() {
  currentIndex++;

  if (currentIndex >= players.length) {
    pickStarter();
    return;
  }

  updatePlayer();
}


// =========================
// DISCUSSION
// =========================

function pickStarter() {
  starterIndex = Math.floor(Math.random() * players.length);

  document.getElementById("starter").innerText =
    players[starterIndex] + " starts!";

  show("startScreen");
}


// =========================
// VOTING SYSTEM (UNCHANGED)
// =========================

function goToVoting() {
  voteCounts = Object.fromEntries(players.map(name => [name, 0]));
  votingTurnIndex = 0;

  renderVoting();
  show("voteScreen");
}

function renderVoting() {
  const currentVoter = players[votingTurnIndex];

  document.getElementById("votingPlayer").innerText =
    currentVoter + " vote";

  const grid = document.getElementById("voteGrid");
  grid.replaceChildren();
  for (const name of players) {
    const box = document.createElement("div");
    box.className = "voteBox";
    box.onclick = () => castVote(name);
    const dots = document.createElement("div");
    dots.textContent = "⚪".repeat(voteCounts[name]);
    box.append(name, dots);
    grid.append(box);
  }
}

function castVote(target) {
  voteCounts[target]++;

  votingTurnIndex++;

  if (votingTurnIndex >= players.length) {
    finishVoting();
    return;
  }

  renderVoting();
}


// =========================
// RESULTS (UNCHANGED LOGIC)
// =========================

function finishVoting() {
  let max = Math.max(...Object.values(voteCounts));
  let top = Object.keys(voteCounts).filter(p => voteCounts[p] === max);

  // TIE
  if (top.length > 1) {
    document.getElementById("resultText").innerHTML = `
      <div class="resultBox">
        <h1>TIE</h1>
        <p>No one was eliminated</p>
      </div>
    `;

    document.getElementById("continueBtn").style.display = "block";
    show("resultScreen");
    return;
  }

  const eliminated = top[0];
  const index = players.indexOf(eliminated);
  const isImposter = assignments[index] === "IMPOSTER";

  players.splice(index, 1);
  assignments.splice(index, 1);

  let impostersLeft = assignments.filter(a => a === "IMPOSTER").length;
  let normalPlayersLeft = assignments.length - impostersLeft;

  const safeName = document.createElement("span");
  safeName.textContent = eliminated;
  if (isImposter) {

    if (impostersLeft === 0) {
      document.getElementById("resultText").innerHTML = `
        <div class="resultBox">
          <h1>${safeName.innerHTML} was the IMPOSTER</h1>
          <h2>ALL IMPOSTERS ELIMINATED</h2>
          <p>YOU WIN</p>
        </div>
      `;

      document.getElementById("continueBtn").style.display = "none";
      show("resultScreen");
      return;
    }

    document.getElementById("resultText").innerHTML = `
      <div class="resultBox">
        <h1>${safeName.innerHTML} was an IMPOSTER</h1>
        <h2>BUT WAIT</h2>
        <p>There is still an imposter among you</p>
      </div>
    `;

    document.getElementById("continueBtn").style.display = "block";
    show("resultScreen");
    return;
  }

  if (impostersLeft >= normalPlayersLeft) {

    const imposterNames = players.filter((p, i) => assignments[i] === "IMPOSTER");
    safeName.textContent = imposterNames.join(", ");

    document.getElementById("resultText").innerHTML = `
      <div class="resultBox">
        <h2>There are more imposters than players</h2>
        <h1>IMPOSTERS WIN</h1>
        <p>Imposters were: ${safeName.innerHTML}</p>
      </div>
    `;

    document.getElementById("continueBtn").style.display = "none";
    show("resultScreen");
    return;
  }

  document.getElementById("resultText").innerHTML = `
    <div class="resultBox">
      <h1>${safeName.innerHTML} was NOT the imposter</h1>
    </div>
  `;

  document.getElementById("continueBtn").style.display = "block";
  show("resultScreen");
}

// =========================
// CONTINUE
// =========================

function continueGame() {
  starterIndex = (starterIndex + 1) % players.length;

  document.getElementById("starter").innerText =
    players[starterIndex] + " starts!";

  show("startScreen");
}

// =========================
// RESTART AND EXIT
// =========================

function restartGame() {
  players = [];
  assignments = [];
  word = "";
  currentIndex = 0;
  starterIndex = 0;
  voteCounts = {};
  votingTurnIndex = 0;
  hideWord();
  for (const id of ["currentPlayer", "starter", "votingPlayer"]) {
    document.getElementById(id).textContent = "";
  }
  document.getElementById("voteGrid").replaceChildren();
  document.getElementById("resultText").replaceChildren();
  document.getElementById("playerName").value = "";
  document.getElementById("setupError").textContent = "";
  document.getElementById("playerError").textContent = "";
  show("setup");
  window.scrollTo(0, 0);
}

function exitGame() {
  roster.length = 0;
  renderPlayers();
  document.getElementById("modeSelect").value = "manual";
  imposters = 1;
  document.getElementById("language").value = "English";
  document.getElementById("difficultySelect").value = "any";
  document.getElementById("word").value = "";
  document.getElementById("imposters").value = "1";
  selectSharedDeck("");
  document.getElementById("sharedDeckSelect").value = "";
  updateCategories();
  updateWordMode();
  restartGame();
}

updateCategories();
updateWordMode();
