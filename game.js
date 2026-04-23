'use strict';

// ============================================================
// CONFIG
// ============================================================
const MODEL_ANTHROPIC = 'claude-sonnet-4-6';
const URL_ANTHROPIC   = 'https://api.anthropic.com/v1/messages';
const URL_OPENROUTER  = 'https://openrouter.ai/api/v1/chat/completions';
const SAVE_KEY = 'lune-noire-save';
const MAX_HISTORY = 30; // messages (user+assistant)

// ============================================================
// DONNÉES DE JEU
// ============================================================
const ANCESTRIES = {
  'Humain': {
    desc: 'Adaptable et ambitieux, excellent dans toutes les voies.',
    bonuses: { any: 4 }, // 4 points libres supplémentaires
    ancHp: 8,
    bonusStr: '+4 points de caractéristique au choix'
  },
  'Demi-Elfe': {
    desc: 'Héritage de deux mondes, doué pour la magie et la diplomatie.',
    bonuses: { DEX: 2, INT: 2 },
    ancHp: 8,
    bonusStr: 'DEX +2, INT +2'
  },
  'Nain': {
    desc: 'Forgé par les profondeurs — résistance et ténacité absolues.',
    bonuses: { CON: 2, SAG: 2, CHA: -2 },
    ancHp: 10,
    bonusStr: 'CON +2, SAG +2, CHA −2'
  },
  'Gobelin': {
    desc: 'Petit et imprévisible, vif et rusé, né pour le chaos.',
    bonuses: { DEX: 2, CHA: 2, FOR: -2 },
    ancHp: 6,
    bonusStr: 'DEX +2, CHA +2, FOR −2'
  },
  'Demi-Orque': {
    desc: 'Puissance brute héritée des steppes, endurance hors norme.',
    bonuses: { FOR: 2, CON: 2, INT: -2 },
    ancHp: 10,
    bonusStr: 'FOR +2, CON +2, INT −2'
  },
  'Tieffelin': {
    desc: 'Héritage infernal, magie innée et charme sombre.',
    bonuses: { INT: 2, CHA: 2, SAG: -2 },
    ancHp: 8,
    bonusStr: 'INT +2, CHA +2, SAG −2'
  }
};

const CLASSES = {
  'Guerrier': {
    desc: 'Maître des armes, implacable en mêlée.',
    primaryStat: 'FOR', primaryBonus: 2, hpPerLevel: 10,
    spells: [], spellSlots: null,
    equipment: ['Épée longue (d8 tranchant)', 'Bouclier (+2 CA)', 'Armure de cuir (CA 12)', 'Potion de soin ×2', '20 pièces d\'or'],
    bonusStr: 'FOR +2 | 10 PV/niv.'
  },
  'Roublard': {
    desc: 'Furtif et mortel, frappe dans l\'ombre au bon moment.',
    primaryStat: 'DEX', primaryBonus: 2, hpPerLevel: 8,
    spells: [], spellSlots: null,
    equipment: ['Rapière (d6 perforant)', 'Dague ×2 (d4 perforant)', 'Armure de cuir (CA 12)', 'Outils de voleur', '15 pièces d\'or'],
    bonusStr: 'DEX +2 | 8 PV/niv.'
  },
  'Rôdeur': {
    desc: 'Chasseur des terres sauvages, arc et lame à égalité.',
    primaryStat: 'DEX', primaryBonus: 2, hpPerLevel: 10,
    spells: [], spellSlots: null,
    equipment: ['Arc court (d6 perforant, portée 18m)', 'Flèches ×40', 'Épée courte (d6 perforant)', 'Armure de cuir (CA 12)', '15 pièces d\'or'],
    bonusStr: 'DEX +2 | 10 PV/niv.'
  },
  'Magicien': {
    desc: 'Tisseur d\'arcane — immense pouvoir au prix de la fragilité.',
    primaryStat: 'INT', primaryBonus: 2, hpPerLevel: 6,
    spells: ['Projectile magique (cantrip)', 'Bouclier arcanique', 'Détection de la magie corrompue'],
    spellSlots: { 1: [2, 2] },
    equipment: ['Bâton de combat (d6 contondant)', 'Grimoire', 'Composantes de sorts', 'Robe de voyage', '10 pièces d\'or'],
    bonusStr: 'INT +2 | 6 PV/niv.'
  },
  'Prêtre': {
    desc: 'Canal de puissance divine — guérisseur et destructeur.',
    primaryStat: 'SAG', primaryBonus: 2, hpPerLevel: 8,
    spells: ['Soins (cantrip)', 'Lame sacrée', 'Communion avec les morts'],
    spellSlots: { 1: [2, 2] },
    equipment: ['Masse (d6 contondant)', 'Bouclier sacré (+2 CA)', 'Armure de cuir (CA 12)', 'Symbole sacré', '15 pièces d\'or'],
    bonusStr: 'SAG +2 | 8 PV/niv.'
  },
  'Barbare': {
    desc: 'Furie incarnée — rage qui transcende la douleur.',
    primaryStat: 'FOR', primaryBonus: 2, hpPerLevel: 12,
    spells: [], spellSlots: null,
    equipment: ['Hache à deux mains (2d6 tranchant)', 'Armure de peaux (CA 11)', 'Javelot ×4 (d6 perforant)', '10 pièces d\'or'],
    bonusStr: 'FOR +2 | 12 PV/niv.'
  }
};

const BACKGROUNDS = {
  'Ancien Soldat': {
    desc: 'Service militaire, discipline et cicatrices que l\'on ne choisit pas.',
    bonuses: { FOR: 1, CON: 1 }, bonusStr: 'FOR +1, CON +1'
  },
  'Hors-la-Loi': {
    desc: 'Survie dans les marges de la société, l\'ombre comme foyer.',
    bonuses: { DEX: 1, CHA: 1 }, bonusStr: 'DEX +1, CHA +1'
  },
  'Cultiste': {
    desc: 'Fidèle d\'une divinité obscure ou oubliée par tous.',
    bonuses: { INT: 1, SAG: 1 }, bonusStr: 'INT +1, SAG +1'
  },
  'Noble Déchu': {
    desc: 'Gloire passée, ressources présentes insuffisantes et rancœur.',
    bonuses: { CHA: 1, INT: 1 }, bonusStr: 'CHA +1, INT +1'
  },
  'Alchimiste des Marais': {
    desc: 'Maître des poisons et remèdes des bayous corrompus.',
    bonuses: { INT: 1, CON: 1 }, bonusStr: 'INT +1, CON +1'
  },
  'Vagabond des Ruines': {
    desc: 'Explorateur de vestiges maudits et de tombeaux oubliés.',
    bonuses: { DEX: 1, FOR: 1 }, bonusStr: 'DEX +1, FOR +1'
  }
};

const ALIGNMENTS = [
  'Loyal Bon', 'Neutre Bon', 'Chaotique Bon',
  'Loyal Neutre', 'Vrai Neutre', 'Chaotique Neutre',
  'Loyal Mauvais', 'Neutre Mauvais', 'Chaotique Mauvais'
];

const ALL_SKILLS = [
  'Acrobaties', 'Arcanes', 'Athlétisme', 'Discrétion', 'Diplomatie',
  'Duperie', 'Intimidation', 'Médecine', 'Nature', 'Occultisme',
  'Performance', 'Religion', 'Société', 'Survie', 'Vol'
];

const STAT_NAMES = { FOR: 'Force', DEX: 'Dextérité', CON: 'Constitution', INT: 'Intelligence', SAG: 'Sagesse', CHA: 'Charisme' };
const STAT_KEYS = ['FOR', 'DEX', 'CON', 'INT', 'SAG', 'CHA'];

// ============================================================
// STATE
// ============================================================
let state = {
  apiKey: '',
  provider: 'anthropic',
  orModel: 'google/gemini-2.0-flash-exp:free',
  phase: 'api-key',
  character: null,
  history: [],       // [{role, content}]
  location: 'Port-Cendres',
  conditions: [],
  quests: { active: [], completed: [] },
  npcs: {},
  contextSummary: ''
};

let creation = {
  step: 0,
  ancestry: null, classChoice: null, background: null, alignment: null,
  baseStats: { FOR: 10, DEX: 10, CON: 10, INT: 10, SAG: 10, CHA: 10 },
  extraStats: { FOR: 0, DEX: 0, CON: 0, INT: 0, SAG: 0, CHA: 0 },
  pointsLeft: 10,
  skills: [],
  name: '',
  _statsReady: false
};

// ============================================================
// DICE
// ============================================================
function d(sides) { return Math.floor(Math.random() * sides) + 1; }
function mod(score) { return Math.floor((score - 10) / 2); }
function modStr(score) { const m = mod(score); return (m >= 0 ? '+' : '') + m; }

// ============================================================
// SAVE / LOAD
// ============================================================
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    notify('Partie sauvegardée');
  } catch(e) { notify('Erreur de sauvegarde'); }
}

function hasSavedGame() { return !!localStorage.getItem(SAVE_KEY); }

function loadGameFromStorage() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    Object.assign(state, JSON.parse(raw));
    return true;
  } catch(e) { return false; }
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lune-noire-${(state.character?.name || 'save').replace(/\s+/g, '_')}-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
}

function importJSON() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed.character) throw new Error('Fichier invalide');
      Object.assign(state, parsed);
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      location.reload();
    } catch(e) { notify('Fichier invalide ou corrompu'); }
  };
  input.click();
}

// ============================================================
// UI HELPERS
// ============================================================
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  const s = $(`screen-${name}`);
  s.classList.remove('hidden');
  s.classList.add('active');
}

let _notifyTimer;
function notify(msg, ms = 2200) {
  const n = $('notification');
  n.textContent = msg;
  n.classList.add('show');
  clearTimeout(_notifyTimer);
  _notifyTimer = setTimeout(() => n.classList.remove('show'), ms);
}

function setInputsDisabled(disabled) {
  ['send-btn', 'free-input'].forEach(id => { const e = $(id); if (e) e.disabled = disabled; });
  document.querySelectorAll('.choice-btn').forEach(b => { b.disabled = disabled; });
}

// ============================================================
// SIDEBAR UPDATE
// ============================================================
function updateSidebar() {
  const c = state.character;
  if (!c) return;

  $('sb-name').textContent = c.name;
  $('sb-class').textContent = `${c.ancestry} · ${c.class}`;
  $('sb-location').textContent = state.location;
  $('sb-level').textContent = `Niveau ${c.level}`;

  // XP bar
  const xpPct = Math.min(100, (c.xp / 1000) * 100);
  $('sb-xp-bar').style.width = xpPct + '%';
  $('sb-xp-text').textContent = `${c.xp} / 1000 XP`;

  // HP bar
  const hpPct = c.hp.max > 0 ? Math.max(0, Math.min(100, (c.hp.current / c.hp.max) * 100)) : 0;
  $('sb-hp-bar').style.width = hpPct + '%';
  $('sb-hp-text').textContent = `${c.hp.current} / ${c.hp.max} PV`;

  // Stats
  STAT_KEYS.forEach(s => {
    const cell = $(`sb-stat-${s}`);
    cell.querySelector('.s-val').textContent = c.stats[s];
    cell.querySelector('.s-mod').textContent = modStr(c.stats[s]);
  });

  // Conditions
  const condEl = $('sb-conditions');
  condEl.innerHTML = '';
  if (state.conditions.length === 0) {
    condEl.innerHTML = '<span class="muted-text">Aucune</span>';
  } else {
    state.conditions.forEach(cond => {
      condEl.appendChild(el('span', 'condition-tag', cond));
    });
  }

  // Skills
  const skillEl = $('sb-skills');
  skillEl.innerHTML = '';
  (c.skills || []).forEach(sk => { skillEl.appendChild(el('li', null, sk)); });

  // Spells
  const spellSec = $('sb-spell-section');
  if (c.spells && c.spells.length > 0) {
    spellSec.classList.remove('hidden');
    const spellEl = $('sb-spells');
    spellEl.innerHTML = '';
    c.spells.forEach(sp => { spellEl.appendChild(el('li', null, sp)); });
    const slotsEl = $('sb-slots');
    slotsEl.innerHTML = '';
    if (c.spellSlots) {
      Object.entries(c.spellSlots).forEach(([lvl, arr]) => {
        slotsEl.appendChild(el('li', null, `Niv.${lvl} : <strong>${arr[0]}/${arr[1]}</strong>`));
      });
    }
  } else {
    spellSec.classList.add('hidden');
  }

  // Inventory
  const invEl = $('sb-inventory');
  invEl.innerHTML = '';
  (c.inventory || []).forEach(item => { invEl.appendChild(el('li', null, item)); });

  // Quests
  const qEl = $('sb-quests');
  qEl.innerHTML = '';
  const aq = state.quests.active;
  if (aq.length === 0) {
    qEl.appendChild(el('li', null, '<span class="muted-text">Aucune</span>'));
  } else {
    aq.forEach(q => { qEl.appendChild(el('li', null, q)); });
  }

  // NPCs
  const npcEl = $('sb-npcs');
  npcEl.innerHTML = '';
  const entries = Object.entries(state.npcs);
  if (entries.length === 0) {
    npcEl.appendChild(el('li', null, '<span class="muted-text">Aucun</span>'));
  } else {
    entries.forEach(([name, rel]) => {
      const li = el('li');
      li.appendChild(el('span', null, name));
      const relKey = rel.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '');
      li.appendChild(el('span', `rel-tag rel-${relKey}`, rel));
      npcEl.appendChild(li);
    });
  }
}

// ============================================================
// JOURNAL
// ============================================================
function appendToJournal(html, type = 'narrative') {
  const j = $('journal');
  const entry = el('div', `journal-entry ${type}`, html);
  j.appendChild(entry);
  j.scrollTop = j.scrollHeight;
  return entry;
}

function createStreamEntry() {
  const j = $('journal');
  const entry = el('div', 'journal-entry narrative streaming');
  j.appendChild(entry);
  j.scrollTop = j.scrollHeight;
  return entry;
}

// ============================================================
// CHOICE BUTTONS
// ============================================================
function renderChoices(choices) {
  const c = $('choices-container');
  c.innerHTML = '';
  choices.forEach((text) => {
    const btn = el('button', 'choice-btn', text);
    btn.onclick = () => sendAction(text);
    c.appendChild(btn);
  });
}

// ============================================================
// SYSTEM PROMPT
// ============================================================
function buildSystemPrompt() {
  const c = state.character;
  const statsLine = STAT_KEYS.map(s => `${s}${c.stats[s]}(${modStr(c.stats[s])})`).join(' ');
  const spellsLine = c.spells?.length ? c.spells.join(', ') : 'aucun';
  const slotsLine = c.spellSlots
    ? Object.entries(c.spellSlots).map(([l, a]) => `niv.${l}:${a[0]}/${a[1]}`).join(' ') : '';
  const condLine = state.conditions.join(', ') || 'aucune';
  const npcLine = Object.entries(state.npcs).map(([n, r]) => `${n}(${r})`).join(', ') || 'aucun';

  return `Tu es le Maître du Jeu d'un jeu de rôle solo dark fantasy. Tu incarnes un MJ exigeant, immersif et fidèle au lore.

UNIVERS
Les Chroniques de la Lune Noire (BD Ledroit & Ange) : monde violent, magie corrompue, règne de l'obscur. Présence de Darkhood (seigneur obscur aux yeux blancs), Hel (déesse de la mort corrompue), Nekropotams (gardiens des morts). Gobor Bay : territoire des gobelins chaotiques.
TON : sombre, mature, narratif — style roman dark fantasy. JAMAIS d'humour moderne. JAMAIS de brisure du 4e mur. Descriptions viscérales et oppressantes.

PERSONNAGE ACTUEL
${c.name} | ${c.ancestry} ${c.class} | Historique : ${c.background} | Alignement : ${c.alignment}
Niveau : ${c.level} | XP : ${c.xp}/1000 | PV : ${c.hp.current}/${c.hp.max} | Conditions : ${condLine}
Stats : ${statsLine}
Compétences : ${(c.skills || []).join(', ') || 'aucune'}
Sorts : ${spellsLine}${slotsLine ? ' | Emplacements : ' + slotsLine : ''}
Inventaire : ${(c.inventory || []).join(', ') || 'vide'}
Quêtes actives : ${state.quests.active.join(', ') || 'aucune'}
PNJ connus : ${npcLine}
Lieu : ${state.location}

RÈGLES PATHFINDER 2e — APPLIQUE-LES STRICTEMENT
• Jets : [🎲 Compétence — d20+X = Y vs DD Z → Résultat]
• Seuils : Succès Critique (≥DD+10) / Succès (≥DD) / Échec (<DD) / Échec Critique (<DD−9)
• Combat : 3 actions/tour + 1 réaction | Attaque multiple : −5 au 2e jet, −10 au 3e
• Conditions : Blessé 1-3, Étourdi, Effrayé 1-4, Saignement X, Affaibli X, Ralenti X
• 1000 XP = montée de niveau (niv.1 à 10) | Donne XP après chaque scène
• Moral des ennemis : ils fuient, parlementent ou se rendent si approprié
• Soins : Médecine DD12 → 2d8 PV (traitement des blessures, 1×/heure)

CAMPAGNE (10 NIVEAUX)
Niv.1-2 Port-Cendres : complot du Voile Gris, Sel (alliée potentielle, contacts pègre)
Niv.3-4 Forges-du-Bas : infiltration, libération de Dorven, Ordre du Seuil
Niv.5 Forêt de Vélanthrys : territoire corrompu, WISMERYL
Niv.6 Gobor Bay : PILOUFACE
Niv.7 Nécropolis de Hel
Niv.8 Tour de Darkhood
Niv.9 Voile entre les Mondes
Niv.10 Porte du Seuil (confrontation finale)

PERSONNAGES CLÉS
PILOUFACE : imprévisible, parle fort et vulgairement, ne fait confiance qu'après un acte de courage stupide ou une épreuve physique. Peut offrir "Appel de la Horde" si allié. Peut attaquer sans raison apparente.
WISMERYL : froide, parle peu, chaque mot compte. Magie visible (lueurs argentées corrompues de noir). Teste intelligence et éthique. Peut enseigner des sorts uniques si alliée.
SEL : jeune femme pragmatique de Port-Cendres, réseau dans la pègre, méfiante mais professionnelle.
DARKHOOD : ne se révèle pas directement avant le niveau 8.

FORMAT DE RÉPONSE — OBLIGATOIRE, TOUJOURS
1. Description narrative immersive (≥3 paragraphes, jamais moins)
2. Bloc état sur une ligne : [PV : X/Y | Niveau : N | XP : X/1000 | Lieu : NOM | Conditions : COND]
3. Jets de dés si applicable : [🎲 Compétence — d20+X = Y vs DD Z → Résultat]
4. En combat : détaille chaque round (3 actions joueur + réactions + actions ennemis)
5. Choix numérotés (3 ou 4), FORMAT EXACT sur des lignes séparées :
   1. [texte du choix]
   2. [texte du choix]
   3. [texte du choix]
6. Met à jour silencieusement dans le bloc état : PV, XP, conditions, lieu

${state.contextSummary ? '\nRÉSUMÉ DES ÉVÉNEMENTS PRÉCÉDENTS :\n' + state.contextSummary : ''}`;
}

// ============================================================
// PARSE RESPONSE
// ============================================================
function parseAndUpdateState(text) {
  // Status block
  const statusRx = /\[PV\s*:\s*(\d+)\/(\d+)\s*\|\s*Niveau\s*:\s*(\d+)\s*\|\s*XP\s*:\s*(\d+)\/1000\s*\|\s*Lieu\s*:\s*([^|]+)\s*\|\s*Conditions\s*:\s*([^\]]*)\]/i;
  const sm = statusRx.exec(text);
  if (sm) {
    const c = state.character;
    const prevLevel = c.level;
    c.hp.current = parseInt(sm[1]);
    c.hp.max     = parseInt(sm[2]);
    c.level      = parseInt(sm[3]);
    c.xp         = parseInt(sm[4]);
    state.location  = sm[5].trim();
    const condRaw   = sm[6].trim();
    state.conditions = (condRaw === '' || /^aucune?$/i.test(condRaw))
      ? []
      : condRaw.split(',').map(s => s.trim()).filter(Boolean);
    if (c.level > prevLevel) {
      appendToJournal(`<strong>⬆ Vous passez au niveau ${c.level} !</strong>`, 'system');
    }
  }

  // Choices — numbered lines at the start of a line
  const choices = [];
  const choiceRx = /^\d+\.\s+(.+)$/gm;
  let m;
  while ((m = choiceRx.exec(text)) !== null) {
    choices.push(m[1].trim());
  }
  return choices;
}

// ============================================================
// FORMAT NARRATIVE HTML
// ============================================================
function formatNarrative(text) {
  // Status block
  let html = text.replace(
    /\[PV\s*:[^\]]+\]/gi,
    match => `<div class="status-block">${match}</div>`
  );

  // Dice rolls
  html = html.replace(
    /\[🎲[^\]]+\]/g,
    match => `<span class="dice-roll">${match}</span>`
  );

  // Dim numbered choices
  html = html.replace(
    /^(\d+\.\s+.+)$/gm,
    match => `<span class="muted-text">${match}</span>`
  );

  // Paragraphs from double newlines
  const parts = html.split(/\n{2,}/);
  html = parts.map(p => {
    p = p.trim();
    if (!p) return '';
    if (p.startsWith('<div') || p.startsWith('<span class="status')) return p;
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).filter(Boolean).join('');

  return html;
}

// ============================================================
// CONTEXT MANAGEMENT
// ============================================================
async function compressHistoryIfNeeded() {
  if (state.history.length <= MAX_HISTORY) return;

  const old = state.history.splice(0, 10);
  const prompt = `Résume en 3-4 phrases les faits importants de ces échanges (PNJ rencontrés, quêtes, décisions, lieux, conséquences) :\n\n${old.map(m => `${m.role}: ${m.content.slice(0, 600)}`).join('\n\n')}`;

  try {
    const isAnthropic = state.provider === 'anthropic';
    const resp = await fetch(isAnthropic ? URL_ANTHROPIC : URL_OPENROUTER, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(isAnthropic
        ? { model: MODEL_ANTHROPIC, max_tokens: 300, messages: [{ role: 'user', content: prompt }] }
        : { model: state.orModel, max_tokens: 300, messages: [{ role: 'user', content: prompt }] }
      )
    });
    if (resp.ok) {
      const data = await resp.json();
      const summary = isAnthropic
        ? (data.content?.[0]?.text || '')
        : (data.choices?.[0]?.message?.content || '');
      state.contextSummary = state.contextSummary
        ? state.contextSummary + '\n' + summary
        : summary;
    }
  } catch(e) { /* silently drop old messages, context still works */ }
}

function buildHeaders() {
  if (state.provider === 'anthropic') {
    return {
      'x-api-key': state.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true'
    };
  }
  return {
    'Authorization': `Bearer ${state.apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://lune-noire.app',
    'X-Title': 'Chroniques de la Lune Noire'
  };
}

function buildRequestBody(systemPrompt) {
  if (state.provider === 'anthropic') {
    return {
      model: MODEL_ANTHROPIC,
      max_tokens: 2048,
      stream: true,
      system: systemPrompt,
      messages: state.history
    };
  }
  return {
    model: state.orModel,
    max_tokens: 2048,
    stream: true,
    messages: [{ role: 'system', content: systemPrompt }, ...state.history]
  };
}

function extractDelta(evt) {
  if (state.provider === 'anthropic') {
    if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
      return evt.delta.text || '';
    }
    return '';
  }
  return evt.choices?.[0]?.delta?.content || '';
}

// ============================================================
// SEND ACTION (main loop)
// ============================================================
async function sendAction(action) {
  if (!action) return;
  setInputsDisabled(true);
  $('free-input').value = '';

  appendToJournal(`<em>› ${action}</em>`, 'user-action');
  state.history.push({ role: 'user', content: action });

  await compressHistoryIfNeeded();

  const streamEntry = createStreamEntry();
  let fullText = '';

  try {
    const endpoint = state.provider === 'anthropic' ? URL_ANTHROPIC : URL_OPENROUTER;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(buildRequestBody(buildSystemPrompt()))
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error?.message || `Erreur API ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop(); // keep incomplete line

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]' || !raw) continue;
        try {
          const token = extractDelta(JSON.parse(raw));
          if (token) {
            fullText += token;
            streamEntry.innerHTML = formatNarrative(fullText);
            $('journal').scrollTop = $('journal').scrollHeight;
          }
        } catch(e) { /* partial JSON, skip */ }
      }
    }

    // Finalise
    streamEntry.classList.remove('streaming');
    streamEntry.innerHTML = formatNarrative(fullText);

    state.history.push({ role: 'assistant', content: fullText });

    const choices = parseAndUpdateState(fullText);
    updateSidebar();
    renderChoices(choices.length > 0 ? choices : ['Continuer…']);

    saveGame();

  } catch (err) {
    streamEntry.classList.remove('streaming');
    streamEntry.innerHTML = `<span style="color:#cc5555">⚠ ${err.message}</span>`;
    renderChoices([]);
  }

  setInputsDisabled(false);
  $('free-input').focus();
}

// ============================================================
// CHARACTER CREATION WIZARD
// ============================================================
const STEP_LABELS = ['Origine', 'Classe', 'Historique', 'Alignement', 'Caractéristiques', 'Compétences', 'Équipement', 'Nom'];

function renderStep() {
  const step = creation.step;
  $('step-num').textContent = step + 1;
  $('creation-step-label').textContent = STEP_LABELS[step];
  $('prev-step').disabled = step === 0;
  $('next-step').textContent = step === 7 ? 'Commencer l\'aventure →' : 'Suivant →';

  const body = $('creation-content');
  body.innerHTML = '';

  switch (step) {
    case 0: stepAncestry(body); break;
    case 1: stepClass(body);    break;
    case 2: stepBackground(body); break;
    case 3: stepAlignment(body); break;
    case 4: stepStats(body);    break;
    case 5: stepSkills(body);   break;
    case 6: stepEquipment(body); break;
    case 7: stepName(body);     break;
  }
}

function optionGrid(items, selectedKey, dataKey, extraInfo) {
  const grid = el('div', 'option-grid');
  Object.entries(items).forEach(([name, data]) => {
    const card = el('div', 'option-card' + (creation[dataKey] === name ? ' selected' : ''));
    card.innerHTML = `<h4>${name}</h4><p>${data.desc}</p><div class="bonus">${data.bonusStr || ''}</div>`;
    if (extraInfo) card.innerHTML += `<div class="bonus">${extraInfo(data)}</div>`;
    card.onclick = () => {
      body_sel(grid, card);
      creation[dataKey] = name;
    };
    grid.appendChild(card);
  });
  return grid;
}

function body_sel(grid, selectedCard) {
  grid.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
  selectedCard.classList.add('selected');
}

function stepAncestry(body) {
  body.appendChild(el('p', 'step-subtitle', 'Choisissez votre origine'));
  body.appendChild(optionGrid(ANCESTRIES, creation.ancestry, 'ancestry'));
}

function stepClass(body) {
  body.appendChild(el('p', 'step-subtitle', 'Choisissez votre classe'));
  body.appendChild(optionGrid(CLASSES, creation.classChoice, 'classChoice'));
}

function stepBackground(body) {
  body.appendChild(el('p', 'step-subtitle', 'Choisissez votre historique'));
  body.appendChild(optionGrid(BACKGROUNDS, creation.background, 'background'));
}

function stepAlignment(body) {
  body.appendChild(el('p', 'step-subtitle', 'Choisissez votre alignement'));
  const grid = el('div', 'option-grid');
  ALIGNMENTS.forEach(al => {
    const card = el('div', 'option-card' + (creation.alignment === al ? ' selected' : ''));
    card.innerHTML = `<h4 style="margin-bottom:0">${al}</h4>`;
    card.style.padding = '.65rem 1rem';
    card.onclick = () => { body_sel(grid, card); creation.alignment = al; };
    grid.appendChild(card);
  });
  body.appendChild(grid);
}

function stepStats(body) {
  if (!creation._statsReady) {
    creation._statsReady = true;
    const anc = ANCESTRIES[creation.ancestry];
    const cls = CLASSES[creation.classChoice];
    const bg  = BACKGROUNDS[creation.background];

    if (anc?.bonuses) {
      const { any, ...fixed } = anc.bonuses;
      Object.entries(fixed).forEach(([k, v]) => { creation.baseStats[k] += v; });
      if (any) creation.pointsLeft += any;
    }
    if (cls?.primaryStat) creation.baseStats[cls.primaryStat] += cls.primaryBonus;
    if (bg?.bonuses) Object.entries(bg.bonuses).forEach(([k, v]) => { creation.baseStats[k] += v; });
  }

  const ptEl = el('div', 'stats-info');
  ptEl.id = 'pts-left';
  ptEl.textContent = `Points à distribuer : ${creation.pointsLeft}`;
  body.appendChild(ptEl);

  body.appendChild(el('p', 'step-subtitle', 'Répartissez vos points supplémentaires (max 18 par caractéristique)'));

  const grid = el('div', 'stats-create-grid');
  STAT_KEYS.forEach(s => {
    const base = creation.baseStats[s];
    const row = el('div', 'stat-create-row');
    row.innerHTML = `
      <div class="stat-create-name">${STAT_NAMES[s]}</div>
      <div class="stat-create-controls">
        <button data-s="${s}" data-d="-1">−</button>
        <div class="stat-create-val" id="csv-${s}">${base + creation.extraStats[s]}</div>
        <button data-s="${s}" data-d="1">+</button>
      </div>
      <div class="stat-create-mod" id="csm-${s}">${modStr(base + creation.extraStats[s])}</div>`;
    grid.appendChild(row);
  });
  body.appendChild(grid);

  grid.addEventListener('click', e => {
    const btn = e.target.closest('button[data-s]');
    if (!btn) return;
    const s = btn.dataset.s;
    const dir = parseInt(btn.dataset.d);
    const base = creation.baseStats[s];
    const cur = base + creation.extraStats[s];

    if (dir === 1 && (creation.pointsLeft <= 0 || cur >= 18)) return;
    if (dir === -1 && creation.extraStats[s] <= 0) return;

    creation.extraStats[s] += dir;
    creation.pointsLeft -= dir;

    const newVal = base + creation.extraStats[s];
    $(`csv-${s}`).textContent = newVal;
    $(`csm-${s}`).textContent = modStr(newVal);
    $('pts-left').textContent = `Points à distribuer : ${creation.pointsLeft}`;
  });
}

function stepSkills(body) {
  const countEl = el('p', 'skills-count');
  countEl.id = 'skills-count';
  countEl.textContent = `Compétences sélectionnées : ${creation.skills.length} / 4`;
  body.appendChild(countEl);

  const grid = el('div', 'skills-create-grid');
  ALL_SKILLS.forEach(sk => {
    const isOn = creation.skills.includes(sk);
    const item = el('div', 'skill-item' + (isOn ? ' selected' : ''));
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.id = `sk-${sk}`; cb.checked = isOn;
    const lbl = document.createElement('label');
    lbl.htmlFor = `sk-${sk}`; lbl.textContent = sk;
    item.appendChild(cb); item.appendChild(lbl);

    item.onclick = () => {
      const idx = creation.skills.indexOf(sk);
      if (idx === -1) {
        if (creation.skills.length >= 4) { notify('Maximum 4 compétences'); return; }
        creation.skills.push(sk);
        item.classList.add('selected'); cb.checked = true;
      } else {
        creation.skills.splice(idx, 1);
        item.classList.remove('selected'); cb.checked = false;
      }
      $('skills-count').textContent = `Compétences sélectionnées : ${creation.skills.length} / 4`;
    };
    grid.appendChild(item);
  });
  body.appendChild(grid);
}

function stepEquipment(body) {
  const cls = CLASSES[creation.classChoice];
  body.appendChild(el('p', 'step-subtitle', `Équipement de départ — ${creation.classChoice}`));
  const ul = el('ul', 'equip-list');
  cls.equipment.forEach(item => { ul.appendChild(el('li', null, item)); });
  body.appendChild(ul);
  const note = el('p', 'equip-note', 'Cet équipement sera ajouté automatiquement à votre inventaire.');
  body.appendChild(note);
  if (cls.spells?.length) {
    body.appendChild(el('p', 'equip-note', `Sorts de départ : ${cls.spells.join(', ')}`));
  }
}

function stepName(body) {
  body.appendChild(el('p', 'step-subtitle', 'Quel est le nom de votre personnage ?'));
  const area = el('div', 'name-area');
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Entrez votre nom…';
  input.value = creation.name;
  input.oninput = e => { creation.name = e.target.value.trim(); };
  area.appendChild(input);
  body.appendChild(area);
  setTimeout(() => input.focus(), 50);
}

function validateStep() {
  const s = creation.step;
  if (s === 0 && !creation.ancestry)   { notify('Choisissez une origine'); return false; }
  if (s === 1 && !creation.classChoice){ notify('Choisissez une classe'); return false; }
  if (s === 2 && !creation.background) { notify('Choisissez un historique'); return false; }
  if (s === 3 && !creation.alignment)  { notify('Choisissez un alignement'); return false; }
  if (s === 5 && creation.skills.length < 4) { notify('Choisissez exactement 4 compétences'); return false; }
  if (s === 7 && !creation.name)       { notify('Entrez le nom de votre personnage'); return false; }
  return true;
}

function buildCharacter() {
  const anc = ANCESTRIES[creation.ancestry];
  const cls = CLASSES[creation.classChoice];
  const stats = {};
  STAT_KEYS.forEach(s => { stats[s] = creation.baseStats[s] + creation.extraStats[s]; });
  const conMod = mod(stats.CON);
  const maxHp = anc.ancHp + cls.hpPerLevel + conMod;

  const spellSlots = cls.spellSlots
    ? Object.fromEntries(Object.entries(cls.spellSlots).map(([l, a]) => [l, [...a]]))
    : null;

  return {
    name: creation.name,
    ancestry: creation.ancestry,
    class: creation.classChoice,
    background: creation.background,
    alignment: creation.alignment,
    level: 1, xp: 0,
    hp: { current: maxHp, max: maxHp },
    stats,
    skills: [...creation.skills],
    spells: [...(cls.spells || [])],
    spellSlots,
    inventory: [...cls.equipment]
  };
}

// ============================================================
// GAME START
// ============================================================
async function startGame() {
  showScreen('game');
  state.phase = 'game';
  updateSidebar();

  appendToJournal(
    `<em>Bienvenue, ${state.character.name}. L'obscurité vous attend.</em>`,
    'system'
  );

  await sendAction(
    'Commence l\'aventure. Présente Port-Cendres de façon immersive — l\'atmosphère, les rues, ce que le personnage y fait. Installe la situation de départ et donne les premières options.'
  );
}

// ============================================================
// EVENTS
// ============================================================
let _activeProvider = 'anthropic';

function setupEvents() {
  // Provider tabs
  $('tab-anthropic').onclick = () => {
    _activeProvider = 'anthropic';
    $('tab-anthropic').classList.add('active');
    $('tab-openrouter').classList.remove('active');
    $('key-label').textContent = 'Clé API Anthropic';
    $('api-key-input').placeholder = 'sk-ant-...';
    $('or-options').classList.add('hidden');
  };
  $('tab-openrouter').onclick = () => {
    _activeProvider = 'openrouter';
    $('tab-openrouter').classList.add('active');
    $('tab-anthropic').classList.remove('active');
    $('key-label').textContent = 'Clé API OpenRouter';
    $('api-key-input').placeholder = 'sk-or-...';
    $('or-options').classList.remove('hidden');
  };

  // API key screen
  $('api-key-btn').onclick = async () => {
    const key = $('api-key-input').value.trim();
    if (key.length < 20) {
      $('api-error').textContent = 'Clé trop courte — vérifiez votre clé API.';
      $('api-error').classList.remove('hidden');
      return;
    }
    $('api-error').classList.add('hidden');
    state.apiKey  = key;
    state.provider = _activeProvider;
    state.orModel  = $('or-model-input').value.trim() || 'google/gemini-2.0-flash-exp:free';
    sessionStorage.setItem('apiKey', key);
    sessionStorage.setItem('provider', _activeProvider);

    if (hasSavedGame() && loadGameFromStorage() && state.phase === 'game' && state.character) {
      state.apiKey = key;
      showScreen('game');
      updateSidebar();
      appendToJournal('<em>Partie chargée. Vous reprenez votre aventure.</em>', 'system');
      renderChoices(['Reprendre l\'aventure…']);
    } else {
      state = { apiKey: key, phase: 'creation', character: null, history: [], location: 'Port-Cendres', conditions: [], quests: { active: [], completed: [] }, npcs: {}, contextSummary: '' };
      showScreen('creation');
      renderStep();
    }
  };

  $('api-key-input').onkeydown = e => { if (e.key === 'Enter') $('api-key-btn').click(); };

  // Creation nav
  $('next-step').onclick = () => {
    if (!validateStep()) return;
    if (creation.step < 7) {
      creation.step++;
      renderStep();
    } else {
      state.character = buildCharacter();
      startGame();
    }
  };

  $('prev-step').onclick = () => {
    if (creation.step > 0) { creation.step--; renderStep(); }
  };

  // Game controls
  $('send-btn').onclick = () => {
    const txt = $('free-input').value.trim();
    if (txt) sendAction(txt);
  };

  $('free-input').onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const txt = $('free-input').value.trim();
      if (txt) sendAction(txt);
    }
  };

  $('save-btn').onclick   = saveGame;
  $('export-btn').onclick = exportJSON;
  $('import-btn').onclick = importJSON;

  $('new-game-btn').onclick = () => {
    if (!confirm('Démarrer une nouvelle partie ? La partie actuelle sera effacée.')) return;
    localStorage.removeItem(SAVE_KEY);
    creation = {
      step: 0, ancestry: null, classChoice: null, background: null, alignment: null,
      baseStats: { FOR: 10, DEX: 10, CON: 10, INT: 10, SAG: 10, CHA: 10 },
      extraStats: { FOR: 0, DEX: 0, CON: 0, INT: 0, SAG: 0, CHA: 0 },
      pointsLeft: 10, skills: [], name: '', _statsReady: false
    };
    state = {
      apiKey: state.apiKey, phase: 'creation', character: null, history: [],
      location: 'Port-Cendres', conditions: [],
      quests: { active: [], completed: [] }, npcs: {}, contextSummary: ''
    };
    showScreen('creation');
    renderStep();
  };
}

// ============================================================
// INIT
// ============================================================
window.onerror = function(msg, src, line, col, err) {
  document.body.innerHTML = `<div style="background:#1a0a0a;color:#cc7777;padding:2rem;font-family:monospace;white-space:pre-wrap;font-size:.9rem">Erreur JavaScript :\n${msg}\n${err ? err.stack : ''}</div>`;
};

document.addEventListener('DOMContentLoaded', () => {
  try {
    setupEvents();

    // Config file pre-fill
    if (typeof CONFIG !== 'undefined' && CONFIG.apiKey) {
      state.apiKey   = CONFIG.apiKey;
      state.provider = CONFIG.provider || 'anthropic';
      state.orModel  = CONFIG.model    || 'google/gemini-2.0-flash-exp:free';
      if (state.provider === 'openrouter') $('tab-openrouter').click();
      if (hasSavedGame() && loadGameFromStorage() && state.phase === 'game' && state.character) {
        state.apiKey   = CONFIG.apiKey;
        state.provider = CONFIG.provider || 'anthropic';
        state.orModel  = CONFIG.model    || state.orModel;
        showScreen('game');
        updateSidebar();
        appendToJournal('<em>Partie chargée.</em>', 'system');
        renderChoices(['Reprendre l\'aventure…']);
      } else {
        state = { apiKey: CONFIG.apiKey, provider: state.provider, orModel: state.orModel,
                  phase: 'creation', character: null, history: [],
                  location: 'Port-Cendres', conditions: [],
                  quests: { active: [], completed: [] }, npcs: {}, contextSummary: '' };
        showScreen('creation');
        renderStep();
      }
      return;
    }

    // Session key pre-fill
    const sessionKey = sessionStorage.getItem('apiKey');
    if (sessionKey) $('api-key-input').value = sessionKey;
    const sessionProvider = sessionStorage.getItem('provider');
    if (sessionProvider === 'openrouter') $('tab-openrouter').click();

    if (hasSavedGame()) $('has-save-indicator').classList.remove('hidden');

    showScreen('api');
  } catch(e) {
    document.body.innerHTML = `<div style="background:#1a0a0a;color:#cc7777;padding:2rem;font-family:monospace;white-space:pre-wrap;font-size:.9rem">Erreur d'initialisation :\n${e.stack || e.message}</div>`;
  }
});
