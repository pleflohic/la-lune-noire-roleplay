# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A solo role-playing web game set in the dark fantasy universe of *Chroniques de la Lune Noire* and *Gobor Bay* (French comics by Ledroit & Ange), using the Pathfinder 2e rules system. The full design specification is in `jeu.txt`.

The application is a single-page HTML/CSS/JS app — no build step, no framework, no bundler. Open `index.html` directly in a browser to run it.

## Architecture

The app has three main areas:

- **Left sidebar** — live character sheet: HP, stats, inventory, active quests, NPC relations, XP/level
- **Central area** — scrollable narrative journal displaying the GM's responses
- **Bottom** — numbered choice buttons + free-text input for custom actions

### Anthropic API integration

The GM (game master) role is handled by the Anthropic API (`claude-sonnet-4-20250514`). The player enters their API key at startup; it is stored in `sessionStorage` only (never persisted to disk or sent anywhere else). All narrative, dice rolls, and NPC dialogue are generated via API calls on each player action.

The system prompt sent to the API must encode:
- The full game universe rules (tone, characters, lore)
- The current character sheet state
- The full conversation/journal history (or a summarized version to manage context length)
- Pathfinder 2e mechanics (dice format, conditions, action economy)

### Game state

All mutable game state lives in a single JS object updated after each API response:
- Character sheet (HP, level, XP, stats, skills, spells)
- Inventory (items, ammo, spell charges)
- Active/completed quests
- NPC relations (`Allié / Neutre / Hostile / Amoureux / Ennemi juré`)
- Durable consequences (dead NPCs stay dead, betrayed factions stay hostile)

### Dice roll display format

Dice rolls must appear inline in the narrative as:
```
[🎲 Compétence — d20+X = Y vs DD Z → Résultat]
```
Results use four tiers: Succès Critique / Succès / Échec / Échec Critique.

## Design

- Color palette: dark backgrounds, bordeaux, gold
- Fonts: Cinzel (headings/UI chrome) + Crimson Pro (narrative text)
- Tone: dark, mature, narrative — no modern humor, no fourth-wall breaks

## Key Characters (roleplay constraints)

- **Pilouface** — chaotic goblin, crude speech, only trusts after a physical challenge or a display of reckless courage; can become an ally (grants *Appel de la Horde* spell) or attack without warning
- **Wismeryl** — cold elf mage, minimal dialogue, silver-corrupted-black magic aura; tests intelligence and ethics before trusting; can teach unique spells if allied
- **Darkhood / Hel / Nekropotams** — antagonist forces from the Lune Noire lore; never played for laughs
