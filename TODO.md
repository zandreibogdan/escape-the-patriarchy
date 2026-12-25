# Escape the Patriarchy — open design decisions

## Audio and localization (revisit before production)

- [ ] Decide the original spoken language and intended accent/period for each character and historical world. English currently serves as temporary prototype audio.
- [ ] Decide whether each supported UI language receives localized voice-over, subtitles with original spoken audio, or both. Let players choose spoken audio and subtitle languages independently if practical.
- [ ] Plan localization keys for dialogue, UI, subtitles, and the NO! ability; avoid coupling translations to audio filenames or gameplay triggers. Include a documented fallback locale and avoid mixing languages unexpectedly.
- [ ] Establish per-locale voice asset manifests (dialogue ID, speaker, locale, subtitle key, audio asset, duration), optional audio packs, and a fallback when a recording is missing.
- [ ] Determine how translated lines of different lengths fit attack telegraphs and subtitle timing. Attack cues and input windows must remain independent of voice duration.
- [ ] Consider cultural and historical context, casting, age and delivery; review the comedic tone of the dialogue in each translation.
- [ ] Review the current music loop, character voice performances, relative effects/voices/music levels, accessibility, and whether repeated dialogue becomes tiresome. Test with actual listeners and iterate rather than treating the temporary recordings as final production assets.
- [ ] Decide whether NO! stays a signature sound across locales or is voiced in the selected audio language. Provide a visual cue even without audio.

## Difficulty and enemy progression

- [ ] Playtest pickup-triggered pressure stages and tune throw intervals, speeds, cues, health and cooldowns. Test a new player versus a player who uses dash and reflection effectively.
- [x] Implement the final escape phase after the third objective: a 1.35-second rising warning, standing/walking sprites, collision-aware pursuit, alternating movement/throwing, a direct NO! stun and protected exit area.
- [ ] Playtest the pursuit phase with different collectible orders and varying player skill. Tune the 62 px/s chase speed, contact damage, warning duration, throw recovery and exit safety radius; polish the mobile throw/rise animations if needed.
- [ ] Keep the seated attacker in the introductory level if pursuit proves too complex; introduce the mobile antagonist in a later level and use chase plus projectile phases in the eventual boss encounter.
- [x] Introduce predictive aimed throws and two-shot bursts with recovery after pickups, preserving pursuit/throw alternation and individual warnings.
- [ ] Human-test predictive aim/reticle clarity, burst warning readability, recovery length, and whether counterplay feels useful versus simply running. Do not add more attacks or increase speed until this is reviewed. See `docs/PLAYTEST.md`.
- [x] Align the held and released projectile at the same actual hand position; distinguish plate spin, single sock tumble and iron glide.
- [x] Add pickup-specific text dialogue and a chase line, plus two optional E-to-tip environmental traps.
- [ ] Human-test the visual hand release at normal speed (both facings, seated and running), readability of the single sock, and the usefulness of the 12-second spill window in different collectible orders. Tune trap placement, radius and slowdown rather than adding more traps prematurely.
- [ ] Move prototype English dialogue strings into locale resources and record matching voice lines once the language/voice strategy is settled. Review timing so the rising warning and subtitle remain legible together.
- [ ] Check the responsive layout and simultaneous steering, Dash, NO! and Tip on physical iOS and Android phones, including small portrait screens and landscape safe areas.
