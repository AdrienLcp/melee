# Accessibility: the obligations, and the level aimed at anyway

_Decided 2026-12-02, for the company rule #143: whether NIS2 and the
accessibility law apply is settled once per product and written down._

**Who publishes.** Melee is published by a private individual, free of
charge, with no account, no sale, no subscription and no advertising
(`apps/game/src/features/legal/legal-details.ts`). That is what every answer
below turns on.

**What does not apply, and why.**

- **The European Accessibility Act** (directive 2019/882, in force since
  28 June 2025) binds economic operators placing listed products or services
  on the market: e-commerce, banking, transport, e-books, electronic
  communications. A free game run by a person is neither an economic operator
  nor a listed service; even as a business, a micro-enterprise offering a
  service is exempt.
- **RGAA** (article 47 of law 2005-102 and its 2019 decree) binds public
  bodies and companies over 250 million euros of turnover. No accessibility
  statement or multi-year plan is therefore owed.
- **NIS2** (directive 2022/2555) binds medium and large entities of listed
  sectors. Melee is neither.

**The day this changes.** Any of these reopens the question: Melee sold or
paid for (a subscription, a paid pack, a licence to a venue), published by a
company rather than a person, or offered to a public body. Then the EAA's
service list and the micro-enterprise threshold are read again first.

**The level aimed at anyway: WCAG 2.2 AA.** Nothing obliges it, and the table
is the reason: a game played by a grandparent beside a child, on whatever
screen is at hand. What holds it today:

- every interactive element is a `react-aria-components` primitive, so
  keyboard, focus and screen-reader semantics come with it
  (`.claude/rules/design-system.md`);
- contrast is a test, not a review: 4.5:1 for text and 3:1 for what is not
  text, in both palettes (`tokens-contrast.test.ts`,
  `.claude/rules/sass-architecture.md`);
- Atkinson Hyperlegible Next is the reading face, chosen for legibility
  (`apps/game/DESIGN.md`);
- a reduced-motion preference collapses every motion token at once
  (`reduced-motion.css`, `.claude/rules/sass-architecture.md`), and nothing
  user-facing assumes the device (`.claude/CLAUDE.md`).

One known gap: the scenes under a running clock (`TimerShow`) move for the
whole round with no control to stop them, which 2.2.2 (_Pause, Stop, Hide_)
asks for past five seconds. A reduced-motion preference stills them.

No audit against the full WCAG list has been run. A gap a player reports is a
bug and fixed as one.
