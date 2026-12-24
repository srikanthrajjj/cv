"""The pictures of the Illuminaite talk, in the order he talks about them. Styles: assets/talk-illuminaite.css. Words and cues: talk_illuminaite.json.

The screens are real, photographed from the live prototype and its Storybook (rv-*.webp, all counted as 1600 by 1000).
What stands for ServiceNow or Figma is drawn here and says so. It is no screenshot, and doesn't copy one.
A desktop screen is too small to read as a whole, so it is shown once, and then the piece he talks about is cut out of it along its own edges.
On a phone even a whole card is too wide. There the same card is put together from its own pieces, one under the other, the way it would fold on a small screen.

Every place is measured on the screen, in its own pixels. What hangs on a word carries data-lit:
  il-wait arrives with its word, il-layer takes the place of what was there, il-veil covers something until its word, il-dim steps back while its word is said, il-mark is the marker over the words he means."""
import json
import pathlib
import re

PAGE = "#f3f5f7"  # the grey of the prototype's page
W, H = 1600, 1000
HERE = pathlib.Path(__file__).resolve().parent
CLOSE = json.loads((HERE / "talk_illuminaite_close.json").read_text(encoding="utf-8")) if (HERE / "talk_illuminaite_close.json").exists() else {}


def box(x, y, w, h):
    return f"--x:{x};--y:{y};--w:{w};--hh:{h}"


def hang(lit, i=0):
    return (f' data-lit="{lit}"' if lit else ""), (f";--i:{i}" if i else "")


def cut(img, x, y, w, h, r=0, cls="", inner="", alt="", lit="", i=0, put="", small=None):
    """A piece of a real screen. r is how round its corners are, small is a narrower piece of the same thing for a phone."""
    data, late = hang(lit, i)
    fold = ";--sx:{};--sy:{};--sw:{};--sh:{}".format(*small) if small else ""
    # A small piece that is shown big has a photo of its own, taken closer (art/pieces.py). Then --f says which part of the screen that photo is.
    near, src, full = f"{img}-{x:g}-{y:g}", img, (W, H)
    if near in CLOSE:
        src, full = near, CLOSE[near]
        fold += f";--fx:{x};--fy:{y};--fw:{w};--fh:{h}"
        assert not small or x <= small[0] and y <= small[1] and small[0] + small[2] <= x + w and small[1] + small[3] <= y + h, near
    if "il-mark" in inner:  # the marker prints the same piece of the screen once more, on yellow
        fold += f";--pic:url(/assets/illuminaite/{src}.webp)"
    return (f'<div class="il-cut {cls}{" il-cut--fold" if small else ""}"{data} style="{box(x, y, w, h)};--r:{r}{fold}{late}{put}">'
            f'<img src="/assets/illuminaite/{src}.webp" alt="{alt}" width="{full[0]}" height="{full[1]}" loading="lazy" decoding="async">{inner}</div>')


def at(l, t, w):
    """Where it stands in its picture. A picture is 98 wide and 68 high."""
    return f";--L:{l};--T:{t};--W:{w}"


def over(kind, x, y, w, h, lit, i=0, ground=""):
    data, late = hang(lit, i)
    return f'<i class="il-{kind}"{data} style="{box(x, y, w, h)}{f";--c:{ground}" if ground else ""}{late}"></i>'


def slim(bits, cls="", ground="#fff", first="", lit=""):
    """The same card on a phone: its own pieces under each other. A bit is (img, x, y, w, h, lit, what lies on it, class)."""
    wide = max(b[3] for b in bits)
    return (f'<div class="tk-cut il-slim {cls}{" il-wait" if lit else ""}"{hang(lit)[0]} style="--c:{ground};--most:{wide}">{first}'
            + "".join(cut(b[0], *b[1:5], cls=f"il-bit {b[7] if len(b) > 7 else ''}", lit=b[5] if len(b) > 5 else "", inner=b[6] if len(b) > 6 else "") for b in bits) + "</div>")


def fold(wide, *narrow):
    """A card twice: as it is, and folded for a phone. The folded one goes first, there talk.js looks for the piece he talks about."""
    return "".join(narrow) + wide


def frame(put, *layers, cls=""):
    """Several screens in one place, each taking over from the one before."""
    return f'<div class="il-frame tk-cut {cls}" style="{put[1:]}">{"".join(layers)}</div>'


# ---------------------------------------------------------------- drawings

MENU = [  # a long menu, folded into five columns. The names are ServiceNow's own applications and modules.
    ("Self-Service", "Homepage", "Service Catalog", "Knowledge", "Incidents", "Requested Items"),
    ("Service Desk", "Callers", "Incidents", "Knowledge", "My Work", "My Groups Work"),
    ("Incident", "Create New", "Assigned to me", "Open", "Open - Unassigned", "Resolved", "Closed", "All", "Overview"),
    ("Problem", "Create New", "Assigned to me", "Known Errors", "Open", "All"),
    ("Change", "Create New", "Open", "Closed", "All", "Blackout Schedules"),
    ("Service Catalog", "Catalog Definitions", "Requests", "Items", "Tasks", "Catalog Variables"),
    ("Configuration", "Overview", "Business Services", "Applications", "Servers", "Database Instances"),
    ("Reports", "View / Run", "Create New", "Scheduled Reports"),
    ("Service Level Mgmt", "SLA Definitions", "SLA Conditions", "SLA Properties"),
    ("System Definition", "Tables", "Dictionary", "Business Rules", "Client Scripts", "Script Includes", "UI Actions", "Scheduled Jobs"),
    ("System UI", "UI Policies", "UI Pages", "Views", "Form Sections"),
    ("System Policy", "Data Policies", "Assignment Rules", "Inactivity Monitors"),
    ("System Import Sets", "Load Data", "Transform Maps", "Data Sources"),
    ("System Update Sets", "Local Update Sets", "Retrieved Sets"),
    ("System Security", "Access Control", "Users and Groups"),
    ("User Administration", "Users", "Groups", "Roles"),
]
STEPS = [("Start", ("Open the studio", "New, then Flow", "Choose how", "Build from scratch", "Fill the properties", "Submit")),
         ("Trigger", ("Add a trigger", "Pick it", "Fill it in", "Done")),
         *((f"Action {k}", ("Pick an action", "Fill it in", "Done")) for k in range(1, 5)),
         ("Save", ("Save the draft",))]
FIVE = ["AI", "Flow designer", "New flow", "Type it", "Build it"]
assert sum(len(s) for _, s in STEPS) == 23 and len(FIVE) == 5 and sum(map(len, MENU)) == 16 + 4 * 17


def menu():
    rows = [(k == 0, name) for app in MENU for k, name in enumerate(app)]
    first, each, cols = 16, 17, []
    cuts = [rows[:first]] + [rows[first + k * each:first + (k + 1) * each] for k in range(4)]
    for k, part in enumerate(cuts):
        find = '<p class="il-menu__find" data-lit="search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.4"/><path d="M12.8 12.8 17 17"/></svg>Search the menu</p>' if not k else ""
        cols.append(f'<div class="il-menu__col{" il-wait" if k else ""}"{hang("all", k)[0] if k else ""} style="--i:{k}">{find}' + "".join(f"<{'b' if top else 'span'}>{n}</{'b' if top else 'span'}>" for top, n in part) + "</div>")
    return "".join(cols)


def look(k):
    """One of ten looks for the same screen, drawn very small."""
    grounds = ["#ffffff", "#1d2430", "#f4efe6", "#eaf1ff", "#fff3ea", "#10261d", "#f7f7f9", "#fdf0f4", "#eef6ec", "#2a2140"]
    inks = ["#1f9d3a", "#7cc4ff", "#b0522b", "#2c5bd8", "#e0762b", "#a4e06c", "#22252b", "#c93a6b", "#2f7d4a", "#c9a8ff"]
    g, c = grounds[k], inks[k]
    soft = "rgba(255,255,255,.2)" if k in (1, 5, 9) else "rgba(20,24,30,.12)"
    r = lambda x, y, w, h, f, q=3: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="{f}"/>'
    kinds = [
        lambda: r(0, 0, 18, 100, soft, 0) + r(28, 12, 60, 9, c) + "".join(r(28, 32 + n * 15, 120, 9, soft) for n in range(4)),
        lambda: r(12, 12, 136, 24, c, 6) + "".join(r(12 + n * 47, 46, 42, 42, soft, 6) for n in range(3)),
        lambda: r(40, 16, 80, 12, soft, 6) + r(20, 40, 120, 18, c, 9) + "".join(r(20 + n * 42, 70, 36, 16, soft, 8) for n in range(3)),
        lambda: "".join(r(12 + (n % 4) * 35, 14 + n // 4 * 38, 30, 32, c if n == 5 else soft, 5) for n in range(8)),
        lambda: r(12, 12, 62, 76, c, 6) + "".join(r(84, 12 + n * 20, 64, 14, soft) for n in range(4)),
    ]
    return f'<svg class="il-look il-wait" data-lit="ten" style="--i:{k * 0.5}" viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" rx="7" fill="{g}"/>{kinds[k % 5]()}</svg>'


# The prototype's home, as somebody would sketch it: the same places, and nothing in them.
SKETCH = ('<rect x="6" y="6" width="468" height="288" rx="8"/><path d="M48 6v288M106 6v288M48 30h426"/>'
          '<rect x="150" y="46" width="250" height="20" rx="10"/><path d="M116 88h70M340 88h60"/>'
          + "".join(f'<rect x="116" y="{98 + k * 27}" width="168" height="21" rx="4"/><path d="M126 {108.5 + k * 27}h{(92, 70, 104, 84, 96, 64)[k]}"/>' for k in range(6))
          + '<rect x="300" y="98" width="162" height="76" rx="5"/><rect x="300" y="184" width="162" height="76" rx="5"/><path d="M312 114h60M312 128h120M312 142h96M312 200h72M312 214h110"/>'
          + "".join(f'<circle cx="27" cy="{24 + k * 32}" r="6"/>' for k in range(6)) + "".join(f'<path d="M58 {48 + k * 20}h{(34, 26, 38, 30)[k % 4]}"/>' for k in range(7)))


def pictures(b):
    case, flow = b.ILL_CASE, {k: (text, a) for k, _, text, a in b.ILL_FLOW}
    alt = {**b.IALT, **{k: a for k, (_, a) in flow.items()}}
    facts = dict(case["facts"])
    stages = "Foundations", "The main persona", "The other roles", "Review"  # the four days of the first version
    people = {n.split()[0]: (n, s.split(".")[0]) for n, s in re.findall(r'<b>([^<]+)</b><span class="cast__sub">([^<]+)</span>', b.ill_cast())}
    assert facts["Timeline"].startswith("Under a week, 8 to 11")

    def spot(name, x, y, piece):
        """Where his pointer goes, measured on the screen like the piece it lies on."""
        return b.spot(name, 100 * (x - piece[0]) / piece[2], 100 * (y - piece[1]) / piece[3])

    def tip(name, x, y):
        """The same for a thing that is still on its way to its place: measured in the picture, where it stands while he names it."""
        return b.spot(name, 100 * x / 98, 100 * y / 68)

    def screen(img, put, cls="", inner="", lit="", what=None):
        return cut(img, 0, 0, W, H, 14, f"tk-cut {cls}", inner, alt[img] if what is None else what, lit, put=put)

    def who(name, img, put, lit=""):
        full, role = people[name]
        data, _ = hang(lit)
        return f'<div class="il-who{" il-wait" if lit else ""}"{data} style="{put[1:]}">{cut(img, 1552, 10, 32, 32, 16, "il-who__face")}<b>{full}</b><span>{role}</span></div>'

    def note(text, put, lit=""):
        return f'<p class="il-note{" il-wait" if lit else ""}"{hang(lit)[0]} style="{put[1:]}">{text}</p>'

    whole = (0, 0, W, H)

    # 1. The question. Two whole screens, and then the one bar the idea is about.
    ask = (472, 122, 904, 180)
    opening = (tip("open.today", 55.1, 16.8) + f'<div class="il-pair">{screen("il-dark", at(40, 3.4, 54), "il-back")}{screen("il-home", at(4.5, 9.4, 68), "il-front")}</div>'
               + cut("il-home", *ask, 26, "tk-cut il-wait il-ask", spot("open.bar", 880, 262, ask) + spot("open.send", 1322, 262, ask), lit="ask", put=at(9, 45.4, 85), small=(664, 134, 524, 82)))

    # 2. ServiceNow. First its menu, unfolded.
    long_menu = (f'<div class="il-menu tk-cut" data-lit="search" role="img" aria-label="A drawing of a menu with 84 entries in five columns, and a search box on top." style="{at(3, 3, 92)[1:]}">{menu()}</div>'
                 + tip("sn.search", 17.4, 6.6) + note("A drawing with ServiceNow's own menu names. Not a screenshot.", at(3, 63.4, 92)))

    # 3. One field, four places.
    places = [("Dictionary entry", "System Definition"), ("UI policy", "System UI"), ("Data policy", "System Policy"), ("Client script", "System Definition")]
    lines = "".join(f'<path d="M49 22 C49 30 {13.5 + k * 23.7} 25 {13.5 + k * 23.7} 34.5" pathLength="1" style="--i:{k}"/>' for k in range(4))
    four = (f'<div class="il-field tk-cut" style="{at(25, 5, 48)[1:]}"><p>Phone number<i data-lit="must">*</i></p><span></span></div>' + tip("sn.field", 46.6, 9.4)
            + f'<svg class="il-lines" data-lit="four" viewBox="0 0 98 68" style="{at(0, 0, 98)[1:]}" aria-hidden="true">{lines}</svg>'
            + f'<ul class="il-places" style="{at(3, 35, 92)[1:]}">' + "".join(f'<li class="tk-cut il-wait" data-lit="four" style="--i:{k + 1}"><i>{k + 1}</i><b>{a}</b><span>{z}</span></li>' for k, (a, z) in enumerate(places)) + "</ul>"
            + note("Source: the ServiceNow Community. My drawing.", at(3, 60.6, 92), "four"))

    # 4. One small flow by hand.
    n, tiles = 0, []
    for group, steps in STEPS:
        for k, s in enumerate(steps):
            n += 1
            tiles.append(f'<li style="--i:{n}"{" class=il-first" if not k else ""}><i>{n}</i><b>{s}</b>{f"<span>{group}</span>" if not k else ""}</li>')
    by_hand = (f'<ol class="il-steps" data-lit="count" style="{at(3, 3, 92)[1:]}">{"".join(tiles)}<li class="il-steps__src">Counted in ServiceNow\'s own guide: one trigger and four actions, up to a saved draft.</li></ol>')

    # 5. Ravi's morning: the whole screen once, and then the three rows he names, and the bar on top.
    def row(lit, y, h, top, small, name, tip):
        piece = (384, y, 560, h)
        return cut("il-ops-home", *piece, 14, "tk-cut il-wait il-row", spot(name, *tip, piece), lit=lit, put=at(14, top, 70), small=small)
    bar = (514, 160, 860, 62)
    ravi = (who("Ravi", "il-ops-home", at(7, 3.4, 80)) + screen("il-ops-home", at(7, 11.6, 84), "il-far", spot("ravi.ops", 450, 34, whole) + spot("ravi.list", 600, 268, whole))
            + cut("il-ops-home", *bar, 31, "tk-cut il-wait il-bar", spot("ravi.bar", 1010, 196, bar), lit="bar", put=at(7, 16, 84), small=(514, 160, 440, 62))
            + row("urgent", 280.5, 80, 26, (384, 284, 382, 47), "ravi.urgent", (916, 300)) + row("late", 363, 81, 38, (384, 367, 382, 47), "ravi.late", (766, 398))
            + row("waiting", 697.5, 80.5, 50, (384, 701, 382, 47), "ravi.waiting", (764, 740)))

    # 6. A new ticket, and the three things somebody has to pick.
    title, cat, prio, team = (316, 107, 396, 40), (762, 711, 390, 74), (335, 522, 390, 94), (762, 349, 390, 74)
    ticket = (cut("rv-ticket", *title, 9, "tk-cut il-title", spot("ticket.title", 700, 136, title), "INC-3094, MFA prompt never arrives on phone", put=at(4, 5, 66))
              + cut("rv-ticket", *cat, 12, "tk-cut il-wait", spot("ticket.cat", 880, 768, cat), "Category: Access. Subcategory: MFA.", "cat", put=at(30, 18.4, 60))
              + cut("rv-chat", *prio, 12, "tk-cut il-wait", spot("ticket.prio", 512, 588, prio), "Priority: P2, High. Respond within 1 hour, resolve within 8 hours.", "prio", put=at(30, 32.4, 60))
              + cut("rv-chat", *team, 12, "tk-cut il-wait", spot("ticket.team", 900, 405, team), "Assignment group: Access and identity", "team", put=at(30, 49.5, 60)))

    # 7. The agent does it, except for the critical ones.
    chart, sent, person = (323, 205, 867, 260), (930, 316, 250, 66), (930, 386, 250, 66)
    sorted_ = (cut("rv-prove", *chart, 14, "tk-cut", spot("sorted.bars", 700, 300, chart), "Thirty days of tickets as bars: 676 with a fix ready to approve, 1,348 sorted and sent on, 82 straight to a person.", put=at(3, 3.4, 92), small=(323, 205, 602, 260))
               + cut("rv-prove", *sent, 12, "tk-cut il-wait", spot("sorted.sent", 1110, 366, sent), "Sorted and sent on: 1,348. Category, priority and team set in seconds.", "sent", put=at(3, 35, 54))
               + cut("rv-prove", *person, 12, "tk-cut il-wait", spot("sorted.person", 1092, 432, person), "Straight to a person: 82. Critical, or their history is split.", "person", put=at(41, 50.8, 54))
               + note("A made-up sample client.", at(3, 65.2, 40)))

    # 8. The chat beside the ticket. Its answers come out of the panel.
    panel = (1200, 0, 400, 1000)
    asked = [("next", (1206, 334, 378, 172), "What should I do next? Suggested next step: assign it to someone in Access and identity."),
             ("similar", (1206, 500, 378, 212), "Find similar incidents. Two look related, one closed and one resolved."),
             ("draft", (1206, 707, 378, 212), "Draft an update for the caller. A draft for Lucas. Copy it into a comment, I won't send it for you.")]
    top, answers = 1.2, ""
    for lit, p, what in asked:
        answers += cut("rv-chat", *p, 12, "tk-cut il-wait il-answer", spot(f"chat.{lit}", p[0] + 262, p[1] + 34, p), what, lit, put=at(56, round(top, 2), 39.4))
        top += 39.4 * p[3] / p[2] + 1.5
    chat = (screen("rv-chat", at(2.6, 10, 76), "il-far il-chatfar", spot("chat.panel", 1420, 56, whole), what="The ticket, with the chat open on its right side.") + answers)

    # 9. Everything IT runs, as a list.
    table = (324, 199, 1236, 739)
    listed = cut("rv-list", *table, 14, "tk-cut il-list", spot("list.name", 470, 420, table), "The CMDB as a long table: gateways, databases, laptops, printers, servers.", put=at(3, 5.4, 92), small=(324, 263, 700, 527))

    # 10. The same things as a map, and what hangs on one gateway.
    graph, fails = (342, 426, 1216, 483), (1212, 270, 347, 96)
    near = (560, 440, 700, 470)
    chain = (f'<div class="il-frame tk-cut il-map" style="{at(2, 5, 94)[1:]}">'
             + cut("rv-map", *graph, 12, "", spot("map.gate", 1016, 520, graph), "The service map: the intranet on the left, and to the right everything it depends on.", small=near)
             + cut("rv-chain", *graph, 12, "il-layer", "", "The gateway vpn-lon-1 is selected. Its whole chain is lit, the rest steps back.", "chain", small=near) + "</div>"
             + cut("rv-detail", *fails, 12, "tk-cut il-wait", spot("map.fails", 1470, 330, fails), "If this fails: 7 items depend on it, including 3 services: Intranet, File shares, Finance system.", "chain", i=2, put=at(24, 46, 50)))

    # 11. In 3D. The film is one slow turn by hand.
    turn = (f'<div class="tk-cut il-film" style="{at(4, 8.6, 90)[1:]}"><video src="/assets/illuminaite/rv-turn.mp4" poster="/assets/illuminaite/rv-turn.webp" width="1120" height="622" muted loop playsinline preload="none" aria-label="The service map in 3D, turned once around."></video></div>')

    # 12. He types it. Every part of the sentence comes with its words.
    line = [("when", (492, 204, 253, 26)), ("find", (744, 204, 132, 26)), ("hold", (876, 204, 164, 26)), ("page", (1040, 204, 174, 26))]
    typed = (f'<div class="tk-cut il-typed" style="{at(6, 7, 84)[1:]}">' + cut("rv-typed", 480, 164, 152, 26, cls="il-typed__head", alt="Describe the flow")
             + '<div class="il-typed__box">' + "".join(cut("rv-typed", *p, cls="il-typed__line", lit=lit, alt="When a P2 or higher incident comes in, find what's affected, hold any pending change and page the on-call team" if not k else "") for k, (lit, p) in enumerate(line)) + "</div>"
             + cut("rv-new", 1346, 224, 73, 30, 15, "il-typed__go", b.spot("typed.go", 62, 62), "Build it", "go") + "</div>")

    # 13. The steps it made, the test, and the switch.
    canvas = (628, 186, 640, 810)
    hide = lambda y, h, i: over("veil", 628, y, 640, h, "steps", i, "#fafafb")
    built = (cut("rv-flow", *canvas, 14, "tk-cut il-canvas", hide(276, 178, 1) + hide(453, 187, 2) + hide(639, 160, 3) + hide(798, 198, 4) + spot("built.steps", 1190, 384, canvas),
                 "The flow it built: when an incident is at least P2, find what is affected. If there is a pending change, ask its owner to approve a hold. Then notify the on-call team.", put=at(3, 2.2, 50.2))
             + cut("rv-test", 332, 145, 288, 30, 8, "tk-cut il-wait", b.spot("built.test", 72, 80), "Test on INC001024: passed. 4 steps ran.", "test", put=at(56.4, 14, 39))
             + cut("rv-test", 616, 145, 192, 30, 8, "tk-cut il-wait", b.spot("built.nothing", 90, 80), "Nothing was changed or sent.", "nothing", put=at(56.4, 20.6, 26))
             + cut("rv-test", 1485, 87, 76, 34, 17, "tk-cut il-wait il-pill", b.spot("built.on", 60, 66), "Turn on", "on", put=at(56.4, 38, 26)))

    # 14. 23 and five.
    five = (f'<ol class="il-row23" style="{at(3, 6, 92)[1:]}" aria-label="23 steps">' + "".join(f'<li>{k + 1}</li>' for k in range(23)) + "</ol>"
            + f'<ol class="il-row5" data-lit="five" style="{at(3, 24, 92)[1:]}">' + "".join(f'<li class="il-wait" data-lit="five" style="--i:{k}"><i>{k + 1}</i><b>{t}</b></li>' for k, t in enumerate(FIVE)) + "</ol>"
            + note("The same flow, up to a saved draft.", at(3, 57, 92), "five"))

    # 15. Everything about a form in one place, and the change on the ticket.
    side, label, button, name = (325, 151, 189, 260), (1280, 210, 283, 68), (1370, 112, 147, 36), (316, 106, 464, 44)
    picks = [("buttons", (339, 222, 112, 20)), ("sections", (339, 253, 100, 20)), ("lists", (339, 315, 86, 20)), ("styles", (339, 377, 114, 20))]
    form = (cut("rv-forms", *side, 12, "tk-cut", "".join(over("mark", *m, lit) for lit, m in picks) + spot("form.menu", 470, 236, side), "Configuration: Forms and UI, Record Actions, Form Sections, Related Lists, List Layouts, Choices, Styles and Themes", put=at(4, 6, 38))
            + cut("rv-forms", *label, 12, "tk-cut il-wait", spot("form.label", 1420, 262, label), "Action label: Mark as fixed", "change", put=at(46, 8, 49))
            + f'<div class="tk-cut il-wait il-live" data-lit="see" style="{at(46, 27, 49)[1:]}">' + cut("rv-live", *name, alt="INC001024, VPN connection timeout for office network") + cut("rv-live", *button, 18, inner=spot("form.see", 1476, 140, button), alt="The button on the ticket now says Mark as fixed") + "</div>")

    # 16. How much an agent may do.
    card = (325, 178, 899, 194)
    names, allows = (325, 792, 150, 152), (686, 792, 560, 152)
    level = (f'<div class="tk-cut il-join" style="{at(3, 7, 92)[1:]}">' + cut("rv-levels", *names, cls="il-join__names", inner=spot("level.people", 440, 938, names), alt="")
             + cut("rv-levels", *allows, 0, "il-join__allows", over("mark", 704, 802, 84, 21, "only") + over("mark", 934, 802, 61, 21, "ask") + over("mark", 1129, 802, 91, 21, "act")
                 + over("mark", 929, 917, 71, 21, "people") + over("mark", 1139, 917, 71, 21, "people") + spot("level.act", 1216, 824, allows),
                 "What each level allows. Reading is always fine. Changing records: suggests only, asks first, or on its own. Contacting people: always asks first, or only suggests.") + "</div>"
             # A phone gets the same table in its own letters. The photo of it would be too small to read.
             + '<table class="tk-cut il-levels"><thead><tr><td></td><th data-lit="only">Suggest only</th><th data-lit="ask">Ask first</th><th data-lit="act">Act on its own</th></tr></thead><tbody>'
             + "".join(f'<tr><th>{what}</th>' + "".join(f'<td class="il-levels__{ {"On its own": "yes", "Asks first": "ask"}.get(v, "no") }"{lit if v == "Asks first" and what == "Contacts people" else ""}>{v}</td>' for v in row) + "</tr>"
                       for lit in [' data-lit="people"'] for what, row in (("Reads", ["On its own"] * 3), ("Changes records", ["Suggests only", "Asks first", "On its own"]), ("Contacts people", ["Suggests only", "Asks first", "Asks first"])))
             + "</tbody></table>"
             + cut("rv-approve", *card, 12, "tk-cut il-wait", over("mark", 1100, 193, 106, 21, "people") + spot("level.okay", 1176, 346, card), "Waiting for approval: send update number 3 to 420 staff in Manchester. Reject, or Approve.", "people", put=at(9, 38, 80), small=(325, 178, 374, 66))
             + cut("rv-approve", 1132, 324, 73, 30, 15, "il-pill il-wait il-phone", lit="people"))

    # 17. Moving: a login that can only read, and the few questions.
    login, nine = (1235, 204, 342, 544), (1220, 205, 341, 318)
    connect = (cut("rv-connect", *login, 16, "tk-cut", spot("move.login", 1430, 262, login), "A login that can only read. Their ServiceNow admin makes it, so nobody shares a password.", put=at(5, 3.4, 38), small=(1235, 204, 342, 236))
               + cut("rv-asks", *nine, 16, "tk-cut il-wait", spot("move.nine", 1480, 262, nine), "9 things only you can answer. Is Site just another name for Location? Yes, use Location, suggested. No, keep both.", "nine", put=at(47, 11, 47)))

    # 18. Their last thirty days, once more.
    right, wrong = (1213, 214, 312, 112), (1226, 378, 300, 98)
    replay = (cut("rv-prove", *chart, 14, "tk-cut", over("veil", 336, 256, 580, 168, "days", 0, "#ffffff") + spot("replay.bars", 640, 330, chart), "Their last 30 days, again. Each one as it arrived, before anyone had touched it.", put=at(3, 3.4, 92), small=(323, 205, 602, 260))
              + cut("rv-prove", *right, 12, "tk-cut il-wait", spot("replay.right", 1306, 288, right), "Did agents and people agree? 87% went to the team Meridale's people chose.", "right", put=at(3, 38, 45))
              + cut("rv-prove", *wrong, 12, "tk-cut il-wait", spot("replay.wrong", 1424, 404, wrong), "Agents got 56 of these wrong.", "wrong", put=at(50, 38, 45))
              + note("A made-up sample client.", at(3, 65.2, 40)))

    # 19. One team first.
    teams, slow = (323, 205, 898, 300), (1245, 250, 322, 72)
    team = (cut("rv-golive", *teams, 14, "tk-cut", over("rest", 326, 299, 890, 202, "none", 0, "#fff") + spot("team.one", 540, 276, teams), "Start with one team. Device Support is suggested, before Identity and Access, Service Desk, Warehouse Systems and Network Support.", put=at(3, 6, 92), small=(323, 205, 505, 300))
            + cut("rv-golive", *slow, 12, "tk-cut il-wait", b.spot("team.slow", 70, 80), "Alongside: reads ServiceNow, suggests here. Nothing is written back.", "slow", put=at(24, 45, 50)))

    # 20. The file that isn't there. Then ten looks, which is what a canvas is good at.
    blank = (f'<div class="il-board" data-lit="ten" style="{at(6, 5, 86)[1:]}"><i></i><i></i><i></i><i></i><p>Empty</p><div class="il-looks">{"".join(look(k) for k in range(10))}</div></div>'
             + note("Drawn for this talk. Not a screenshot of Figma.", at(6, 63.6, 80)))

    # 21. Two drawn screens and one arrow. Everything else on them does nothing.
    def drawn(x, k):
        rows = "".join(f'<rect class="il-dead" x="{x + 24}" y="{118 + n * 46}" width="292" height="34" rx="6"/>' for n in range(4 if not k else 2))
        extra = f'<rect class="il-hot" x="{x + 206}" y="54" width="110" height="38" rx="19"/>' if not k else f'<rect class="il-dead" x="{x + 24}" y="214" width="292" height="88" rx="8"/>'
        return f'<rect class="il-page" x="{x}" y="30" width="340" height="300" rx="14"/><rect class="il-dead" x="{x + 24}" y="62" width="120" height="18" rx="6"/>{extra}{rows}'
    proto = (f'<svg class="il-proto" data-lit="only" viewBox="0 0 920 360" style="{at(3, 15, 92)[1:]}" role="img" aria-label="Two drawn screens. One button on the first leads to the second. Nothing else on them works.">{drawn(20, 0)}{drawn(560, 1)}'
             '<path class="il-wire" pathLength="1" d="M336 73 C450 73 450 180 548 180"/><path class="il-wire il-wire__tip" d="M536 170 552 180 536 190"/></svg>' + tip("proto.dead", 24, 40))

    # 22. The real list, in one place. Whatever happens to it, it has an answer.
    def state(img, y, lit, inner="", what="", small=None, x=62, w=1476, h=880):
        return cut(img, x, y, w, h, 12, "il-layer" if lit else "", inner, what, lit, small=small or (x, y, 700, 640))
    lists = frame(at(3, 5, 92),
                  state("rv-play", 67, "", "", "The real ticket list from Storybook"),
                  state("rv-type", 60, "type", spot("list.type", 330, 210, (62, 60, 1476, 880)), "Somebody typed: unassigned p2. The list turned it into two filters."),
                  state("rv-long", 76, "long", spot("list.long", 1204, 392, (62, 76, 1476, 880)), "A long title, a long description and a long name, each cut short with three dots.", small=(838, 76, 700, 640)),
                  state("rv-empty", 118, "none", spot("list.none", 896, 486, (62, 118, 1476, 880)), "An empty list. It says: No incidents match.", small=(450, 122, 700, 640)),
                  state("rv-play", 67, "late", spot("list.late", 1492, 380, (62, 67, 1476, 880)) + over("mark", 1272, 353, 214, 28, "late") + over("mark", 1272, 412, 214, 28, "late", 1) + over("mark", 1272, 471, 214, 28, "late", 2) + over("mark", 1272, 530, 206, 28, "late", 3), "The late ones are on top, in red.", small=(838, 67, 700, 640)), cls="il-states")

    # 23. Drawn first and built again, or designed where it works.
    again = (f'<figure class="il-sketch" data-lit="works" style="{at(3, 14, 44)[1:]}"><svg viewBox="0 0 480 300" aria-hidden="true">{SKETCH}</svg><figcaption data-lit="draw">Draw it</figcaption></figure>'
             f'<figure class="il-real" data-lit="works" style="{at(51, 14, 44)[1:]}">{screen("il-ops-home", "", "", "", "")}<figcaption data-lit="build">Build it again</figcaption></figure>')

    # 24. Storybook, and the list of parts in it.
    parts = (6, 520, 222, 412)
    book = (screen("rv-sb", at(20, 7.4, 75), "", spot("book.name", 170, 36, whole), what="Storybook, open on the ticket list.")
            + cut("il-theme", *parts, 12, "tk-cut il-wait", spot("book.parts", 176, 660, parts), "The components in Storybook, from Action menu and Activity stream to Thinking indicator and Toast.", "parts", put=at(3, 3.4, 32)))

    # 25. The eleven examples of one part, and four of them.
    names, box4 = (10, 481, 280, 364), at(36, 10, 59)
    marks = [("sort", (77, 681, 140, 20)), ("bulk", (77, 709, 170, 20)), ("edge", (77, 793, 76, 20)), ("night", (77, 821, 36, 20))]
    eleven = (cut("rv-sb", *names, 12, "tk-cut il-names", "".join(over("mark", *m, lit) for lit, m in marks) + spot("eleven.name", 130, 508, names), "Data grid and its examples: Playground, Columns, Views and saved views, Filter in plain words, Insight chips, Sorting and grouping, Selection and bulk actions, Preview pane, Density, Edge cases, Dark.", put=at(3, 9, 31))
              + frame(box4, state("rv-play", 67, "", "", "The ticket list"),
                      state("rv-sort", 67, "sort", what="Sorted and grouped by team", small=(838, 67, 700, 640)), state("rv-bulk", 67, "bulk", what="Three tickets selected, with one bar for all of them", small=(230, 350, 700, 640)),
                      state("rv-empty", 118, "edge", what="No incidents match", small=(450, 122, 700, 640)), state("rv-dark", 98, "night", what="The same list in dark mode", x=98, w=1404, h=837), cls="il-states"))

    # 26. One button, wherever it is.
    pills = [("rv-chat", (1008, 112, 109, 36), "Resolve", at(6, 33, 26)), ("rv-golive", (1256, 583, 198, 36), "Go live with Device Support", at(38, 33, 47)),
             ("rv-forms", (1117, 170, 119, 34), "Add action", at(6, 48, 28.6)), ("rv-live", (1370, 112, 147, 36), "Mark as fixed", at(38, 48, 34)), ("rv-approve", (1132, 324, 73, 30), "Approve", at(75.4, 48, 19.8))]
    once = (cut("rv-play", 1252, 102, 182, 55, 27.5, "tk-cut il-pill il-pill--first", b.spot("once.one", 78, 70), "The button in Storybook: New incident", put=at(24, 7, 50))
            + "".join(cut(i, *p, p[3] / 2, "tk-cut il-wait il-pill", "", f"The same button in the product: {t}", "all", k, put=put) for k, (i, p, t, put) in enumerate(pills)))

    # 27. Checked every time.
    tabs, none = (304, 744, 346, 36), (838, 876, 224, 30)
    checked = (cut("rv-a11y", *tabs, 6, "tk-cut", over("mark", 313, 751, 92, 20, "checked") + b.spot("check.zero", 28, 74), "The accessibility tab in Storybook: 0 violations, 25 passes, 1 inconclusive.", put=at(3, 16, 92), small=(304, 744, 210, 36))
               + cut("rv-a11y", *none, 6, "tk-cut il-wait", b.spot("check.none", 88, 80), "No accessibility violations found.", "checked", i=1, put=at(16, 36, 66)))

    # 28. A link, and people who click.
    link = (f'<div class="tk-cut il-browser" style="{at(5, 3, 88)[1:]}"><p class="il-wait" data-lit="link"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 9V7a5 5 0 0 1 10 0v2M4 9h12v8H4z"/></svg>illuminaite-new.vercel.app/storybook</p>'
            + frame(at(0, 0, 88), state("rv-play", 67, "", spot("link.row", 132, 368, (62, 67, 1476, 880)), "The real ticket list, open in a browser"), state("rv-bulk", 67, "click", spot("link.click", 132, 602, (62, 67, 1476, 880)), "Three tickets ticked, and the bar for all of them", small=(62, 67, 700, 640)), cls="il-states") + "</div>")

    # 29. The other two, and the whole idea.
    dialog = (560, 342, 480, 316)
    decide = (screen("il-flow-4", at(5, 11.4, 88), "il-behind") + who("Aisha", "il-home", at(5, 2.6, 44), "aisha") + who("Rahul", "il-flow-1", at(51, 2.6, 44), "rahul")
              + fold(cut("il-flow-4", *dialog, 18, "tk-cut il-wide il-dialog", over("mark", 581, 392, 397, 21, "propose") + spot("decide.fix", 984, 388, dialog) + spot("decide.okay", 1006, 626, dialog), alt["il-flow-4"], put=at(18, 18.4, 62)),
                     slim([("il-flow-4", 580, 364, 76, 17), ("il-flow-4", 580, 392, 400, 22, "propose", over("mark", 581, 392, 397, 21, "propose")), ("il-flow-4", 580, 494, 306, 84), ("il-flow-4", 789, 596, 231, 44, "decide", "", "il-choice")], "il-dialog")))

    # 30. Four days.
    a, z = facts["Timeline"].split(", ")
    days = "".join(f'<li style="--i:{k}">{screen(img, "")}<span>Day {k + 1}</span><b>{s}</b></li>' for k, (s, img) in enumerate(zip(stages, ("il-theme", "il-ops-home", "il-ask", "il-dark"))))
    end = f'<p class="il-end"><b>{a}</b><span>{z}</span></p><ol class="il-days" data-lit="days">{days}</ol>'

    return [(n, g, f'<div class="il-set">{h}</div>') for n, g, h in (
        ("open", "sage", opening), ("menu", "paper", long_menu), ("four", "clay", four), ("hand", "dark", by_hand), ("ravi", "clay", ravi), ("ticket", "peach", ticket), ("sorted", "sage", sorted_),
        ("chat", "paper", chat), ("list", "clay", listed), ("map", "sage", chain), ("turn", "dark", turn), ("typed", "sage", typed), ("built", "paper", built), ("five", "dark", five), ("form", "clay", form),
        ("level", "pine", level), ("connect", "sage", connect), ("replay", "peach", replay), ("team", "clay", team), ("blank", "paper", blank), ("proto", "clay", proto), ("lists", "sage", lists),
        ("again", "dark", again), ("book", "sage", book), ("eleven", "clay", eleven), ("once", "paper", once), ("checked", "pine", checked), ("link", "sage", link), ("decide", "dark", decide), ("end", "paper", end))]
