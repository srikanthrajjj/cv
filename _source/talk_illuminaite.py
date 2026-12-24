"""The pictures of the Illuminaite talk, in the order he talks about them. Styles: assets/talk-illuminaite.css. Words and cues: talk_illuminaite.json.

Only what is on the case page: the real screens of the prototype (all 1600 by 1000), and lines, names and dates from the story.
A desktop screen is too small to read as a whole, so it is shown once, and then the piece he talks about is cut out of it along its own edges.
On a phone even a whole card is too wide. There the same card is put together from its own pieces, one under the other, the way it would fold on a small screen.

Every place is measured on the screen, in its own pixels. What hangs on a word carries data-lit:
  il-wait arrives with its word, il-veil covers something until its word, il-dim steps back while its word is said, il-mark is the marker over the words he means."""
import re

PAGE = "#f3f5f7"  # the grey of the prototype's page
W, H = 1600, 1000


def box(x, y, w, h):
    return f"--x:{x};--y:{y};--w:{w};--hh:{h}"


def hang(lit, i=0):
    return (f' data-lit="{lit}"' if lit else ""), (f";--i:{i}" if i else "")


def cut(img, x, y, w, h, r=0, cls="", inner="", alt="", lit="", i=0, put="", small=None):
    """A piece of a real screen. r is how round its corners are, small is a narrower piece of the same thing for a phone."""
    data, late = hang(lit, i)
    fold = ";--sx:{};--sy:{};--sw:{};--sh:{}".format(*small) if small else ""
    if "il-mark" in inner:  # the marker prints the same piece of the screen once more, on yellow
        fold += f";--pic:url(/assets/illuminaite/{img}.webp)"
    return (f'<div class="il-cut {cls}{" il-cut--fold" if small else ""}"{data} style="{box(x, y, w, h)};--r:{r}{fold}{late}{put}">'
            f'<img src="/assets/illuminaite/{img}.webp" alt="{alt}" width="{W}" height="{H}" loading="lazy" decoding="async">{inner}</div>')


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


def pictures(b):
    case, flow = b.ILL_CASE, {k: (text, a) for k, _, text, a in b.ILL_FLOW}
    alt = {**b.IALT, **{k: a for k, (_, a) in flow.items()}}
    said = {q: a for q, a in case["talk"]}
    facts = dict(case["facts"])
    stages = [a for q, a in case["talk"] if q == "STAGE"]
    people = {n.split()[0]: (n, s.split(".")[0]) for n, s in re.findall(r'<b>([^<]+)</b><span class="cast__sub">([^<]+)</span>', b.ill_cast())}
    # These are lines from the page. If they change there, they have to change here.
    idea = ["An idea that", "lives in slides", "dies in slides."]
    week = ["the concept", "the design system in code", "a working prototype for four roles"]
    pilot = ["The fix reaches 20 IT laptops first.", "Only when they pass, and Rahul says so, does it go to everyone."]
    pattern = "VPN requests share one pattern"
    ready = ["The VP liked it.", "The components live in Storybook,", "tested for accessibility,", "and are ready to go to production."]
    assert " ".join(idea) in case["decisions"][0][1]
    assert all(w in case["short"][1].replace("built the design", "the design") for w in week) and case["short"][1].startswith("In under a week")
    assert " ".join(pilot) in flow["il-flow-5"][0] and "189 " + pattern in flow["il-flow-1"][0]
    assert " ".join(ready) == case["short"][2] and len(stages) == 4 and facts["Timeline"].startswith("Under a week, 8 to 11")

    def spot(name, x, y, piece):
        """Where his pointer goes, measured on the screen like the piece it lies on."""
        return b.spot(name, 100 * (x - piece[0]) / piece[2], 100 * (y - piece[1]) / piece[3])

    def tip(name, x, y):
        """The same for a thing that is still on its way to its place: measured in the picture, where it stands while he names it."""
        return b.spot(name, 100 * x / 98, 100 * y / 68)

    def screen(img, put, cls="", inner="", lit=""):
        return cut(img, 0, 0, W, H, 14, f"tk-cut {cls}", inner, alt[img], lit, put=put)

    def who(name, img, put, lit=""):
        full, role = people[name]
        data, _ = hang(lit)
        return f'<div class="il-who{" il-wait" if lit else ""}"{data} style="{put[1:]}">{cut(img, 1552, 10, 32, 32, 16, "il-who__face")}<b>{full}</b><span>{role}</span></div>'

    whole = (0, 0, W, H)

    # 1. The question. Two whole screens, and then the one bar the idea is about.
    ask = (472, 122, 904, 180)
    opening = (tip("open.today", 55.1, 16.8) + f'<div class="il-pair">{screen("il-dark", at(40, 3.4, 54), "il-back")}{screen("il-home", at(4.5, 9.4, 68), "il-front")}</div>'
               + cut("il-home", *ask, 26, "tk-cut il-wait il-ask", spot("open.bar", 880, 262, ask) + spot("open.send", 1322, 262, ask), lit="ask", put=at(9, 45.4, 85), small=(664, 134, 524, 82)))

    # 2. The slide goes out, and the real thing takes its place.
    greens = "".join(cut("il-theme", x, y, 236, 143, 12, "tk-cut il-wait il-token", spot("slides.green", 468, 852, (x, y, 236, 143)) if not k else "", lit="code", i=k, put=at(26.4 + 31.4 * k, 45.6, 29.4)) for k, (x, y) in enumerate(((336, 828), (336, 390))))
    slides = (f'<p class="il-slide" data-lit="die book" style="{at(9, 7, 80)[1:]}">' + "".join(f"<span>{s}</span>" for s in idea) + "</p>"
              + screen("il-theme", at(9, 7, 80), "il-wait il-book", lit="book") + greens)

    # 3. Three things, and how long they took.
    a, z = facts["Timeline"].split(", ")
    logo = '<div class="tk-cut il-logo">' + cut("il-home", 14, 12, 130, 28, 0, alt="Illuminaite") + "</div>"
    made = "".join(f'<figure class="il-wait il-made__{lit}" data-lit="{lit}">{p}<figcaption>{t[0].upper() + t[1:]}</figcaption></figure>'
                   for lit, p, t in (("concept", logo, week[0]), ("system", screen("il-sb", ""), week[1]), ("proto", screen("il-ops-home", ""), week[2])))
    took = f'<div class="il-made">{made}</div><p class="il-took" data-lit="days">In under a week</p>'

    # 4. Ravi's morning: the whole screen once, and then the three rows he names, and the bar on top.
    def row(lit, y, h, top, small, name, tip):
        piece = (384, y, 560, h)
        return cut("il-ops-home", *piece, 14, "tk-cut il-wait il-row", spot(name, *tip, piece), lit=lit, put=at(14, top, 70), small=small)
    bar = (514, 160, 860, 62)
    ravi = (who("Ravi", "il-ops-home", at(7, 3.4, 80)) + screen("il-ops-home", at(7, 11.6, 84), "il-far", spot("ravi.ops", 450, 34, whole) + spot("ravi.list", 600, 268, whole))
            + cut("il-ops-home", *bar, 31, "tk-cut il-wait il-bar", spot("ravi.bar", 1010, 196, bar), lit="bar", put=at(7, 16, 84), small=(514, 160, 440, 62))
            + row("urgent", 280.5, 80, 26, (384, 284, 382, 47), "ravi.urgent", (916, 300)) + row("late", 363, 81, 38, (384, 367, 382, 47), "ravi.late", (766, 398))
            + row("waiting", 697.5, 80.5, 50, (384, 701, 382, 47), "ravi.waiting", (764, 740)))

    # 5. Aisha tells it, and it asks three things. The words come in one after the other, where they stand on the real screen.
    chat = (350, 98, 800, 436)
    veil = lambda y, h, lit, i=0: over("veil", 352, y, 796, h, lit, i, PAGE)
    said = '<div class="il-said" data-lit="said">' + cut("il-ask", 660, 124, 217, 18, cls="il-bit") + cut("il-ask", 877, 124, 239, 18, cls="il-bit") + "</div>"
    talk = (tip("talk.said", 65.4, 37.3) + '<div class="il-talk">' + who("Aisha", "il-home", at(4, 3.2, 90))
            + fold(f'<div class="tk-cut il-wide il-grow" data-lit="said asks" style="{at(4, 12, 90)[1:]}">'
                   + cut("il-ask", *chat, 0, "", veil(172, 32, "reply") + veil(212, 100, "asks") + veil(320, 100, "asks", 1) + veil(428, 100, "asks", 2)
                         + spot("talk.asks", 584, 350, chat), alt["il-ask"].split(". An Activity")[0] + ".") + "</div>",
                   slim([("il-ask", 366, 176, 352, 20, "reply"), ("il-ask", 366, 220, 236, 22, "asks"), ("il-ask", 984, 268, 142, 34, "asks", "", "il-me"),
                         ("il-ask", 366, 328, 208, 22, "asks"), ("il-ask", 1048, 376, 78, 34, "asks", "", "il-me"), ("il-ask", 366, 435, 349, 22, "asks"), ("il-ask", 1082, 483, 44, 34, "asks", "", "il-me")], "il-chat", PAGE, said)) + "</div>")

    # 6. Four checks, what it found, and what it doesn't know yet.
    panel, done, found = (1251, 8, 349, 218), (544, 429, 301, 31), (530, 474, 788, 156)
    checks = (cut("il-ask", *panel, 14, "tk-cut il-panel", "".join(over("veil", 1262, y, 334, 26, "run", k, "#fff") for k, y in enumerate((86, 121, 156, 191))) + spot("checks.run", 1516, 212, panel),
                  "The Activity panel: checking the network connection, reviewing VPN authentication, looking for similar incidents, checking recent gateway changes.", put=at(3, 7.2, 45))
              + cut("il-propose", *done, 8, "tk-cut il-wide il-wait", "", "Checked 4 things, 4 findings", lit="done", put=at(51.4, 31.46, 37.4))
              + fold(cut("il-propose", *found, 14, "tk-cut il-wait il-wide", over("dim", 532, 480, 784, 114, "unsure", 0, PAGE) + over("mark", 541, 602, 233, 19, "unsure")
                    + spot("checks.unsure", 778, 616, found), "What it found, in plain words, and under it: I haven't confirmed the root cause yet.", lit="found", put=at(3, 41.6, 92)),
                     slim([("il-propose", 550, 432, 290, 25), ("il-propose", 541, 600, 236, 22, "unsure", over("mark", 541, 602, 233, 19, "unsure"))], "il-found", PAGE, lit="done")))

    # 7. The small fix that waits.
    card = (542, 686, 764, 194)
    fix = fold(cut("il-propose", *card, 20, "tk-cut il-wide", over("mark", 588, 763, 74, 19, "small") + over("mark", 956, 763, 67, 19, "undo") + spot("fix.small", 666, 746, card) + spot("fix.undo", 1028, 746, card) + spot("fix.okay", 695, 856, card),
               alt["il-propose"][alt["il-propose"].index("a proposed fix"):].capitalize(), put=at(3, 13.3, 92)),
               slim([("il-propose", 562, 704, 366, 48), ("il-propose", 564, 762, 100, 21, "small", over("mark", 588, 763, 74, 19, "small")), ("il-propose", 564, 788, 194, 21), ("il-propose", 932, 762, 92, 21, "undo", over("mark", 956, 763, 67, 19, "undo")),
                   ("il-propose", 932, 788, 252, 21), ("il-propose", 562, 822, 253, 40, "okay", "", "il-choice")], "il-fix"))

    # 8. Rahul gets all of it.
    line, hand = (532, 370, 760, 56), (542, 440, 764, 440)
    marks = dict(still=(602, 377, 108, 20), whole=(1020, 377, 151, 20), twice=(586, 400, 237, 20))
    handoff = (who("Rahul", "il-flow-1", at(4, 2.8, 60), "rahul")
               + fold(cut("il-handoff", *line, 12, "tk-cut il-wide", "".join(over("mark", *m, k) for k, m in marks.items()) + spot("hand.whole", 1176, 396, line) + spot("hand.twice", 828, 418, line),
                     "Sorry it's still not working. I've prepared a handoff to Network support with our whole conversation and everything I found, so you won't have to explain it again.", put=at(4, 9.8, 90)),
                      slim([("il-handoff", 541, 377, 170, 20, "still", over("mark", *marks["still"], "still")), ("il-handoff", 710, 377, 279, 20), ("il-handoff", 988, 377, 290, 20, "whole", over("mark", *marks["whole"], "whole")),
                       ("il-handoff", 541, 400, 284, 20, "twice", over("mark", *marks["twice"], "twice"))], "il-line", PAGE))
               + fold(cut("il-handoff", *hand, 21, "tk-cut il-wide il-wait", "".join(over("veil", x, 536, w, 92, "rahul", k + 1, "#fff") for k, (x, w) in enumerate(((562, 178), (740, 179), (919, 179), (1098, 196)))), alt["il-handoff"], "rahul", put=at(11, 20.4, 76)),
                      slim([("il-handoff", 562, 460, 264, 64), ("il-handoff", 562, 540, 356, 84), ("il-handoff", 920, 540, 264, 84), ("il-handoff", 1091, 816, 193, 40)], "il-hand", lit="rahul")))

    # 9. A fact, or a guess.
    q, table = (1229, 219, 342, 34), (281, 291, 526, 262)
    rows = [291, 335, 379, 423, 467, 511]
    evidence = (cut("il-flow-3", *q, 9, "tk-cut il-q", "", "What's confirmed and what's a guess?", put=at(6, 11, 44))
                + fold(cut("il-flow-3", *table, 12, "tk-cut il-wide", over("dim", 281, 467, 526, 86, "fact", 0, "#fff") + over("dim", 281, 291, 526, 175, "guess", 0, "#fff") + spot("facts.fact", 770, 412, table) + spot("facts.guess", 789, 500, table),
                      "Rows of evidence, each marked Verified or Hypothesis.", put=at(22, 20, 69)),
                       slim([("il-flow-3", x, y + 9, w, 26, lit, "", c) for k, y in enumerate(rows) for lit in (("fact",) if k < 4 else ("guess",)) for x, w, c in ((707, 60 if k < 4 else 80, "il-tag"), (292, 374, "il-sign"))], "il-facts")))

    # 10. One person, and then 189 of them. Every dot is one request.
    her, dots = (5, 4), []
    for r in range(9):
        for c in range(21):
            far = ((c - her[0]) ** 2 + (r - her[1]) ** 2) ** 0.5
            dots.append(f'<i class="{"il-her" if (c, r) == her else "il-under" if c > 7 else ""}" style="--i:{far:.1f}"></i>')
    assert len(dots) == 189
    why = [(313, 281, 382, 50), (313, 333.5, 382, 50), (927, 281, 382, 50), (927, 333.5, 382, 50)]
    many = (f'<p class="il-count il-wait" data-lit="all"><b>189</b><span>{pattern}</span></p>'
            f'<div class="il-dots" data-lit="all why" role="img" aria-label="189 dots, one for every request. One of them is Aisha.">{"".join(dots)}</div>'
            + cut("il-flow-1", 305, 914, 264, 38, 10, "tk-cut il-row-her", spot("many.her", 470, 944, (305, 914, 264, 38)), "R-2041, Aisha Khan, your case", lit="all", put=at(31.4, 41.65, 34.4))
            + '<div class="il-why" data-lit="why">' + cut("il-flow-1", 318, 194, 218, 29, 8, "tk-cut il-wait il-why__head", "", "Why Illuminaite grouped them", lit="why")
            + "".join(cut("il-flow-1", *p, 9, "tk-cut il-wait", spot("many.why", 640, 324, p) if not k else "", what, lit="why", i=k + 1) for k, (p, what) in enumerate(zip(why, (
                "Same symptom: VPN sign-in quarantined, or connected with no internal access", "Same start: all after 07:40, when gateway policy v14 went live", "Same device type: every laptop still has a Device CA 1 certificate", "Same gateways: LON-1 and LON-2")))) + "</div>")

    # 11. Twenty first, then everybody.
    roll = (280, 525, 888, 261)
    bar_fill = over("fill", 299, 624.5, 850, 10.5, "pilot", 0, "#f2f4f5")
    rolling = (fold(cut("il-flow-5", *roll, 12, "tk-cut il-wide", bar_fill + over("veil", 1100, 603, 56, 20, "pilot", 3, "#fff") + over("veil", 458, 603, 60, 20, "pilot", 3, "#fff") + over("veil", 294, 638, 200, 18, "pilot", 3, "#fff") + over("rest", 290, 660, 868, 116, "all", 0, "#fff")
                   + spot("pilot.first", 517, 618, roll) + spot("pilot.go", 446, 758, roll), alt["il-flow-5"], put=at(2.5, 7.6, 93)),
                    slim([("il-flow-5", 296, 570, 388, 24), ("il-flow-5", 296, 603, 218, 20, "pilot"), ("il-flow-5", 298, 624, 340, 11, "pilot", over("fill", 299, 624.5, 339, 10.5, "pilot", 0, "#f2f4f5")), ("il-flow-5", 296, 638, 140, 18, "pilot"),
                       ("il-flow-5", 296, 666, 250, 20, "all"), ("il-flow-5", 298, 687, 340, 11, "all"), ("il-flow-5", 296, 700, 140, 18, "all"), ("il-flow-5", 298, 730, 168, 40, "all")], "il-roll"))
               + f'<div class="il-stages"><p class="il-stage" data-lit="pilot">{pilot[0]}</p><p class="il-stage" data-lit="all">{pilot[1]}</p></div>')

    # 12. The whole idea.
    dialog = (560, 342, 480, 316)
    decide = (screen("il-flow-4", at(5, 6.4, 88), "il-behind")
              + fold(cut("il-flow-4", *dialog, 18, "tk-cut il-wide il-dialog", over("mark", 581, 392, 397, 21, "propose") + spot("decide.fix", 984, 388, dialog) + spot("decide.okay", 1006, 626, dialog), alt["il-flow-4"], put=at(18, 13.4, 62)),
                     slim([("il-flow-4", 580, 364, 76, 17), ("il-flow-4", 580, 392, 400, 22, "propose", over("mark", 581, 392, 397, 21, "propose")), ("il-flow-4", 580, 494, 306, 84), ("il-flow-4", 789, 596, 231, 44, "decide", "", "il-choice")], "il-dialog")))

    # 13. Not a mockup: the parts themselves.
    parts = (6, 520, 222, 412)
    real = (fold(cut("il-theme", *parts, 12, "tk-cut il-wide", spot("real.parts", 176, 660, parts), "The components in Storybook, from Action menu and Activity stream to Thinking indicator and Toast.", put=at(6, 8, 28)),
                 slim([("il-theme", 20, 534, 106, 20), ("il-theme", 36, 558, 138, 194), ("il-theme", 36, 754, 138, 166)], "il-parts", "#f5f9fc"))
            + '<div class="il-ready">' + "".join(f'<p data-lit="{lit}">{t}</p>' for lit, t in zip(("vp", "real", "tested", "ready"), ready))
            + cut("il-theme", 326, 338, 480, 44, 8, "tk-cut il-wait il-pass", over("mark", 496, 361, 128, 18, "tested") + spot("real.pass", 628, 374, (326, 338, 480, 44)), "Text: three steps of emphasis. All pass WCAG AA (4.5:1) on the page and card colours.", lit="tested", small=(479, 358, 323, 24)) + "</div>")

    # 14. Four days.
    days = "".join(f'<li style="--i:{k}">{screen(img, "")}<span>{case["stage_word"]} {k + 1}</span><b>{s}</b></li>' for k, (s, img) in enumerate(zip(stages, ("il-theme", "il-ops-home", "il-ask", "il-dark"))))
    end = f'<p class="il-end"><b>{a}</b><span>{z}</span></p><ol class="il-days" data-lit="days">{days}</ol>'

    return [(n, g, f'<div class="il-set">{h}</div>') for n, g, h in (
        ("open", "sage", opening), ("slides", "dark", slides), ("week", "paper", took), ("ravi", "clay", ravi), ("talk", "sage", talk), ("checks", "peach", checks), ("fix", "clay", fix),
        ("handoff", "paper", handoff), ("facts", "sage", evidence), ("many", "pine", many), ("pilot", "peach", rolling), ("decide", "dark", decide), ("real", "sage", real), ("end", "paper", end))]
