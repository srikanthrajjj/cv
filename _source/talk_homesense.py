"""The pictures for the HomeSense talk. The words and cues are in talk_homesense.json, the styles in assets/talk-homesense.css.

Everything here is on the page already: the phone, its screens and the floor plan that assets/homesense.js draws and plays. That script doesn't run
in the talk, so the same markup is written out here, with the site's own styles for it (.hx-... in site.css). The icons, the rooms, the furniture and
the lists are read out of the script, and own() stops the build when a text here is no longer in it.

A picture is laid out on a sheet of 96 by 66 units (--hs-u in the css), on a phone on one of 90 units wide and as tall as it needs. at() says where a thing stands on both.
What changes while he talks follows from the classes that talk.js sets from "lit" (is-lit--name), and nothing else."""
import json, math, pathlib, random, re

JS = (pathlib.Path(__file__).resolve().parent.parent / "assets/homesense.js").read_text(encoding="utf-8").replace("\\'", "'")


def own(text):
    """A text from the app. If it changes in homesense.js, it has to change here."""
    assert text in JS, f'"{text}" is not in assets/homesense.js any more. Change it in talk_homesense.py too.'
    return text


def literal(name):
    return json.loads(re.search(rf"var {name} = (\[.*?\]);\n", JS, re.S).group(1).replace("'", '"'))


SHAPES = dict(re.findall(r"^    (\w+): '(<[^']+)'", JS, re.M))
ROOMS = [dict(id=i, name=n, x=int(x), y=int(y), w=int(w), h=int(h), at=(int(a), int(c)) if a else None, dev=d, icon=k, bars=q) for i, n, x, y, w, h, a, c, d, k, q in
         re.findall(r"\{ id: '(\w+)', name: '([^']+)', x: (\d+), y: (\d+), w: (\d+), h: (\d+), at: (?:\[(\d+), (\d+)\]|null), dev: '([^']+)', icon: '(\w+)', bars: (\d) \}", JS)]
BY = {r["id"]: r for r in ROOMS}
FURNITURE = "".join(re.findall(r"'([^']*)'", re.search(r"var FURNITURE = (.*?);", JS, re.S).group(1)))
WALLS = re.search(r'class="hx-walls" d="([^"]+)"', JS).group(1)
LEVELS, MOVES, DAYS = literal("LEVELS"), literal("MOVES"), literal("DAYS")
assert len(ROOMS) == 5 and len(LEVELS) == 5 and len(MOVES) == 4
made = iter(range(1, 999))


# ---------------------------------------------------------------- the same small parts as in the script

def icon(n):
    return f'<svg class="hx-i" viewBox="0 0 24 24" aria-hidden="true">{SHAPES[n]}</svg>'


def the(room):
    return "the " + BY[room]["name"].lower()


def top(title, back=False):
    return f'<div class="hx-top">{f"""<span class="hx-back">{icon("back")}</span>""" if back else ""}<p class="hx-t">{title}</p></div>'


def row(i, name, sub, end="", cls="", style=""):
    return f'<div class="hx-row {cls}"{f""" style="{style}" """ if style else ""}>{icon(i)}<span><b>{name}</b>{sub}</span>{end}</div>'


def button(text, cls=""):
    return f'<div class="hx-btn {cls}">{own(text)}</div>'


def log(entries):
    return "".join(row(BY[e[0]]["icon"], BY[e[0]]["name"], e[1], f"<time>{e[2]}</time>", "is-new" if len(e) > 3 else "") for e in entries)


def rows(inner, cls=""):
    return f'<div class="hx-rows {cls}">{inner}</div>'


# The signal. The same wave as in the script, drawn along a straight line of 143 with the height it has when somebody is right there. The css makes it
# small for a quiet home (--hot) and lets it run, from one of these sixteen drawings to the next.
LINE, STEPS, TALL = 143, 42, 7.4


def wave(turn):
    pts = []
    for i in range(STEPS + 1):
        k = i / STEPS
        w = TALL * math.sin(math.pi * k) * (math.sin(k * LINE * 0.19 - turn) + 0.5 * math.sin(k * LINE * 0.43 + 2 * turn))
        pts.append(f"{k * LINE:.1f} {w:.1f}")
    return "M" + "L".join(pts)


# The sixteen drawings stand in talk-homesense.css (@keyframes hs-wave), as the build turns every quote in the text of a page into a curly one.
assert f"path('{wave(0)}')" in (pathlib.Path(__file__).resolve().parent.parent / "assets/talk-homesense.css").read_text(encoding="utf-8"), "the signal here and in talk-homesense.css are not the same"


def plan(cls=""):
    """The floor plan with its signals. Which room somebody is in comes from the css (--kitchen: 1)."""
    n, hub = f"hsp{next(made)}", (150, 120)
    wired = [r for r in ROOMS if r["at"]]
    clips = "".join(f'<clipPath id="{n}{r["id"]}"><rect x="{r["x"]}" y="{r["y"]}" width="{r["w"]}" height="{r["h"]}"/></clipPath>' for r in ROOMS)
    glow = "".join(f'<g class="hx-room hs-room--{r["id"]}" clip-path="url(#{n}{r["id"]})"><rect x="{r["x"]}" y="{r["y"]}" width="{r["w"]}" height="{r["h"]}"/>'
                   f'<circle cx="{84 if r["id"] == "hallway" else r["x"] + r["w"] / 2:g}" cy="{r["y"] + r["h"] / 2 + 4:g}" r="{84 if r["id"] == "hallway" else 86}" fill="url(#{n}g)"/></g>' for r in ROOMS)
    signals = ""
    for i, r in enumerate(wired):
        dx, dy = r["at"][0] - hub[0], r["at"][1] - hub[1]
        signals += (f'<g class="hx-sig hs-sig--{r["id"]}" style="--i:{i}"><g transform="translate({hub[0]} {hub[1]}) rotate({math.degrees(math.atan2(dy, dx)):.2f}) scale({math.hypot(dx, dy) / LINE:.4f} 1)">'
                    f'<g class="hs-wave">{f"""<path d="{wave(0)}"/>""" * 3}</g></g><circle cx="{r["at"][0]}" cy="{r["at"][1]}" r="3.6"/></g>')
    names = "".join(f'<text x="{r["x"] + (34 if r["id"] == "bedroom" else 10)}" y="{124 if r["id"] == "hallway" else 38 if r["id"] == "kitchen" else r["y"] + 18}">{r["name"]}</text>' for r in ROOMS)
    return (f'<div class="hx-map hx-plan {cls}"><svg viewBox="0 0 280 236"><defs><radialGradient id="{n}g"><stop offset="0" stop-color="#ffd21f" stop-opacity=".5"/><stop offset=".5" stop-color="#ffd21f" stop-opacity=".17"/>'
            f'<stop offset="1" stop-color="#ffd21f" stop-opacity="0"/></radialGradient>{clips}</defs><rect class="hx-floor" x="1" y="1" width="278" height="234" rx="7"/>{glow}'
            f'<path class="hx-things" d="{FURNITURE}"/><path class="hx-walls" d="{WALLS}"/>{signals}<g class="hx-hub"><circle cx="150" cy="120" r="9"/><circle cx="150" cy="120" r="5"/></g>{names}</svg></div>')


def trace(runs=True):
    """The live signal. The script writes a new end to it all the time. Here it is one long line that comes round after 540, which is 5.4 seconds."""
    luck, n, step = random.Random(5), 196, 270 / 98
    noise = [luck.random() - 0.5 for _ in range(n)]
    ys = [42 + (2 + (0.74 + 0.26 * math.sin(math.tau * i / n)) * 25) * (0.55 * math.sin(math.tau * 26 * i / n) + 0.3 * math.sin(math.tau * 46 * i / n + 1) + 0.4 * noise[i]) for i in range(n)]
    d = "M" + "L".join(f"{i * step:.1f} {ys[i % n]:.1f}" for i in range(n + 100 if runs else 100))
    return f'<div class="hx-trace"><svg viewBox="0 0 270 84" preserveAspectRatio="none"><path class="hx-trace__band" d="M0 34h270M0 50h270"/><g class="hs-flow"><path class="hx-trace__glow" d="{d}"/><path d="{d}"/></g></svg></div>'


# ---------------------------------------------------------------- the screens

def card(room=None, cls=""):
    if room:
        return f'<div class="hx-card is-hot {cls}"><b>{own("Movement in ")}{the(room)}</b><span>{own("You are away. Tap to look closer.")}</span></div>'
    return f'<div class="hx-card {cls}"><b>{own("All quiet")}</b><span>{own("No movement since 8:10 am")}</span></div>'


def home(status, map_cls=""):
    return (f'<div class="hx-top"><p class="hx-t">Home</p><div class="hx-seg"><span>In</span><span class="is-on">Away</span></div></div>{status}{plan(map_cls)}'
            f'<p class="hx-h">{own("Earlier today")}</p>{rows(log(DAYS[0][1][1:3]))}')


def devices_found():
    """In the order in which the setup finds them."""
    return "".join(row(BY[r]["icon"], BY[r]["dev"], "Covers " + the(r), icon("tick"), "hs-in", f"--n:{i}") for i, r in enumerate(("hallway", "living", "kitchen", "bedroom", "study")))


def moves(level):
    return "".join(f'<div class="hx-row hs-m--{k}{" is-on" if level >= m else ""}">{icon(k)}<span><b>{t}</b></span><em>{"Yes" if level >= m else "No"}</em></div>' for k, t, m in MOVES)


def slider(level):
    return (f'<div class="hx-sense"><p class="hx-sense__now">{LEVELS[level - 1]}</p><div class="hx-slider" style="--at:{(level - 1) / 4}"><i></i></div>'
            f'<p class="hx-sense__ends"><span>{own("Fewer alerts")}</span><span>{own("More alerts")}</span></p></div>')


def push(where=True):
    """The alert on the lock screen, with its answers or without."""
    return (f'<div class="hx-push"><p class="hx-push__app">{icon("home")}HomeSense<time>now</time></p>'
            + (f'<b><mark>{own("Movement in the kitchen")}</mark></b><p class="hx-push__text"><mark>{own("Started at 2:14 pm.")}</mark> <mark>{own("You are away, so nobody should be home.")}</mark></p>' if where
               else f'<b>{own("Motion detected")}</b>') + '</div>')


def fault():
    return (f'<div class="hx-fault"><b>{own("The study isn" + chr(39) + "t covered")}</b><p>{own("The printer lost Wi-Fi at 1:50 pm.")}</p></div>',
            f'<div class="hx-still">{icon("tick")}<span>{own("The other four rooms still work.")}</span></div>',
            f'<p class="hx-h">{own("How to fix it")}</p><ol class="hx-steps"><li>{own("Check the printer is switched on.")}</li><li>{own("Move it closer to the router.")}</li></ol>{button("Try again")}')


def lock(alert):
    return f'<div class="hx-lock"><p>{own("Tuesday 22 December")}</p><strong>2:14</strong></div>{alert}'


OLD = f'<div class="hx-old">{icon("alert")}<b>Error</b><p>{own("Something went wrong. Please try again later.")}</p></div>{button("OK", "hx-btn--quiet")}'

SCREENS = {
    "welcome": lambda: f'{plan()}<div class="hx-mid"><p class="hx-t">{own("Your Wi-Fi can feel movement")}</p><p>{own("HomeSense uses the devices you already own. No cameras.")}</p></div>{button("Find my devices")}',
    "scan": lambda: f'<p class="hx-t hx-count">5{own(" devices found")}</p>{plan()}{rows(devices_found())}{button("Use these 5 devices")}',
    "live": lambda: (f'{top(own("Movement in the kitchen"), True)}<p class="hx-lead">Started 3 seconds ago.</p>{trace()}<dl class="hx-facts"><div><dt>Where</dt><dd>Kitchen</dd></div><div><dt>Started</dt><dd>2:14 pm</dd></div>'
                     f'<div><dt>{own("Moves like")}</dt><dd>{own("A person walking")}</dd></div></dl>{button("That was me")}{button("See the history", "hx-btn--quiet")}'),
    "history": lambda: (f'{top("History")}<div class="hx-chips"><span class="is-on">All rooms</span><span>Living room</span><span>Kitchen</span><span>Hallway</span></div><div class="hx-day">'
                        + "".join(f'<i style="left:{h / 24 * 100:.2f}%"></i>' for h in (7.1, 7.7, 8.2, 14.2)) + '<span>12 am</span><span>12 pm</span><span>12 am</span></div><div class="hx-log">'
                        + "".join(f'<p class="hx-h">{day}</p>{rows(log(entries))}' for day, entries in DAYS) + '</div>'),
    "devices": lambda: (f'{top("Devices", True)}{rows("".join(row(r["icon"], r["dev"], "Covers " + the(r["id"]), f"""<i class="hx-bars" data-n="{r["bars"]}"><i></i><i></i><i></i><i></i></i>""") for r in ROOMS))}'
                        f'<p class="hx-h">Works with</p>{rows(row("lamp", "Lights", own("On when you come home"), """<i class="hx-switch is-on"></i>""") + row("speaker", own("Voice assistant"), own("Ask if it is quiet"), """<i class="hx-switch"></i>"""))}'),
    "error": lambda: top("Home") + "".join(fault()),
}
TAB = {"home": 0, "live": 0, "error": 0, "history": 1, "sense": 2, "devices": 2}


# ---------------------------------------------------------------- putting things on the sheet

def at(x, y, w, px, py, pw, more=""):
    """Where something stands and how wide it is, on the wide sheet and on the one for a phone."""
    return f"--ax:{x};--ay:{y};--aw:{w};--bx:{px};--by:{py};--bw:{pw}{';' + more if more else ''}"


def phone(place, name, inner, label, cls=""):
    """The whole phone with one screen, as in the script. 334 by 698."""
    bar = "" if name not in TAB else '<div class="hx-bar">' + "".join(f'<span{" class=" + chr(34) + "is-on" + chr(34) if TAB[name] == i else ""}>{icon(k)}{t}</span>' for i, (k, t) in enumerate((("home", "Home"), ("clock", "History"), ("dials", "Settings")))) + "</div>"
    return (f'<div class="hx hs-phone hs-at {cls}" style="{place}" role="img" aria-label="{label}"><div class="hx-phone"><i class="hx-key"></i><i class="hx-key"></i><i class="hx-key"></i><i class="hx-key"></i><div class="hx-screen">'
            '<div class="hx-status"><span>2:14</span><i class="hx-cell"><i></i><i></i><i></i><i></i></i><svg viewBox="0 0 24 24"><path d="M3.5 10a12.5 12.5 0 0 1 17 0M7 13.7a7.5 7.5 0 0 1 10 0M10.5 17.3a2.5 2.5 0 0 1 3 0"/></svg><i class="hx-power"></i></div><i class="hx-island"></i>'
            f'<div class="hx-view"><div class="hx-body hx-body--{name}">{inner}</div></div>{bar}<b class="hx-swipe"></b></div><i class="hx-glass"></i></div></div>')


def piece(place, high, inner, label, cls=""):
    """One card of a screen, shown bigger. It is 276 wide in the app and `high` tall."""
    return f'<div class="hx hs-cut hs-at {cls}" style="{place};--high:{high}" role="img" aria-label="{label}"><div class="hx-screen">{inner}</div></div>'


def lift(final, phone_at, src):
    """Where the piece starts from: its own place on the phone. final and phone_at are (x, y, w) on the sheet, src is (x, y) on the phone of 334."""
    k = phone_at[2] / 334
    return phone_at[0] + src[0] * k - final[0], phone_at[1] + src[1] * k - final[1], 276 * k / final[2]


def lifted(final, final_p, phone_at, phone_p, src):
    a, p = lift(final, phone_at, src), lift(final_p, phone_p, src)
    return at(*final, *final_p, f"--lx:{a[0]:.2f};--ly:{a[1]:.2f};--ls:{a[2]:.4f};--plx:{p[0]:.2f};--ply:{p[1]:.2f};--pls:{p[2]:.4f}")


def pictures(b):
    c = b.HS_CASE
    said = {q: a for q, a in c["talk"]}
    figs = " ".join(a for q, a in c["talk"] if q == "FIG")

    def page(text, where):
        """A line from the story on the page. If it changes there, it has to change here."""
        assert text in where, f'"{text}" is not on the HomeSense page any more. Change it in talk_homesense.py too.'
        return text

    def spot(name, x, y):
        return b.spot(name, 100 * x / 96, 100 * y / 66)

    def sheet(tall, inner, lit="", cls=""):
        return f'<div class="hs-sheet {cls}" style="--tall:{tall}"{f""" data-lit="{lit}" """ if lit else ""}>{inner}</div>'

    def line(place, text, cls="", lit=""):
        return f'<p class="hs-line hs-at {cls}" style="{place}"{f""" data-lit="{lit}" """ if lit else ""}>{text}</p>'

    feel, best = said["Why is that a design problem?"], said["What makes a good alert?"]
    stacked = lambda *layers: f'<div class="hs-stack">{"".join(layers)}</div>'
    quiet = lambda: home(card())

    # ---- how it starts
    opening = (phone(at(6, 9.5, 23, 1, 13, 38), "welcome", SCREENS["welcome"](), "The first screen of the setup: your Wi-Fi can feel movement. No cameras.", "hs-behind")
               + phone(at(67, 9.5, 23, 51, 13, 38), "history", SCREENS["history"](), "The history of movement, today and yesterday.", "hs-behind")
               + phone(at(33.25, 2.2, 29.5, 18, 0, 54), "home", home(stacked(card(), card("kitchen", "hs-l--move"))), "The home screen: all quiet, above a floor plan with the Wi-Fi signals of the home."))
    walk = (piece(at(21.5, 1.6, 53, 2, 0, 86), 321, stacked(card(), card("hallway", "hs-l--hall"), card("kitchen", "hs-l--kitchen"), card("hallway", "hs-l--wifi")) + plan(),
                  "Somebody walks from the hallway to the kitchen. Each room lights up and its Wi-Fi signal bends.", "hs-cut--bare")
            + spot("walk.signal", 60, 37) + spot("walk.router", 52, 41))
    lead_line = page("I led the UX, from first setup to the error states", c["short"][2])
    role = (line(at(5, 17, 38, 1, 0, 88, "--fs:4.3;--pfs:7"), page("a camera-free smart home app for Deutsche Telekom", c["dek"]).capitalize().replace("deutsche telekom", "Deutsche Telekom"), lit="client")
            + line(at(5, 36, 37, 1, 27, 86, "--fs:4.3;--pfs:7"), lead_line, lit="lead")
            + phone(at(47, 4, 23, 2, 52, 41), "scan", SCREENS["scan"](), "Setup: five devices found.")
            + phone(at(72, 14, 23, 47, 58, 41), "error", SCREENS["error"](), "An error state that says what happened and how to fix it."))
    role += spot("role.client", 34.5, 31.4) + spot("role.lead", 36, 40.4)

    # ---- nothing to look at
    live, live_p, tr, tr_p, src = (5, 3, 28.7), (17, 0, 56), (32.4, 15.6, 61), (1, 26.4, 88), (29, 163.6)
    nothing = (phone(at(*live, *live_p), "live", SCREENS["live"](), "Live motion: movement in the kitchen, started 3 seconds ago.", "")
               + piece(lifted(tr, tr_p, live, live_p, src), 158, trace(), "The live signal. A line that jumps, and nothing else.", "hs-lift"))
    nothing += spot("nothing.line", 62, 34)
    ph, ph_p, al, al_p = (58, 2.2, 29.5), (19, 0, 52), (53.5, 27, 38.5), (4, 43, 82)
    alert = (phone(at(*ph, *ph_p), "lock", lock(""), "A locked phone at 2:14.")
             + piece(at(*al, *al_p), 74, push(False), "An alert that only says: Motion detected.", "hs-push")
             + '<div class="hs-say hs-at" style="' + at(5.5, 14.5, 46, 2, 115, 86) + '">'
             + f'<p><span data-lit="good">{page("That can feel reassuring", feel)}</span> <span data-lit="bad">{page("or deeply unsettling.", feel)}</span></p>'
             + f'<p><span data-lit="design">{page("The difference is mostly design.", feel)}</span></p></div>')

    # ---- calm words
    ho, ho_p, qu, qu_p, src = (7, 2.2, 29.5), (18, 0, 54), (34.6, 22.5, 57), (3, 18.4, 84), (29, 117)
    calm = (phone(at(*ho, *ho_p), "home", quiet(), "The home screen while nobody moves.")
            + piece(lifted(qu, qu_p, ho, ho_p, src), 74.5, card(), "All quiet. No movement since 8:10 am.", "hs-lift"))
    calm += spot("calm.card", 63, 36.4)
    asks = [page(t, best) for t in ("Where is it?", "When did it start?", "Should I worry?")]
    words = ('<ol class="hs-asks hs-at" style="' + at(12, 12.5, 72, 2, 0, 86) + '">' + "".join(f'<li data-lit="{n}">{t}</li>' for n, t in zip(("where", "when", "worry"), asks)) + "</ol>"
             + '<div class="hx hs-cut hs-alert hs-at" style="' + at(12, 21, 72, 1, 26, 88) + ';--high:116" role="img" aria-label="The same alert, with one more answer each time. Movement in the kitchen. Started at 2:14 pm. You are away, so nobody should be home.">'
             + f'<div class="hx-screen"><div class="hx-push"><p class="hx-push__app">{icon("home")}HomeSense<time>now</time></p><div class="hs-stack"><b class="hs-vague">{own("Motion detected")}</b><b class="hs-where"><mark>{own("Movement in the kitchen")}</mark></b></div>'
             + f'<div class="hs-grow"><p class="hx-push__text"><mark class="hs-when">{own("Started at 2:14 pm.")}</mark> <mark class="hs-worry">{own("You are away, so nobody should be home.")}</mark></p></div></div></div></div>')
    words += spot("words.vague", 50, 35) + spot("words.where", 68, 34) + spot("words.when", 55, 38.5) + spot("words.worry", 61.8, 45)

    # ---- the setup
    sc, sc_p, li, li_p, src = (5, 2.2, 29.5), (19, 0, 52), (38, 9, 54), (3, 52.8, 84), (29, 346)
    count = '<p class="hx-t hx-count hs-count"><span>' + "</span><span>".join([own("Looking for devices"), "1" + own(" device found")] + [f"{n} devices found" for n in range(2, 6)]) + "</span></p>"
    setup = (phone(at(*sc, *sc_p), "scan", f'{count}{plan()}{rows(devices_found())}{button("Use these 5 devices")}', "Setup looks for devices and draws the signal of each one on the floor plan.")
             + piece(lifted(li, li_p, sc, sc_p, src), 239, rows(devices_found()), "Five devices: hallway router, living room TV, kitchen speaker, bedroom lamp and study printer.", "hs-list"))
    test = (f'<p class="hs-line hs-ask hs-at" style="{at(4, 15.5, 34, 2, 0, 86, "--fs:6.2;--pfs:7.9")}">{own("Now walk into a room")}</p>'
            + f'<div class="hs-stack hs-answer hs-at" style="{at(4, 38.5, 32, 2, 11.5, 86)}"><p>{own("HomeSense will tell you when it feels you.")}</p><p><b>{own("Felt you in ")}{the("kitchen")}.</b> <span>{own("It works.")}</span></p></div>'
            + piece(at(39, 8.5, 55, 1, 27.5, 88), 232.6, plan(), "The floor plan. The kitchen lights up and its signal bends.", "hs-cut--plan"))
    test += spot("test.ask", 14, 30.6) + spot("test.works", 20, 47.4) + spot("test.kitchen", 80.6, 15.8)

    # ---- the dog, the curtains and the slider
    se, se_p, mo, mo_p, src = (61.5, 2.2, 29.5), (19, 0, 52), (5.4, 12, 58), (3, 45, 84), (29, 292.8)
    dog = (phone(at(*se, *se_p), "sense", f'{top("Sensitivity", True)}{slider(5)}<p class="hx-h">{own("This will alert you")}</p>{rows(moves(5), "hx-moves")}', "The sensitivity screen, set to very high.")
           + piece(lifted(mo, mo_p, se, se_p, src), 211, rows(moves(5), "hx-moves"), "On very high, a person, a large dog, a cat and even a curtain in a breeze will alert you.", "hs-lift hs-moves"))
    dog += spot("dog.dog", 43.6, 31.8) + spot("dog.curtain", 25, 53.7)
    pick = "".join(f'<div class="hx-row hs-m--{k}">{icon(k)}<span><b>{t}</b></span><em class="hs-stack"><span>Yes</span><span>No</span></em></div>' for k, t, _ in MOVES)
    slide = (piece(at(4, 5, 50, 1, 0, 88), 133.7, f'<div class="hx-sense"><p class="hx-sense__now hs-stack"><span>{"</span><span>".join(LEVELS)}</span></p><div class="hx-slider"><i></i></div>'
                   f'<p class="hx-sense__ends"><span>Fewer alerts</span><span>More alerts</span></p></div>', "The slider moves from very high down to low.")
             + piece(at(51.5, 31.2, 40.5, 1, 48, 88), 211, rows(pick, "hx-moves"), "The list below it changes: on low, only a person walking will alert you.", "hs-picks"))
    slide += spot("slider.knob", 50.4, 19.8) + spot("slider.list", 71, 44.5)

    # ---- when it breaks
    parts = fault()
    broken = (f'<div class="hs-before"><p class="hs-tag hs-at" style="{at(5, 4, 20, 2, 0, 24)}">Before</p>' + piece(at(5, 10, 35, 20, 5, 50), 197, OLD, "Before: something went wrong. Please try again later.") + "</div>"
              + f'<div class="hs-after"><p class="hs-tag hs-at" style="{at(47, 4, 20, 2, 47, 24)}">After</p>'
              + piece(at(47, 10, 44, 2, 55, 86), 306, "".join(f'<div class="hs-part hs-part--{n}">{h}</div>' for n, h in zip(("fault", "still", "steps"), parts)), "After: what happened, what still works and how to fix it.") + "</div>")
    broken += spot("error.fault", 84.6, 15.3) + spot("error.still", 80, 28.9) + spot("error.steps", 83.6, 45)

    # ---- what you are looking at, and what it comes down to
    eight = [("scan", None), ("home", None), ("live", None), ("history", None), ("lock", None), ("sense", None), ("devices", None), ("error", None)]
    names = re.findall(r"<li><strong>(.*?)</strong>", said["How did you work through it?"])
    assert len(names) == 8, "The eight screens in the story have changed. Change them in talk_homesense.py too."
    inside = {"home": quiet, "lock": lambda: lock(push()), "sense": lambda: f'{top("Sensitivity", True)}{slider(3)}<p class="hx-h">This will alert you</p>{rows(moves(3), "hx-moves")}'}
    grid = "".join(phone(at(round(39.4 + (i % 4) * 13.9, 2), round(4 + (i // 4) * 30.4, 2), 12.6, round(1 + (i % 4) * 22.6, 2), round(42.5 + (i // 4) * 45.5, 2), 20.2), n, inside.get(n, SCREENS.get(n))(), names[i])
                   for i, (n, _) in enumerate(eight))
    rebuilt, real = [page(t, c["cap"]) for t in ("A working version, rebuilt for this site in its own colours with sample data.", "Real client screens stay under NDA.")]
    nda = line(at(4, 13, 32, 1, 0, 88, "--fs:3.7;--pfs:6"), rebuilt, lit="rebuilt") + line(at(4, 41, 30, 1, 23.5, 88, "--fs:3.7;--pfs:6"), real, lit="real") + grid
    nda += spot("nda.rebuilt", 26, 30.6) + spot("nda.real", 27, 50.5)
    # The full alert is big and stands alone, until the vague one comes under it with the questions it leaves open.
    end = (piece(at(8, 7.6, 80, 1, 0, 88), 116, push(), "The full alert. Movement in the kitchen. Started at 2:14 pm. You are away, so nobody should be home.", "hs-full")
           + piece(at(8, 46.6, 44, 1, 45, 88), 74, push(False), "The vague alert. Motion detected.", "hs-less")
           + f'<ul class="hs-open hs-at" style="{at(57, 46.6, 31, 3, 74, 84)}">' + "".join(f'<li style="--n:{i}">{q}</li>' for i, q in enumerate(asks)) + "</ul>")
    end += spot("end.full", 63.3, 45.4) + spot("end.vague", 32, 54.4)

    return [
        ("open", "honey", sheet(114, opening, "move")),
        ("walk", "dark", sheet(101, walk, "hall kitchen wifi")),
        ("role", "paper", sheet(146, role)),
        ("nothing", "clay", sheet(117, nothing, "lift")),
        ("alert", "night", sheet(149, alert, "alert")),
        ("calm", "sage", sheet(113, calm, "lift")),
        ("words", "peach", sheet(64, words, "where when worry")),
        ("setup", "paper", sheet(126, setup, "aside found")),
        ("test", "honey", sheet(102, test, "felt works")),
        ("dog", "clay", sheet(110, dog, "lift dog curtain all")),
        ("slider", "sage", sheet(116, slide, "three two")),
        ("error", "dark", sheet(151, broken, "after fault still steps")),
        ("nda", "paper", sheet(131, nda)),
        ("end", "honey", sheet(97, end, "job gap")),
    ]
