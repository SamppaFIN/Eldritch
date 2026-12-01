# Season 4 — The Call of the Aurora: story bible and first card batch (BRDC-LORE-001)

Data, not a feature (`claude.md` §6 rule 6): this fills the card mechanics of
[`files/SEASON4-RULES.md`](../../files/SEASON4-RULES.md) once `BRDC-HAND-001` is done.
Written 2026-12-01 on Infinite's brief: *a Lovecraft story with Pratchett humour, and
something real to learn while you walk.* Continues the voice of
[`fuming-lake.md`](fuming-lake.md) and reuses its cast.

---

## Voice

**Cosmic horror played straight underneath, bureaucracy on top.** The universe is vast,
indifferent and running a queue. The gods are not evil; they are a municipal office with
opening hours nobody has read. The humour is in people — and gods — behaving like people.

- **Style, never text.** Pratchett is the register (wry narrator, deadpan understatement,
  one footnote per card), not a source: no Discworld names, characters or lines.
- **Lovecraft's own published creations are free to use** — he died in 1937, so in the EU
  his work has been public domain since 2008. Nothing from Fantasy Flight / Asmodee:
  no names, characters, card text or art (`BRDC-S4-000` §6).
- **Never laugh at the player.** The joke is on Management, the sky and the paperwork.
- **Card budget:** main text ≤ 45 words, footnote ≤ 20, *True thing* ≤ 30.

## The learning layer — *True thing*

Every card carries one real, checkable fact, shown **on the result side after the test**,
so the card read while walking stays short. Rules:

1. Fiction is never dressed as fact. The second statue in the lake is story; the 1882
   light bulbs are history. Only the second kind goes in *True thing*.
2. Each fact has a source in the table at the end. No source, no fact.
3. A fact connects to the scene — the joke points at it, the fact lands it.

---

## The story

### Premise

Winter came, and the aurora came down with it — all the way down, to the height of the
streetlights over Härmälä. It is not weather. **It is a queue.**

Everyone who ever looked up at the northern lights was, it turns out, taking a number.
Management — the Elder Gods who sign their maps and apologise for nothing — have opened a
**Department of Northern Lights** in the old Härmälä airport terminal, which closed in
1979 but was never informed. Now the numbers are being called, one a night, in a voice
that has never needed a microphone:

> ***Now serving: 1882.***

1882 is the year Tampere switched on the first electric lights in the Nordic countries,
and people stopped looking up. The queue has been waiting ever since. It is not angry.
It is *patient*, which is worse.

### Cast

| Who | What they are | Use |
|---|---|---|
| **Management** | The Elder Gods as a municipal office. Signs everything, reads nothing. | Memos, signs, the season's antagonist voice |
| **Tuulikki Vaara** | *Acting Deputy Under-Clerk of the Northern Lights (temporary, since 1936).* Human, probably. The only being in the building who reads the forms. Took the job the year the airport opened and was never told it ended. | Quest-giver, ally, the season's heart |
| **The Boy With the Propeller** | The statue (`fuming-lake.md`). Wants to fly up and close the window — or take a number himself. | The tale's moral question |
| **The Second Statue** | In the lake, facing the first, propeller turning (`mystery.ts`). Has been in the queue longest. | Late-season reveal |
| **Cornelius** | Professional hermit, now on his *winter range*. Talks to snowdrifts ("terrible listeners, but they never interrupt"). | Hints, comic relief, a spell or two |
| **Grug** | The troll. The bridge has frozen; philosophy has become slippery. | Monster you can out-argue in winter |
| **The Drowned Choir** | Sings in Pyhäjärvi (`CHOIR-001`). This season they sing the numbers. | Horror cards, the sound design |
| **Number 1882** | A ticket stub that is warm, sentient and desperate to be called. | Recurring item and running joke |
| **The Clerk Beyond the Lights** | The season's Ancient One. Not a monster: *the counter itself.* | The Reckoning |

### The six callings

Every walker is someone the town already half-knows. Four of them are the people the old
season's investigators left behind; two are new. Each calling takes one of the four
board-game roles (seeker, explorer, guardian, mystic, survivor, rogue) under its own name
and lore. Rules: `packages/core/src/cards/classes.ts`.

| Calling | Role | Courage / Attention / Composure | Why they walk |
|---|---|---|---|
| **The Librarian** | seeker | 1 / 4 / 1 | Learned from Agnes Lowe that the terrible thing is always in the footnote. A book is always overdue somewhere. |
| **The Surveyor** | explorer | 2 / 3 / 1 | Carries Tobias Wren's measurements of a lake that grows a metre every spring, and his doubts. |
| **The Dockworker** | guardian | 4 / 1 / 1 | Was on Mara Quill's barge when a crate answered back. Kept the crowbar. Has not slept properly since. |
| **The Medium** | mystic | 1 / 2 / 3 | Sat at Elias Dunmore's table the night the fake séance rapped back. The other side remembers them. |
| **The Night Watchman** | survivor | 2 / 2 / 2 | Walked the factory yards until the mills closed, and kept walking them. Something has to. |
| **The Smuggler** | rogue | 3 / 2 / 1 | Moved things across Pyhäjärvi that did not want to be moved. The Department of Northern Lights has a file. |

### The season in five chapters

The chapters follow the Doom track; the Mythos headline of the dawn announces each turn.

1. **The Numbers** (Doom 0–2). Ticket stubs in the snow. Agnes Lowe, the librarian,
   notices the Ferryman's Ledger (`mystery.ts`) is not a list of crossings — it is the queue.
2. **The Terminal** (Doom 3–5). Tuulikki Vaara opens the Department's door for the first
   time in 47 years. Forms. So many forms. Somewhere a rubber stamp is breathing.
3. **The Frozen Windows** (Doom 6–8). The season's gates open frozen (`WINTER-001`). They
   are service windows. Each one that thaws opens for business.
4. **The Choir Counts Aloud** (Doom 9–11). The Drowned Choir sings the numbers. Its
   frequencies come from a memo Management swears is ancient. (It is from the 1970s.)
5. **The Last Number** (Doom 12–13 → the Reckoning). The Clerk wakes to call the final
   number: everyone's. It cannot be fought. It can be **filed against**: every realm signs
   one complaint, in triplicate, and the town takes a number together — and does not show up.
   A quiet lake means the complaint was upheld. A risen one means it was *noted*.

---

## First batch

> **The card bank now lives in code** (`packages/core/src/cards/content/`, 124 cards,
> 2026-12-01). This section keeps the first drafts; when the two differ, the code wins.

Tone zones from `BRDC-ROUTESEED-001`: arctic, northern, temperate, tropical, southern.
Attributes: **Courage**, **Attention**, **Composure**. The first option tests the card's
own attribute; the others need one more success (`SEASON4-RULES.md` §3).

### Preludes (one per zone)

**The Sky Takes Numbers** · northern
The aurora hangs at the height of the streetlights. A ticket machine you have walked past
a thousand times is humming. It has printed one ticket, and the ticket has your name on it.
*Act 2 · Shadow 6.*
¹ *Management regrets any inconvenience. Management has never once regretted anything.*
**True thing:** Aurora green is oxygen glowing roughly 100–250 km up, at 557.7 nm. The rarer
red comes from oxygen higher still.

**Twenty-Four Hours of Dusk** · arctic
The sun has not risen for weeks and the queue is very long here. Someone has brought a
thermos. Someone else has brought a folding chair, and the look of a person who has done
this before. *Act 2 · Shadow 6.*
**True thing:** Above the Arctic Circle the sun stays below the horizon at midwinter — the polar
night — and the aurora oval lies overhead.

**The Southern Branch Office** · southern
There is an aurora here too, the *aurora australis*, and it has its own office, its own
forms and a strong opinion about the northern one. *Act 2 · Shadow 6.*
**True thing:** The southern lights mirror the northern ones: the same solar wind, guided by
Earth's magnetic field to both poles.

**The Lights Were Misplaced** · tropical
No aurora reaches this far, so Management has sent a printed one, slightly crooked, with a
sticker: *DISPLAY ONLY.* It is somehow still watching you. *Act 2 · Shadow 5.*
**True thing:** Auroras seldom reach the tropics; the great storm of 1859 was one of the rare
times they did.

**Weather Permitting** · temperate
A notice on the bus shelter: *The Northern Lights will be visible tonight, weather permitting.
Weather does not permit.* Underneath, in smaller letters: *Take a number anyway.*
*Act 2 · Shadow 6.*
**True thing:** Strong geomagnetic storms push the aurora oval south; then it can be seen
over much of Europe.

### Scenes

**The Ticket Stub** · northern · Attention 1
A paper ticket lies in the snow, still warm. It reads *1882*. Above the airfield a voice
that has never needed a microphone says: *Now serving.*
Pass: the small print says *Non-transferable. Valid until the sky closes.* +1 clue.
¹ *There is always small print. Even the universe has a legal department; it is just further away.*
**True thing:** On 15 March 1882 Finlayson's Plevna hall in Tampere switched on Edison's
bulbs — the first electric lights in the Nordic countries.

**The Terminal That Was Not Told** · northern · Composure 1
The old airport terminal has its lights on. A departures board flickers: every flight is
*DELAYED (SINCE 1979)*. A woman behind the desk looks up and says, *Finally.*
Pass: Tuulikki Vaara stamps your hand. It does not wash off. +1 clue.
**True thing:** Härmälä airport served Tampere from 1936 until 1979, when Tampere–Pirkkala
Airport opened and replaced it.

**Eighteen Metres of Opinion** · northern · Courage 2
Tammerkoski is not frozen. It never is. It is shouting at you from eighteen metres of drop,
and the words sound like your number.
Pass: you shout back, louder. The rapids, offended, go quiet. +2 clues.
¹ *Water has opinions. Fast water has them loudly.*
**True thing:** Tammerkoski drops 18 metres from Lake Näsijärvi to Lake Pyhäjärvi. Its power
is why Tampere's mills were built on its banks.

**The Ridge That Remembers Ice** · northern · Attention 1
On Pyynikki, the gravel under the snow is warm and humming. The ridge remembers being
underneath a kilometre of ice, and it did not enjoy it.
Pass: you find a stone that is older than the word *old*. +1 clue.
**True thing:** Pyynikki is called the tallest longitudinal esker in the world: 160 m above
sea level, 80 m above Pyhäjärvi. Ice-age meltwater laid it down.

**Paper That Writes Back** · northern · Attention 2
At the Frenckell mill a sheet of paper slides under your door. It is a form. It is already
filled in. The handwriting is yours, from next Tuesday.
Pass: you tick *None of the above*. The form, unused to this, folds itself into a swan. +2 clues.
**True thing:** Frenckell in Tampere ran Finland's first paper machine, in 1843.

**The Factory With No Letter** · northern · Composure 2
The Finlayson chimney is breathing again on a cold morning. Nothing beneath it is burning.
It never got the letter saying the mill had stopped.
Pass: you write it the letter. The chimney sighs a long, grateful plume. +1 clue.
**True thing:** Scotsman James Finlayson founded the cotton mill on Tammerkoski's bank in
1820; its 1837 building was Finland's first modern factory building.

**The Sunflower Arithmetic** · temperate · Attention 1
A frozen sunflower in an allotment turns its head to follow you. Its seeds spiral in an
order that makes your teeth itch.
Pass: you count the spiral and it stops turning, embarrassed to be understood. +1 clue.
**True thing:** Sunflower seeds sit at the golden angle, about 137.5° apart. That packs the
most seeds with the fewest gaps.

**The Number That Was Called** · any · Courage 2
A man in a long coat stands under a streetlight, holding a ticket. He has just been called.
He looks up, smiles like someone hearing their own name, and is not there any more.
Fail: −2 Mind. Pass: you saw his number. Yours is higher. +1 clue.

**Wrong Colour** · arctic · Composure 2
The aurora has a colour in it that is not green, not red, not anything you have a word for.
It is the colour that never got assigned a wavelength, and it would like one.
Fail: −2 Mind. Pass: +2 clues.
¹ *Lovecraft wrote about a colour out of space in 1927. It is still looking for a form to fill in.*
**True thing:** "The Colour Out of Space" was first published in 1927. Lovecraft's work has
been public domain in the EU since 2008.

**The Queue Has Rules** · any · Attention 1
A sign at the edge of the light: *NO PUSHING. NO SCREAMING. NO ASCENDING WITHOUT A STAMP.*
Someone has added in pencil: *no hope either, sorry.*
Pass: you find the one rule nobody wrote down, and keep it. +1 clue.

### Monsters (Followers)

**Grug on the Ice** · Courage 2 · or walk away
The troll's bridge has frozen and his philosophy has become slippery. *If a number is never
called,* he asks, *was it ever a queue?* He will follow you until you have an answer.
¹ *Grug has read everything. He just does not agree with any of it.*

**The Stamp That Breathes** · Courage 2 · or walk away
A rubber stamp the size of a dog, inked in a colour that has no wavelength. It stamps
whatever is in front of it. It is right behind you.

**The Patient One** · Courage 2 · or walk away
It does not chase. It waits exactly one queue-length behind you, wherever you go, and it is
very good at waiting.

**The Ticket Machine** · Courage 2 · or walk away
It has learned to walk. It prints a number with every step and every number is yours.

### Items

**Number 1882** · +1 die to Attention
A warm ticket stub that wants, more than anything, to be called. It hums when you are near
something important, and sulks when you are not.
**True thing:** 1882 is the year Finlayson's Plevna hall lit Edison's bulbs.

**Tuulikki's Stamp** · +1 die to Composure
*APPROVED (PROVISIONALLY).* Stamped on the back of your hand, it makes most things in the
building take you seriously. It does not wash off. It may not be meant to.

**A Thermos of Something Hot** · +1 die to Courage
Found in the arctic queue, still full. Nobody knows whose it is. Nobody has asked, because
asking would mean admitting it could run out.

**The Surveyor's Theodolite** · +1 die to Attention
Tobias Wren's, left at the shoreline. It points at things that are not there yet, which is
more useful than it sounds.

### Skills

**Counting Steps** · once: +1 die
A thousand steps and the number holds. When the number holds, the mind holds.

**Reading the Small Print** · once: +1 die
Agnes Lowe's lesson: the terrible thing is always in the footnote, in a smaller font.

**Standing in Line** · once: +1 die
You can stand in a queue in perfect silence until the queue gives up first.

### Spells

**The Complaint in Triplicate** · +2 dice, price revealed when cast
Fill it in once, copy it twice, sign all three. Management is bound by its own forms.
Price: one copy is filed against *you*.

**Cornelius's Snow-Word** · +2 dice, price revealed when cast
A word the snowdrifts taught him. Said aloud, it makes the world hold still for a breath.
Price: the snowdrifts now expect you to visit.

**The Choir's Ladder** · +2 dice, price revealed when cast
Hum the Drowned Choir's numbers from the lowest to the highest and the ice listens.
**True thing:** The "Solfeggio frequencies" (174–963 Hz) come from 1970s numerology, not
from medieval monks; there is no evidence of their claimed healing effects.

### Madness (secret goals)

**The Turning Compass** — North is now wherever you have not walked. *Goal: tomorrow, walk a
route you have never walked.*

**Taking a Number** — You have one. You do not know what it is. *Goal: stand still for one
minute under a streetlight, and do not look up.*

**The Second Opinion** — The statue in the lake has started to agree with you. *Goal: walk
past the Statue of the Boy and do not say anything to it. Out loud.*

### Anchors (deeper stories)

> **In code since 2026-12-01:** `packages/core/src/cards/content/anchors.ts`, 19 cards, one
> for every fixed place on the map: the 15 sites of the Fuming Lake and the airfield, the
> fishing village and the three chimneys. Each is the *next chapter* of the deck card set
> in the same place (the deck's Boy counts; at the statue, he asks you what to do). The two
> shrines mend instead of testing: the sauna gives Mind back, the bench returns a horror card.

**The Statue of the Boy** — He holds the propeller a little higher this winter. If you
listen, he is counting under his breath, and he is very close to his own number.

**The Fuming Lake** — Frozen, but only on top. Underneath, the Second Statue's propeller
has cut a perfect circle in the ice, which no one has drilled.

**Finlayson Chimney** — It never got the letter. This season it has started writing back.

**The Airfield** — The runway lights come on at 1882 o'clock, which is not a time, which
is the point.

**Pyynikki** — From the top, on a clear night, you can see the whole queue: a line of
people, some living, waiting all the way to the edge of the light.

### Epilogues

**Home Again** — The tale is told. The streetlights look ordinary, which is suspicious, but
you will take it. *Tomorrow's headline: a fisherman's boat comes back empty.*

**The Number Moved Up** — You did not win tonight, but you were not called either. In the
morning your ticket says a slightly higher number. Tuulikki calls that *progress.*

---

## Sources for *True thing*

| Fact | Source |
|---|---|
| Plevna, 15 March 1882, Edison bulbs, first electric light in the Nordic countries; Finlayson founded 1820 | [Finlayson (company), Wikiwand](https://mobileapps.wikiwand.com/en/Finlayson_(company)) |
| Finland's first modern factory building 1837; Frenckell's first paper machine 1843; Tampere founded 1779 | [City of Tampere: History of Tampere](https://www.tampere.fi/en/information-on-tampere/history-tampere) |
| Härmälä airport 1936–1979, replaced by Tampere–Pirkkala | [Tampere–Pirkkala Airport, Wikipedia](https://en.wikipedia.org/wiki/Tampere%E2%80%93Pirkkala_Airport) |
| Tammerkoski 18 m drop, power for industry | [Tammerkoski, Wikipedia](https://en.wikipedia.org/wiki/Tammerkoski) |
| Pyynikki: tallest longitudinal esker, 160 m asl, 80 m above Pyhäjärvi | [Pyynikki Esker, Wikipedia](https://en.wikipedia.org/wiki/Pyynikinharju) |
| Lovecraft died 1937 | [Techdirt: The Confusing Case of Lovecraft's Copyrights](https://www.techdirt.com/2011/07/14/confusing-case-lovecrafts-copyrights/) |
| Fresh snow is 90–95 % trapped air; snow insulates the ground | [NSIDC: Why snow matters](https://nsidc.org/learn/parts-cryosphere/snow/why-snow-matters) |
| Fastest CMEs reach Earth in 15–18 hours, slower ones in several days | [NOAA SWPC: Coronal mass ejections](https://www.spaceweather.gov/phenomena/coronal-mass-ejections) |
| Ice fishing free under everyone's rights, except rapids and streams important for migratory fish | [vesi.fi: Fishing and everyone's rights](https://www.vesi.fi/en/water-topics/fishing-and-everyones-rights/) |
| Everyone's rights: walk, ski, stay almost anywhere in nature without harm | [luontoon.fi: Everyman's rights](https://www.luontoon.fi/en/articles/everymans-rights) |
| Tampella = Tampereen Pellava- ja Rautateollisuus, 1861 merger of a linen mill and a foundry; built locomotives | [Tampella, Wikipedia](https://en.wikipedia.org/wiki/Tampella) |
| About 3.3 million saunas in Finland | [finland.fi](https://finland.fi/?fact=16806) |
| Finnish sauna culture on UNESCO's intangible heritage list, 2020 | [UNESCO](https://ich.unesco.org/en/RL/sauna-culture-01596) |
| Water is densest near 4 °C; the bottom of a frozen lake stays near it | [Britannica: When is water the most dense?](https://www.britannica.com/question/When-is-water-the-most-dense) |
| Sound: about 1,480 m/s in water, 343 m/s in air | [OpenStax University Physics 17.2](https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound) |
| Aircraft VHF airband 118–137 MHz | [Airband, Wikipedia](https://en.wikipedia.org/wiki/Airband) |
| A windsock points downwind | [Windsock, Wikipedia](https://en.wikipedia.org/wiki/Windsock) |
| Runway number = magnetic heading ÷ 10 | [Runway, Wikipedia](https://en.wikipedia.org/wiki/Runway) |
| Bridges ice before roads: they lose heat from above and below | [UW–Madison SSEC: Why do bridges ice before the road?](https://wxguys.ssec.wisc.edu/?p=124) |
| Solfeggio frequencies: 1970s, Puleo, no evidence for health claims | [Science Feedback, 2022](https://science.feedback.org/review/no-evidence-support-claim-solfeggio-frequencies-remove-toxins-from-body/) |

**Still to source before shipping** (general knowledge, not yet checked against a citation):
aurora colours and heights (557.7 nm, 100–250 km); polar night; southern lights mechanism;
the 1859 storm reaching the tropics; geomagnetic storms moving the oval south; the golden
angle in sunflowers; "The Colour Out of Space" published 1927; EU life + 70 → public domain 2008;
*löyly* as the word for sauna steam; *lentokone* = flying machine (lentää + kone).
