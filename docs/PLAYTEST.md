# Good Morning, Darling — playtest round 1

## Objective

Confirm that the first kitchen level teaches movement and dodging, escalates as each item is found, and remains fair while the husband pursues the heroine. This is a prototype balance pass, not a human research result.

## Automated baseline

`tests/unit/balance.test.ts` uses a deterministic breadth-first maze route for each of the six pickup permutations. Each is simulated twice: movement alone, and movement with NO activated for an approaching projectile within 38 logical pixels plus E on nearby sacks after opening the exit. It makes no deliberate dodges or use of dash and does not model human reaction time, navigation errors, or hesitation.

| Pickup order | Movement only (hearts) | Reactive NO / E (hearts) | Time (s) |
|---|---:|---:|---:|
| Diploma → passbook → keys | 3 | 3 | 12.3 |
| Diploma → keys → passbook | 2 | 2 | 16.6 |
| Passbook → diploma → keys | 2 | 3 | 15.5 |
| Passbook → keys → diploma | 2 | 2 | 17.7 |
| Keys → diploma → passbook | 1 | 1 | 20.1 |
| Keys → passbook → diploma | 1 | 1 | 18.0 |

All 12 simulated runs reached victory. A stationary heroine can still lose. These timings represent efficient paths, not expected first-time player completion times. Reactive counters only improved one route in this simple policy. The value of dash, intentional reflection, and spills under actual player behaviour still needs testing.

## Human sessions (not yet run)

Open `Play.html` or `npm run dev`. Play without reading the route above first.

1. First attempt: discover the maze naturally; use the controls as needed.
2. Second attempt: choose a different pickup order and try to reflect at least one projectile.
3. Third attempt: try the spill interaction during the pursuit and intentionally wait for a double throw. Look for an opportunity to dash between attacks.

Record each attempt:

| Metric | Attempt 1 | Attempt 2 | Attempt 3 |
|---|---|---|---|
| Pickup order | | | |
| Victory or defeat | | | |
| Hearts remaining | | | |
| Approximate completion time | | | |
| Most frustrating moment | | | |
| Did warnings feel clear? | | | |

Questions to ask after the sessions:

- Did you understand what to do within ten seconds?
- Did you notice the floor target and understand what it meant?
- Was each shot in the burst avoidable, or did the follow-up feel unfair?
- Did the difficulty increase clearly as objectives were collected?
- Did dash, NO or the sacks feel worth using?
- Did the antagonist getting up feel threatening, funny, or both?
- Was the exit obvious after all three items were collected?
- Rate challenge and enjoyment separately from 1–10.

## Next decision

Use the feedback to adjust the warning duration, predicted distance, burst gap/recovery, trap placement and chase speed. Avoid adding another level or attack pattern until the current mechanics are readable. The shortest route being clearable with movement alone is acceptable for an introductory level; confirm that using abilities is satisfying rather than mandatory.

## First human feedback
Enjoyment 6-7/10. Difficulty escalation was noticeable, attack warnings readable and pursuit sufficiently threatening. The targeting circle and anger mark cluttered the scene. The spill appeared too early and was hard to recognize. Vertical movement looked faster. Next check on real phones in both orientations, including simultaneous steering and actions, interaction reach, visibility and portrait HUD readability.
