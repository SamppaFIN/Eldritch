"""Season 4 fast-mode playtest: Monte Carlo over whole seasons of daily walks.

Rules under test are the proposal in RULES (all numbers are knobs). One walk = one Tale:
encounters paced by time+distance, a Shadow track (agenda) advanced per encounter and by
failures, an Act track advanced by clues, dice = 2 + attribute (success 5-6), clues reroll,
mythos cards bought with steps, sanity -> insanity at 0. Player AI is greedy but sensible.
"""
import json
import random
import statistics as st
import sys

RULES = dict(
    pace_min=3, pace_m=150, stride=0.75,
    stop_minute_p=0.12,              # traffic lights, looking at the phone
    sanity_base=6, insanity_end=5, overnight_heal=2, solo_loss=0.75,
    shadow_threshold=5, shadow_on_fail=1,
    acts=(2, 3, 4, 4, 4),
    mythos_cost=400, fast_mult=1.5,
    # encounter mix
    mix=dict(scene=0.55, monster=0.18, find=0.10, horror=0.12, gate=0.05),
    scene_diff2_p=0.35, horror_diff2_p=0.3,
    xp_per_attr=6, attr_cap=5, item_cap=3,
    kickoff=True, dice_base=2, act_heal=1, snap_per_day=1, press=True,
    monster_diff=2, gate_diff=2, outwalk_p=0.35,
    ramp=0.3, xp_escalate=4, shadow_escalate=0,
    horror_mode=False, horror_flip=3, horror_cap_walk=2, clean_acts=3, epilogue=False,
    alt_harder=False, pity_after=0,
)

SKILLS = ('R', 'T', 'V')  # rohkeus, tarkkaavaisuus, vakaus


def roll(n, rng, luck=0):
    face = 5 if luck == 0 else 4
    return sum(1 for _ in range(max(0, n)) if rng.randint(1, 6) >= face)


class Adventurer:
    def __init__(self, rng, build):
        self.attr = dict(zip(SKILLS, build))
        self.max_sanity = RULES['sanity_base'] + self.attr['V']
        self.sanity = self.max_sanity
        self.insanity = 0
        self.items = {}      # attr -> +dice (permanent)
        self.skills = 0      # one-shot +1 die cards
        self.spells = 0      # once per walk +2 dice, 1/3 chance costs 1 sanity
        self.steps = 0
        self.xp = 0
        self.madness = 0
        self.ended = False
        self.rng = rng
        self.snaps_today = 0
        self.levels = 0
        self.horror = 0
        self.horror_walk = 0

    def gain_horror(self):
        if self.horror_walk >= RULES['horror_cap_walk']:
            return
        self.horror_walk += 1
        self.horror += 1
        if self.horror >= RULES['horror_flip']:
            self.horror = 0
            self.insanity += 1
            self.madness += 1
            if self.insanity >= RULES['insanity_end']:
                self.ended = True

    def lose(self, n, solo=True):
        loss = n * (RULES['solo_loss'] if solo else 1)
        whole = int(loss)
        if self.rng.random() < loss - whole:
            whole += 1
        self.sanity -= whole
        snapped = 0
        while self.sanity <= 0 and not self.ended:
            if not RULES['horror_mode'] and self.snaps_today >= RULES['snap_per_day']:
                self.sanity = 1; break
            self.snaps_today += 1
            snapped += 1
            if RULES['horror_mode']:
                self.sanity += (self.max_sanity + 1) // 2
                self.gain_horror()
                continue
            self.insanity += 1
            self.madness += 1
            self.sanity += (self.max_sanity + 1) // 2
            if self.insanity >= RULES['insanity_end']:
                self.ended = True
        return snapped


def walk_encounters(minutes, rng):
    speed = rng.uniform(3.0, 5.5) * 1000 / 60  # m/min
    t_since, d_since, total_d, n = 0, 0.0, 0.0, 0
    first_done = False
    for _ in range(minutes):
        moving = rng.random() > RULES['stop_minute_p']
        d = speed * rng.uniform(0.8, 1.2) if moving else 0
        t_since += 1
        d_since += d
        total_d += d
        if RULES['kickoff'] and n == 0 and total_d >= 50 and t_since >= 1 and not first_done:
            n += 1; first_done = True; t_since, d_since = 0, 0.0; continue
        if t_since >= RULES['pace_min'] and d_since >= RULES['pace_m']:
            n += 1
            t_since, d_since = 0, 0.0
    return n, total_d, speed


def test(a, attr, diff, ctx, rng, important=False):
    """Returns (passed, decisions). Player commits cards when the odds are poor."""
    decisions = 0
    dice = RULES['dice_base'] + a.attr[attr] + a.items.get(attr, 0) - ctx['wound'].get(attr, 0)
    if RULES['pity_after'] and ctx.get('streak', 0) >= RULES['pity_after']:
        dice += 1
    p_pass_est = {1: 1 - (2 / 3) ** dice, 2: 1 - (2 / 3) ** dice - dice * (1 / 3) * (2 / 3) ** (dice - 1)}
    est = p_pass_est.get(diff, 0.3)
    if est < 0.6 and a.skills:
        a.skills -= 1; dice += 1; decisions += 1
    if (est < 0.5 or important) and a.spells and not ctx['spell_used']:
        ctx['spell_used'] = True; dice += 2; decisions += 1
        if rng.random() < 1 / 3:
            a.lose(1)
    cost = int(RULES['mythos_cost'] * RULES['fast_mult'])
    if est < 0.55 and a.steps >= cost:
        a.steps -= cost; dice += 2; ctx['shadow'] += 1; decisions += 1; ctx['mythos'] += 1
    s = roll(dice, rng)
    # clue reroll: spend clues only if short by one success (a real trade-off: clues = act progress)
    rerolls = 0
    while s < diff and s == diff - 1 and ctx['clues'] > 0 and rerolls < 1 and dice - s > 0:
        ctx['clues'] -= 1; decisions += 1; rerolls += 1
        s += 1 if rng.randint(1, 6) >= 5 else 0
    return s >= diff, decisions + 1  # +1: choosing the option is always a decision


def play_walk(a, minutes, rng, log, day=1, days=39):
    ramp = RULES['ramp'] * day / days
    n, dist, _ = walk_encounters(minutes, rng)

    a.steps += int(dist / RULES['stride'])
    a.snaps_today = 0
    a.horror_walk = 0
    ctx = dict(shadow=0, clues=0, wound={}, spell_used=False, mythos=0)
    presses = 0
    act_i, acts_done, agendas, passes, fails, decisions, streak, max_streak = 0, 0, 0, 0, 0, 0, 0, 0
    monster = 0
    snaps = 0
    for _ in range(n):
        if a.ended:
            break
        if monster:  # a follower attacks, unless outwalked this window (needs a brisk 3 min)
            if rng.random() < RULES['outwalk_p']:
                monster = 0
            else:
                snaps += a.lose(1)
        kind = rng.choices(list(RULES['mix']), weights=list(RULES['mix'].values()))[0]
        ok = None
        if kind == 'scene':
            diff = 2 if rng.random() < RULES['scene_diff2_p'] + ramp else 1
            options = rng.sample(SKILLS, rng.choice((2, 3)))
            if RULES['alt_harder']:
                def p(k, dd):
                    n_ = RULES['dice_base'] + a.attr[k] + a.items.get(k, 0) - ctx['wound'].get(k, 0)
                    q = 2 / 3
                    return 1 - sum(__import__('math').comb(n_, i) * (1 / 3) ** i * q ** (n_ - i) for i in range(dd)) if n_ > 0 else 0
                choices = [(options[0], diff)] + [(k, diff + 1) for k in options[1:]]
                attr, diff = max(choices, key=lambda c: p(*c))
            else:
                attr = max(options, key=lambda k: a.attr[k] + a.items.get(k, 0) - ctx['wound'].get(k, 0))
            ok, d = test(a, attr, diff, ctx, rng); decisions += d
            if ok:
                ctx['clues'] += diff
                if RULES['press']:
                    decisions += 1
                    if a.sanity > a.max_sanity // 2:
                        presses += 1
                        ok2, d2 = test(a, attr, 2, ctx, rng); decisions += d2 - 1
                        if ok2:
                            ctx['clues'] += 1
                            if rng.random() < 0.3: reward(a, rng)
                        else:
                            snaps += a.lose(1)
            else:
                if rng.random() < 0.5:
                    snaps += a.lose(1)
                else:
                    ctx['wound'][attr] = 1
                ctx['shadow'] += RULES['shadow_on_fail']
        elif kind == 'monster':
            ok, d = test(a, 'R', RULES['monster_diff'] + (1 if rng.random() < ramp else 0), ctx, rng, important=True); decisions += d
            if ok:
                ctx['clues'] += 1
            else:
                monster = 1; snaps += a.lose(1)
        elif kind == 'horror':
            diff = 2 if rng.random() < RULES['horror_diff2_p'] + ramp else 1
            ok, d = test(a, 'V', diff, ctx, rng); decisions += d
            if not ok:
                snaps += a.lose(2); ctx['shadow'] += RULES['shadow_on_fail']
        elif kind == 'gate':
            ok, d = test(a, 'T', RULES['gate_diff'], ctx, rng, important=True); decisions += d
            if ok:
                ctx['clues'] += 2; reward(a, rng)
            else:
                snaps += a.lose(2); ctx['shadow'] += 1
        else:  # find
            decisions += 1; reward(a, rng)
            ok = True
        if ok is not None:
            passes += ok; fails += (not ok)
            streak = 0 if ok else streak + 1
            ctx['streak'] = streak
            max_streak = max(max_streak, streak)
        ctx['shadow'] += 1
        thr = RULES['shadow_threshold'] + RULES['shadow_escalate'] * agendas
        if ctx['shadow'] >= thr:
            ctx['shadow'] -= thr; agendas += 1
            snaps += a.lose(1); monster = 1
        need = RULES['acts'][min(act_i, len(RULES['acts']) - 1)]
        if ctx['clues'] >= need:
            ctx['clues'] -= need; act_i += 1; acts_done += 1; a.xp += 1; reward(a, rng)
            a.sanity = min(a.max_sanity, a.sanity + RULES['act_heal'])
    if RULES['epilogue'] and not a.ended:
        n += 1; decisions += 1  # the closing card: no test, no Shadow — the tale is told
        if acts_done:
            reward(a, rng)
        else:
            a.xp += 1
    if RULES['horror_mode'] and not a.ended:
        if agendas > acts_done:
            a.gain_horror()
        elif acts_done >= RULES['clean_acts'] and a.horror > 0:
            a.horror -= 1
    level_up(a)
    a.sanity = min(a.max_sanity, a.sanity + RULES['overnight_heal'])
    log.append(dict(day=day, minutes=minutes, enc=n, steps=int(dist / RULES['stride']), acts=acts_done, agendas=agendas,
                    passes=passes, fails=fails, decisions=decisions, max_streak=max_streak,
                    mythos=ctx['mythos'], snaps=snaps, presses=presses, shadow_won=agendas > acts_done, sanity_end=a.sanity, ended=a.ended))


def reward(a, rng):
    r = rng.random()
    if r < 0.4:
        a.skills = min(a.skills + 1, 4)
    elif r < 0.7 and sum(a.items.values()) < RULES['item_cap']:
        k = rng.choice(SKILLS); a.items[k] = a.items.get(k, 0) + 1
    elif r < 0.85:
        a.spells = min(a.spells + 1, 2)
    else:
        a.sanity = min(a.max_sanity, a.sanity + 1)


def level_up(a):
    while a.xp >= RULES['xp_per_attr'] + RULES['xp_escalate'] * a.levels:
        a.xp -= RULES['xp_per_attr'] + RULES['xp_escalate'] * a.levels
        a.levels += 1
        k = min((k for k in SKILLS if a.attr[k] < RULES['attr_cap']), key=lambda k: a.attr[k], default=None)
        if k is None:
            return
        a.attr[k] += 1
        if k == 'V':
            a.max_sanity += 1


def season(days, minutes_fn, rng, build=(2, 2, 2)):
    a = Adventurer(rng, build)
    log = []
    first_madness = None
    for day in range(1, days + 1):
        m = minutes_fn(rng)
        if m:
            play_walk(a, m, rng, log, day, days)
            if first_madness is None and a.madness:
                first_madness = day
        if a.ended:
            return log, a, first_madness, day
    return log, a, first_madness, None


def summarize(label, runs, days):
    walks = [w for log, *_ in runs for w in log]
    enc = [w['enc'] for w in walks]
    tests = sum(w['passes'] + w['fails'] for w in walks)
    out = dict(
        label=label,
        walks=len(walks),
        enc_mean=round(st.mean(enc), 2),
        enc_min=min(enc),
        p12_under3=round(sum(1 for w in walks if w['minutes'] == 12 and w['enc'] < 3) / max(1, sum(1 for w in walks if w['minutes'] == 12)), 4),
        p30_under8=round(sum(1 for w in walks if w['minutes'] == 30 and w['enc'] < 8) / max(1, sum(1 for w in walks if w['minutes'] == 30)), 4),
        pass_week1=round(sum(w['passes'] for w in walks if w['day'] <= 7) / max(1, sum(w['passes'] + w['fails'] for w in walks if w['day'] <= 7)), 3),
        pass_week5=round(sum(w['passes'] for w in walks if w['day'] >= 29) / max(1, sum(w['passes'] + w['fails'] for w in walks if w['day'] >= 29)), 3),
        pass_rate=round(sum(w['passes'] for w in walks) / tests, 3),
        decisions_per_enc=round(sum(w['decisions'] for w in walks) / max(1, sum(enc)), 2),
        acts_per_walk=round(st.mean(w['acts'] for w in walks), 2),
        p_zero_acts=round(sum(1 for w in walks if w['acts'] == 0) / len(walks), 3),
        agendas_per_walk=round(st.mean(w['agendas'] for w in walks), 2),
        mythos_per_walk=round(st.mean(w['mythos'] for w in walks), 2),
        p_streak4=round(sum(1 for w in walks if w['max_streak'] >= 4) / len(walks), 3),
        snaps_per_walk=round(st.mean(w['snaps'] for w in walks), 3),
        p_shadow_won=round(sum(1 for w in walks if w['shadow_won']) / len(walks), 3),
        p_mind_broke=round(sum(1 for w in walks if w['snaps']) / len(walks), 3),
        presses_per_walk=round(st.mean(w['presses'] for w in walks), 2),
        first_madness_day_median=st.median([f for _, _, f, _ in runs if f] or [0]),
        p_story_ended=round(sum(1 for *_, e in runs if e) / len(runs), 3),
        story_end_day_median=st.median([e for *_, e in runs if e] or [0]),
        insanity_end_mean=round(st.mean(a.insanity for _, a, _, _ in runs), 2),
        attrs_end_mean=round(st.mean(sum(a.attr.values()) for _, a, _, _ in runs), 2),
    )
    return out


def main(overrides=None, n=2000, days=39, seed=7):
    if overrides:
        RULES.update(overrides)
    rng = random.Random(seed)
    scenarios = {
        'daily 12 min': lambda r: 12,
        'daily 30 min': lambda r: 30,
        'mixed (5/7 days, 12-30 min)': lambda r: r.choice((12, 15, 20, 30)) if r.random() < 5 / 7 else 0,
    }
    return [summarize(k, [season(days, f, rng) for _ in range(n)], days) for k, f in scenarios.items()]


if __name__ == '__main__':
    ov = json.loads(sys.argv[1]) if len(sys.argv) > 1 else None
    for row in main(ov):
        print(json.dumps(row, ensure_ascii=False))
