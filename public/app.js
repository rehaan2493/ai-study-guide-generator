/**
 * Cyber-Scribe: AI Study Guide & Retro Deck Generator
 * Core Frontend Application Logic - Vanilla JavaScript
 */

// Application State
let appState = {
  topic: "",
  studyGuide: {
    title: "",
    overview: "",
    sections: [],
    keyTerms: []
  },
  flashcards: [],
  currentCardIndex: 0,
  cardMastery: {}, // Track mastered cards (index: boolean)
  currentTheme: "amber"
};

// Selection of sample curricula for fast ingestion
const SAMPLE_CURRICULUM = {
  quantum: `Course Syllabus: COMP-402 Introduction to Quantum Computing & Gates
Unit 1: Foundations of Quantum State Manipulation

1. Qubits, Bras, and Kets
   - Understanding the state vector representation using Dirac notation.
   - Definition of superposition: |ψ⟩ = α|0⟩ + β|1⟩ where |α|² + |β|² = 1.
   - Geometric representation of a qubit via the Bloch Sphere.

2. Quantum Gate Operations
   - Single-qubit Pauli operators: X (NOT), Y, and Z (phaseshift) gates.
   - The Hadamard gate (H): Creating coherent superpositions from basis states.
   - Multi-qubit interactions and the Controlled-NOT (CNOT) gate.

3. Quantum Entanglement
   - Construction of Bell states: |Φ+⟩ = 1/√2 (|00⟩ + |11⟩).
   - Proving quantum non-locality and Bell inequalities.
   - Basic applications: Quantum Teleportation protocols.`,

  compiler: `Syllabus: CS-305 Compiler Design & Semantic Translation
Unit 3: Context-Free Grammars and Parsing Engines

1. Lexical Analysis (Scanning)
   - Converting raw character input streams into discrete symbol tokens using Finite Automata.
   - Regular expressions to represent programming language tokens (Keywords, Identifiers, Operators).

2. Context-Free Grammars (CFG) & Parsing
   - Backus-Naur Form (BNF) representations of arithmetic expressions.
   - Dealing with ambiguity in parsing trees (associativity and precedence rules).
   - Shift-Reduce parsing models (bottom-up parsers) vs LL(k) recursive descent scanners.

3. Intermediate Representation (IR)
   - Three-Address Code (TAC) structures and control flow graph creation.
   - Register allocation models and garbage collection tracing concepts.`
};

// Initial setup on DOM Content Loaded
document.addEventListener("DOMContentLoaded", () => {
  // Initialize lucide icons
  lucide.createIcons();
  
  // Start the dynamic systems clock
  startSystemClock();

  // Load Initial Mock Data
  loadInitialData();

  // Highlight active phosphor selector button
  updateThemeSelectorUI();
});

// Start System Clock
function startSystemClock() {
  const clockEl = document.getElementById("clock-status-display");
  setInterval(() => {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + " PST";
    if (clockEl) {
      clockEl.textContent = timeStr;
    }
  }, 1000);
}

// Log message to Diagnostic Matrix Feed UI
function appendTerminalLog(message, isError = false) {
  const feedContainer = document.getElementById("terminal-feed-lines");
  if (!feedContainer) return;

  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0];
  const logDiv = document.createElement("div");
  
  if (isError) {
    logDiv.className = "text-red-500 font-bold";
    logDiv.innerHTML = `[ERR] ${timeStr} >> <span class="uppercase">${message}</span>`;
  } else {
    logDiv.className = "text-[var(--glow-color)]/85";
    logDiv.innerHTML = `[OK] ${timeStr} >> ${message}`;
  }

  feedContainer.appendChild(logDiv);
  feedContainer.scrollTop = feedContainer.scrollHeight;
}

// Load preloaded mock data from server on startup
async function loadInitialData() {
  appendTerminalLog("ESTABLISHING LINK TO CENTRAL COGNITIVE CACHE...");
  try {
    const response = await fetch('/api/initial-data');
    if (!response.ok) {
      throw new Error(`HTTP Matrix error: ${response.status}`);
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await response.json();
      ingestAppPayload(data);
      appendTerminalLog("CORE SYLLABUS INTEGRAL AND ACTIVE.");
    } else {
      throw new Error("Initial data payload is not valid JSON.");
    }
  } catch (err) {
    console.error("Initial load error:", err);
    appendTerminalLog("OFFLINE DATA FALLBACK ACTIVE.", true);
    // Fallback to minimal hardcoded structures if fetch fails
    const offlineMock = {
      topic: "System Engineering: Retro Computing & Compiler Foundations",
      studyGuide: {
        title: "16-Bit Assembly & Hardware Ingest",
        overview: "Introduction to CPU architecture, registers, and memory manipulation.",
        sections: [
          {
            heading: "Registers & Bus Operations",
            bulletPoints: [
              "CPU registers provide rapid data pathways directly inside the arithmetic logic unit.",
              "16-bit registers (AX, BX, CX, DX) compartmentalize calculations safely.",
              "Memory addressing modes map logical instructions to real electrical buses."
            ]
          }
        ],
        keyTerms: [
          {
            term: "Register",
            definition: "Extremely fast high-speed buffer built directly into the processor structure."
          }
        ]
      },
      flashcards: [
        {
          id: 1,
          question: "What is the primary function of the AX register in 16-bit systems?",
          answer: "The primary accumulator register utilized in central arithmetic calculations, logical comparisons, and quick input/output byte transfers.",
          misconception_check: "Avoid thinking the AX register is exclusively for index targeting; index operations are usually reserved for the BX, SI, or DI registers."
        }
      ]
    };
    ingestAppPayload(offlineMock);
  }
}

// Populate UI components with the current active state
function ingestAppPayload(data) {
  appState.topic = data.topic;
  appState.studyGuide = data.studyGuide;
  appState.flashcards = data.flashcards;
  appState.currentCardIndex = 0;
  appState.cardMastery = {}; // Reset mastery indicators

  renderStudyGuide();
  renderFlashcardDeck();
  renderProgressIndicators();
}

// Render the Study Guide Content
function renderStudyGuide() {
  const badgeEl = document.getElementById("study-topic-badge");
  const titleEl = document.getElementById("guide-main-title");
  const overviewEl = document.getElementById("guide-overview-para");
  const sectionsEl = document.getElementById("guide-sections-area");
  const termsEl = document.getElementById("terms-list-container");

  if (badgeEl) badgeEl.innerText = `TOPIC: ${appState.topic.toUpperCase()}`;
  if (titleEl) titleEl.innerText = appState.studyGuide.title || "Study Guide Manual";
  if (overviewEl) overviewEl.innerText = appState.studyGuide.overview || "";

  // Render Outlines / Sections with custom visual markers
  if (sectionsEl) {
    sectionsEl.innerHTML = "";
    if (appState.studyGuide.sections && appState.studyGuide.sections.length > 0) {
      appState.studyGuide.sections.forEach((section, sIdx) => {
        const sectContainer = document.createElement("div");
        sectContainer.className = "border-l-2 pl-3 py-1 space-y-2 border-[var(--border-color)]";

        const heading = document.createElement("h4");
        heading.className = "text-xs uppercase tracking-wider glow-text font-bold text-[var(--glow-color)]";
        heading.innerText = `${sIdx + 1}. ${section.heading}`;
        sectContainer.appendChild(heading);

        const list = document.createElement("ul");
        list.className = "list-none text-xs space-y-2 text-slate-300 leading-relaxed font-sans";

        section.bulletPoints.forEach((point, pIdx) => {
          const li = document.createElement("li");
          li.className = "flex items-start";
          
          const marker = document.createElement("span");
          marker.className = "mr-2 font-mono text-[var(--glow-color)]/70";
          marker.innerText = `[${(pIdx + 1).toString().padStart(2, '0')}]`;

          const textSpan = document.createElement("span");
          textSpan.innerText = point;

          li.appendChild(marker);
          li.appendChild(textSpan);
          list.appendChild(li);
        });

        sectContainer.appendChild(list);
        sectionsEl.appendChild(sectContainer);
      });
    } else {
      sectionsEl.innerHTML = `<div class="text-xs text-slate-500 font-sans italic">No structured outline sections defined.</div>`;
    }
  }

  // Render Dictionary Definitions List
  if (termsEl) {
    termsEl.innerHTML = "";
    if (appState.studyGuide.keyTerms && appState.studyGuide.keyTerms.length > 0) {
      appState.studyGuide.keyTerms.forEach(term => {
        const termCard = document.createElement("div");
        termCard.className = "bg-black/40 p-3 border rounded border-[var(--border-color)]/25 hover:bg-black/70 transition-all";

        const termTitle = document.createElement("span");
        termTitle.className = "text-xs font-bold text-[var(--glow-color)] block mb-1";
        termTitle.innerText = term.term;

        const termDef = document.createElement("p");
        termDef.className = "text-[11px] text-slate-400 font-sans leading-relaxed";
        termDef.innerText = term.definition;

        termCard.appendChild(termTitle);
        termCard.appendChild(termDef);
        termsEl.appendChild(termCard);
      });
    } else {
      termsEl.innerHTML = `<p class="text-xs text-slate-500 font-sans italic">No specialized core terms found.</p>`;
    }
  }
}

// Render Flashcard deck details
function renderFlashcardDeck() {
  const cardMain = document.getElementById("main-interactive-card");
  const frontText = document.getElementById("front-card-prompt-text");
  const backText = document.getElementById("back-card-answer-text");
  const indicator = document.getElementById("card-index-indicator");
  const masteryLabel = document.getElementById("mastery-indicator-label");

  if (!appState.flashcards || appState.flashcards.length === 0) {
    if (frontText) frontText.innerText = "No intellectual cards compiled yet.";
    if (backText) backText.innerText = "Perform compilation to ingest flashcard matrices.";
    if (indicator) indicator.innerText = "DECK EMPTY";
    return;
  }

  // Ensure card is in non-rotated state initially
  if (cardMain) {
    cardMain.classList.remove("flipped");
  }

  const activeCard = appState.flashcards[appState.currentCardIndex];
  
  if (frontText) frontText.innerText = activeCard.question;
  if (backText) backText.innerText = activeCard.answer;

  // Handle dynamic tags and is_review badges
  const frontTag = document.getElementById("front-card-tag");
  const backTag = document.getElementById("back-card-tag");
  const frontReviewBadge = document.getElementById("front-card-review-badge");
  const backReviewBadge = document.getElementById("back-card-review-badge");

  const topicTag = activeCard.topic_tag || activeCard.topicTag || activeCard.tag || "COGNITIVE";
  const isReview = activeCard.is_review || activeCard.isReview || false;

  if (frontTag) frontTag.innerText = topicTag.toUpperCase();
  if (backTag) backTag.innerText = topicTag.toUpperCase();

  if (isReview) {
    if (frontReviewBadge) frontReviewBadge.classList.remove("hidden");
    if (backReviewBadge) backReviewBadge.classList.remove("hidden");
  } else {
    if (frontReviewBadge) frontReviewBadge.classList.add("hidden");
    if (backReviewBadge) backReviewBadge.classList.add("hidden");
  }

  // Handle misconception check if available
  const miscBox = document.getElementById("misconception-check-box");
  const miscText = document.getElementById("back-card-misconception-text");
  const misconceptionCheck = activeCard.misconception_check || activeCard.misconceptionCheck || activeCard.misconception;
  if (miscBox) {
    if (misconceptionCheck) {
      miscBox.classList.remove("hidden");
      if (miscText) miscText.innerText = misconceptionCheck;
    } else {
      miscBox.classList.add("hidden");
    }
  }
  
  if (indicator) {
    indicator.innerText = `CARD: ${(appState.currentCardIndex + 1).toString().padStart(2, '0')} / ${appState.flashcards.length.toString().padStart(2, '0')}`;
  }

  // Update Mastery Button view state
  const isMastered = !!appState.cardMastery[appState.currentCardIndex];
  if (masteryLabel) {
    masteryLabel.innerText = isMastered ? "MASTERED [OK]" : "MARK MASTERED";
    masteryLabel.className = isMastered ? "text-[var(--glow-color)]/95 uppercase font-bold" : "text-slate-400 uppercase";
  }
}

// Study Status tracking grid dots
function renderProgressIndicators() {
  const dotsContainer = document.getElementById("progress-indicator-dots");
  if (!dotsContainer) return;

  dotsContainer.innerHTML = "";
  if (!appState.flashcards || appState.flashcards.length === 0) return;

  appState.flashcards.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = "led inline-block w-2.5 h-2.5 rounded-full cursor-pointer transition-all border border-slate-900";
    
    const isCurrent = idx === appState.currentCardIndex;
    const isMastered = !!appState.cardMastery[idx];

    if (isCurrent) {
      // Flashing active amber/cyan/green
      dot.className += " led-active ring-1 ring-offset-1 ring-slate-800 scale-125";
    } else if (isMastered) {
      // Solid glow indicating memory locked
      dot.style.backgroundColor = "transparent";
      dot.style.border = `2px solid var(--glow-color)`;
      dot.style.boxShadow = `0 0 4px var(--glow-color)`;
    } else {
      // Muted inactive state
      dot.className += " led-inactive";
    }

    // Interactive dots clicking let user jump to card
    dot.onclick = () => {
      appState.currentCardIndex = idx;
      renderFlashcardDeck();
      renderProgressIndicators();
      appendTerminalLog(`ROTATED DECK UNIT READ TRACK TO UNIT #${idx + 1}.`);
    };

    dotsContainer.appendChild(dot);
  });
}

// Flip Card interactive rotation
function flipCard() {
  const cardMain = document.getElementById("main-interactive-card");
  if (!cardMain || !appState.flashcards || appState.flashcards.length === 0) return;
  
  cardMain.classList.toggle("flipped");
  const isFlipped = cardMain.classList.contains("flipped");
  
  appendTerminalLog(`ROTATED CARTRIDGE INTERACTIVE CHAMBER: CHANNEL ${isFlipped ? 'B' : 'A'}.`);
}

// Cycle deck forward
function goToNextCard() {
  if (!appState.flashcards || appState.flashcards.length === 0) return;
  
  appState.currentCardIndex = (appState.currentCardIndex + 1) % appState.flashcards.length;
  renderFlashcardDeck();
  renderProgressIndicators();
  appendTerminalLog(`NEXT RECORD FETCHED. ADDRESS ID: 0x${appState.currentCardIndex.toString(16).toUpperCase()}`);
}

// Cycle deck backward
function goToPrevCard() {
  if (!appState.flashcards || appState.flashcards.length === 0) return;

  appState.currentCardIndex = (appState.currentCardIndex - 1 + appState.flashcards.length) % appState.flashcards.length;
  renderFlashcardDeck();
  renderProgressIndicators();
  appendTerminalLog(`PREVIOUS RECORD RECOVERED. ADDRESS ID: 0x${appState.currentCardIndex.toString(16).toUpperCase()}`);
}

// Toggle master status
function markCardMastery() {
  if (!appState.flashcards || appState.flashcards.length === 0) return;

  const curIdx = appState.currentCardIndex;
  appState.cardMastery[curIdx] = !appState.cardMastery[curIdx];

  const value = appState.cardMastery[curIdx];
  appendTerminalLog(`CARD MASTER SEGMENT UPDATED: RECORD UNIT #${curIdx + 1} IS NOW ${value ? 'MASTERED ✔' : 'UNMASTERED ✖'}.`);
  
  renderFlashcardDeck();
  renderProgressIndicators();
}

// Switch Phosphores Background Retro Theme (Theme controller)
function switchTheme(theme) {
  const body = document.body;
  body.classList.remove("theme-green", "theme-amber", "theme-cyan");
  body.classList.add(`theme-${theme}`);
  
  appState.currentTheme = theme;
  updateThemeSelectorUI();
  
  // Flash LED status
  const ledBuffer = document.getElementById("led-buffer");
  if (ledBuffer) {
    ledBuffer.classList.add("animate-ping");
    setTimeout(() => ledBuffer.classList.remove("animate-ping"), 600);
  }

  appendTerminalLog(`SCREEN PHOSPHOR CALIBRATED. COLOR FREQUENCY SET TO: ${theme.toUpperCase()}`);
}

// Stylize the active theme buttons inside cassette deck
function updateThemeSelectorUI() {
  const gBtn = document.getElementById("btn-theme-green");
  const aBtn = document.getElementById("btn-theme-amber");
  const cBtn = document.getElementById("btn-theme-cyan");

  const mutedCls = "px-2 py-1 text-xs border border-slate-800 bg-[#070e19]/50 text-slate-500 rounded hover:bg-slate-800/30";
  
  if (gBtn) gBtn.className = mutedCls;
  if (aBtn) aBtn.className = mutedCls;
  if (cBtn) cBtn.className = mutedCls;

  const currentTheme = appState.currentTheme;
  const activeBtn = document.getElementById(`btn-theme-${currentTheme}`);

  if (activeBtn) {
    if (currentTheme === "green") {
      activeBtn.className = "px-2 py-1 text-xs font-bold border border-emerald-500 bg-emerald-950/60 text-emerald-400 rounded ring-1 ring-emerald-600";
    } else if (currentTheme === "amber") {
      activeBtn.className = "px-2 py-1 text-xs font-bold border border-orange-500 bg-orange-950/60 text-orange-400 rounded ring-1 ring-orange-600";
    } else if (currentTheme === "cyan") {
      activeBtn.className = "px-2 py-1 text-xs font-bold border border-cyan-500 bg-cyan-950/60 text-cyan-400 rounded ring-1 ring-cyan-600";
    }
  }
}

// Pre-fill input port text with standard test systems configurations
function loadSampleText() {
  const textInput = document.getElementById("notes-input");
  if (!textInput) return;

  const randSyllabi = ["quantum", "compiler"];
  const randomKey = randSyllabi[Math.floor(Math.random() * randSyllabi.length)];
  
  textInput.value = SAMPLE_CURRICULUM[randomKey];
  appendTerminalLog(`LOADED NEW TARGET SYLLABUS: ${randomKey.toUpperCase()} PAYLOAD.`);
}

// Reload clean mock climate dataset
function resetToInitialMock() {
  loadInitialData();
  const textInput = document.getElementById("notes-input");
  if (textInput) textInput.value = "";
  appendTerminalLog("REVERTED DATA INVENTORY STORAGE TO ORIGINAL CLIMATE MVP STATE.");
}

// Call backend API routes to generate new study sheets & cards
async function generateStudyPack() {
  const notesText = document.getElementById("notes-input").value;
  const btnGen = document.getElementById("btn-generate");
  const ledGem = document.getElementById("led-gemini");

  if (!notesText || notesText.trim() === "") {
    appendTerminalLog("EMPTY RECEPTOR ARRAY. FAILING PARSING LOGICS.", true);
    alert("Warning: Data Integration Port is empty. Please enter syllabus notes first!");
    return;
  }

  // Disable button, start simulated compilation logs
  if (btnGen) {
    btnGen.disabled = true;
    btnGen.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin text-emerald-400"></i><span>COMPILING CORE...</span>`;
    lucide.createIcons();
  }

  // Glow Gemini LED during computing
  if (ledGem) {
    ledGem.classList.add("animate-pulse");
  }

  appendTerminalLog("[CONNECT] INITIATING TRANSCEIVER TERMINAL LINK...");
  appendTerminalLog("[SEND] INGESTING INTERPRETER SYLLABUS BYTES (SIZE: " + notesText.length + " CHR)...");

  // Multi-step simulated log stream for true 90s console depth
  const progressiveLogs = [
    "[MATRIX] ENCODING ARGUMENTS TO NEURAL SPECTRAL MODEL [GEMINI-3.5-FLASH]...",
    "[COMPILE] CALCULATING WEIGHT INTERPRETATIONS & SUPERPOSED GRADIENTS...",
    "[PARSING] SCHEMATIC STRUCTURIZATION REBOUND ACTIVE...",
  ];

  for (let i = 0; i < progressiveLogs.length; i++) {
    await new Promise(r => setTimeout(r, 600));
    appendTerminalLog(progressiveLogs[i]);
  }

  try {
    const struggledVal = document.getElementById("profile-struggled") ? document.getElementById("profile-struggled").value : "";
    const masteredVal = document.getElementById("profile-mastered") ? document.getElementById("profile-mastered").value : "";
    
    const structuredNotesPayload = `[Performance Profile]:
- STRUGGLED/REVIEW NEEDED CONCEPTS: ${struggledVal}
- MASTERED CONCEPTS to minimize: ${masteredVal}

[Study Material]:
${notesText}`;

    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        notes: structuredNotesPayload,
        profile: {
          struggled: struggledVal,
          mastered: masteredVal
        }
      })
    });

    const contentType = response.headers.get("content-type");
    let compiledData;

    if (contentType && contentType.includes("application/json")) {
      compiledData = await response.json();
    } else {
      const errorText = await response.text();
      console.error("Non-JSON Response received:", errorText);
      throw new Error("Transceiver received an invalid non-JSON payload from the server. This may be due to a proxy timeout, high API latency, or system startup.");
    }

    if (!response.ok) {
      const errMsg = compiledData && compiledData.message ? compiledData.message : `Internal Code ${response.status}`;
      throw new Error(`Matrix code replication failure: ${errMsg}`);
    }

    // Check if key is missing or preset parameters are faulty
    if (compiledData.error === "API_KEY_MISSING") {
      appendTerminalLog("TRANSMISSION FAULT: SECRETS KEY MATRIX UNDEFINED.", true);
      alert(`API Key Configuration Required:\n\n${compiledData.message}`);
      return;
    }

    if (compiledData.error === "GENERATION_ERROR") {
      throw new Error(compiledData.message);
    }

    // Successful ingest
    ingestAppPayload(compiledData);
    appendTerminalLog("DECK MULTIPLEX REBUILT SATISFACTORILY!");
    appendTerminalLog("GENERATIVE OUTLINE ACTIVE. TOTAL FLIPCARDS COMPED: " + compiledData.flashcards.length);

  } catch (error) {
    console.error("Compile Exception Error:", error);
    appendTerminalLog("COMPILE REPLICATION FAULT: " + error.message, true);
    alert("System Failure: Could not replicate model matrices. Check diagnostic feed logs.");
  } finally {
    // Reset buttons and LEDs
    if (btnGen) {
      btnGen.disabled = false;
      btnGen.innerHTML = `<i data-lucide="cpu" class="w-4 h-4 text-emerald-400"></i><span>COMPILE REPLIC DECK</span>`;
      lucide.createIcons();
    }
    if (ledGem) {
      ledGem.classList.remove("animate-pulse");
    }
  }
}

// Convert current Study guide outline parameters into text template and trigger prompt delivery
function downloadStudyGuide() {
  if (!appState.studyGuide || !appState.topic) {
    appendTerminalLog("WRITE STATE VOID: NOTHING TO DUMP.", true);
    return;
  }

  appendTerminalLog("[DUMP] WRITING DISK COMPILATION FILES (.TXT FORMAT)...");

  let textPayload = `========================================================================
CYBER-SCRIBE COGNITIVE STUDY GUIDE DUMP
TOPIC: ${appState.topic.toUpperCase()}
DUMP DATE: ${new Date().toISOString()}
========================================================================

SYSTEM PROTOCOL TITLE: ${appState.studyGuide.title}

------------------------------------------------------------------------
SYSTEM INTRODUCTORY OVERVIEW
------------------------------------------------------------------------
${appState.studyGuide.overview}

------------------------------------------------------------------------
MODULAR SYLLABUS DIRECTORY OUTLINES
------------------------------------------------------------------------
`;

  appState.studyGuide.sections.forEach((sect, sIdx) => {
    textPayload += `\n${sIdx + 1}. SECTION: ${sect.heading.toUpperCase()}\n`;
    textPayload += `   ---------------------------------------------------------------------\n`;
    sect.bulletPoints.forEach(pt => {
      textPayload += `   >> ${pt}\n`;
    });
  });

  textPayload += `\n------------------------------------------------------------------------
TECHNICAL GLOSSARY TERMS DICTIONARY
------------------------------------------------------------------------\n`;

  appState.studyGuide.keyTerms.forEach(term => {
    textPayload += `* TERM Name  : ${term.term}\n`;
    textPayload += `  Definition : ${term.definition}\n\n`;
  });

  textPayload += `\n------------------------------------------------------------------------
INTERACTIVE RECALL FLASHCARD DECK DUMP
------------------------------------------------------------------------\n`;

  appState.flashcards.forEach((card, cIdx) => {
    const isReviewVal = card.is_review || card.isReview || false;
    const tagVal = card.topic_tag || card.topicTag || "GENERAL";
    textPayload += `[CARD UNIT #${cIdx + 1}]  [TAG: ${tagVal.toUpperCase()}]${isReviewVal ? " [REVIEW-STRUGGLED]" : ""}\n`;
    textPayload += `PROMPT     : ${card.question}\n`;
    textPayload += `RESPONSE   : ${card.answer}\n`;
    const checkText = card.misconception_check || card.misconceptionCheck || card.misconception;
    if (checkText) {
      textPayload += `SHIELD     : [MISCONCEPTION CHECK] ${checkText}\n`;
    }
    textPayload += `-------------------------------------------------------------`;
    if (appState.cardMastery[cIdx]) {
      textPayload += ` [MASTERED]\n\n`;
    } else {
      textPayload += `\n\n`;
    }
  });

  textPayload += `========================================================================
END OF DUMP - CYBER-SCRIBE REPLICATOR (TM)
========================================================================`;

  try {
    const blob = new Blob([textPayload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    
    // Formatting a clean filename from topic
    const cleanedFile = appState.topic.toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_+|_+$)/g, '');
    
    downloadAnchor.href = url;
    downloadAnchor.download = `scribe_guide_${cleanedFile || 'deck'}.txt`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    
    // Cleanup
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(url);
    
    appendTerminalLog(`FILE WRITE COMPLETE: [scribe_guide_${cleanedFile}.txt] REPLICATED SUCCESSFULLY.`);
  } catch (error) {
    appendTerminalLog("DISK DUMP REPLICATION EXCEPTION: " + error.message, true);
  }
}

// Bind all interactive controller functions to window scope
window.switchTheme = switchTheme;
window.generateStudyPack = generateStudyPack;
window.resetToInitialMock = resetToInitialMock;
window.loadSampleText = loadSampleText;
window.flipCard = flipCard;
window.goToNextCard = goToNextCard;
window.goToPrevCard = goToPrevCard;
window.markCardMastery = markCardMastery;
window.downloadStudyGuide = downloadStudyGuide;

