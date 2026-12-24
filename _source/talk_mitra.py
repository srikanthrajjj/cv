"""The pictures of the Mitra talk, in the order he talks about them. Styles: assets/talk-mitra.css. Words and cues: talk_mitra.json.

Everything here is on the case page already: its real screens (assets/mitra) and lines from the story. A piece of a screen is cut along the edges
of its own card, measured on the screen in its own pixels. Places in a picture are in units (u) of a sheet of 98 by 68, so a picture keeps its shape on every screen."""

DARK = {"home", "artifacts", "phases", "admin", "system"}
WIDE = {n: 1600 if n in DARK else 1500 for n in ("home", "artifacts", "phases", "admin", "system", "projects", "capabilities", "skills", "branding")}
SHEET = 98, 68

# What Mitra says in its reply, word by word (and one line of the design system page): how far down on the screen, and where each word starts. The last number is where the line ends.
# Cut into words the real text can run over more lines, so it stays readable on a phone. "Phase 1" and the like stay together.
REPLY = {
    "ask": [(578, 338, 375, 447, 517, 558, 623, 667, 710, 740, 804, 871, 908, 934, 993, 1032), (603.6, 337, 408, 467, 506, 574, 612, 647)],
    "phase": [(487, 337, 383, 412, 428, 491, 599, 699, 742, 792, 852, 905)],
    "source": [(788, 464, 552, 590, 674, 754, 794, 842, 891, 960, 995, 1061, 1132, 1254)],
    "write": [(519, 337, 348, 376, 439, 466, 573, 653, 690, 728, 780, 854, 886, 939, 970, 1021, 1047), (544.6, 338, 400, 485, 523, 536, 603, 692, 763, 864)],
}
SAYS = {
    "ask": "Next discovery question: What happens today when this problem occurs? Walk me through what someone actually does manually right now.",
    "phase": "We're still in Phase 1, Discovery. Requirements come before solution design.",
    "source": "Semantic HSL variables (shadcn) plus fixed Mitra surface hex values. Source: src/index.css.",
    "write": "I will produce the Requirements Document only. Data model, workflow, role matrix, and scripts are Phase 2, unlocked after a Business Stakeholder approves requirements.",
}


def at(x, y, w=None):
    return f"--x:{x};--y:{y}" + (f";--w:{w}" if w else "")


def img(name, alt=""):
    return f'<img src="/assets/mitra/mitra-{name}.webp" alt="{alt}" width="{WIDE[name]}" height="1000" loading="lazy" decoding="async">'


def num(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def cut(name, x, y, w, h, r, place="", cls="", alt="", inner="", lit="", style=""):
    """A piece of a real screen. x, y, w, h and the round corner r in the pixels of the screen. The stylesheet does the cutting, so on a phone a piece can be a smaller one."""
    tone = "tkm-cut--dark" if name in DARK else "tkm-cut--light"
    style = ";".join(v for v in (place, style, f"--wide:{WIDE[name]};--cx:{num(x)};--cy:{num(y)};--cw:{num(w)};--ch:{num(h)};--r:{r}") if v)
    return f'<div class="tk-cut tkm-cut {tone} {cls}"{f""" data-lit="{lit}" """ if lit else ""} style="{style}">{img(name, alt=alt)}{inner}</div>'


def lift(win, name, src, r, to, lit, **more):
    """A piece that comes out of the screen it belongs to. win: where that screen stands (x, y, width), src: the piece on it, to: where it ends up (x, y, width)."""
    k = win[2] / WIDE[name]
    x, y, w, h = src
    s = w * k / to[2]
    dx, dy = win[0] + x * k - to[0], win[1] + y * k - to[1]
    from_ = f"--from:translate({100 * dx / to[2]:.2f}%,{100 * dy / (to[2] * h / w):.2f}%) scale({s:.4f})"
    return cut(name, x, y, w, h, r, at(*to), "tkm-lift " + more.pop("cls", ""), lit=lit, style=from_, **more)


def near(x, y, k):
    """Until he names the next thing, a piece stands in the middle and closer: moved to x, y and k times as big. Then it goes to its place."""
    return f"--near:translate(calc({num(x)} * var(--u)),calc({num(y)} * var(--u))) scale({k})"


def pictures(b):
    case = next(c for c in b.CASES if c["slug"] == "mitra")
    said = {}
    for q, a in case["talk"]:
        said.setdefault(q, a)
    spot = b.spot

    # Lines from the page. If they change there, they have to change here.
    think, keep = "The chat is where you think.", "The artifacts are what you keep."
    wrote = "I wrote Mitra's system prompt:"
    rules = ["how it behaves for each role", "when it may move a project to the next phase", "what it writes at each step"]
    book, laws = "a guidelines file every AI agent has to follow:", ["only design-token colours", "no hard-coded hex values", "fixed type styles for headings and body"]
    part, care = "In an AI product, the prompt is part of the interface.", "It deserves the same care as the buttons."
    live = "live in production, with new clients added every day"
    does = {"Business owner": "describe the need", "Architect": "build", "Stakeholder": "approve", "Developer": "", "Admin": "deploy", "Security": "", "Sponsor": ""}
    own, fast, team = said["Did you design the AI too?"], said["How do you use AI to build this fast?"], said["Who is it for?"]
    assert f"{think} {keep}" == said["PULL"] and f"{wrote} {rules[0]}, {rules[1]}, and {rules[2]}." in own and f"{part} {care}" in own
    assert f"I wrote {book} {', '.join(laws)}." in fast and live in " ".join(case["short"]) and "120+ components" in " ".join(q for q, _ in case["talk"])
    assert "business owner, architect, stakeholder, developer, admin, security and sponsor" in team and all(f"{r}s {v}." in team for r, v in does.items() if v)

    def big(s):
        return s[0].upper() + s[1:]

    def screen(name, place, alt="", inner="", cls=""):
        return f'<div class="tkm-screen {cls}" style="{place}">{img(name, alt)}{inner}</div>'

    def reply(key, k, place="", lit="", point="", first=0, cls=""):
        """What Mitra says, in its own pixels. k: how big. point: the spot behind the last word. first: the word to start with."""
        words = [(y, a, z) for y, *xs in REPLY[key] for a, z in zip(xs, xs[1:])][first:]
        cells = "".join(f'<i style="--a:{a};--b:{num(y)};--c:{z - a}">{spot(point, 108, 60) if point and n == len(words) - 1 else ""}</i>' for n, (y, a, z) in enumerate(words))
        return (f'<div class="tkm-reply tkm-reply--{key} {cls}"{f""" data-lit="{lit}" """ if lit else ""} style="{place};--k:{k}"><p role="img" aria-label="{SAYS[key]}">{cells}</p></div>')

    def tile(n, lit, inner="", cls="", place=""):
        """One of the documents in the list on the right of the screen."""
        name = ["Requirements Document", "Data Model", "Workflow Diagram", "Role Matrix", "Script Library", "Executive Summary", "RFP Package", "Test Script"][n]
        return cut("artifacts", 1258, round(74 + 109.4 * n, 1), 262, 100, 14, place, f"tkm-tile {cls}", name, inner, lit)

    def mark(name, x, y):
        """A spot on the sheet itself, for a piece that still moves."""
        return spot(name, 100 * x / SHEET[0], 100 * y / SHEET[1])

    def sheet(name, *parts):
        return f'<div class="tkm tkm--{name}">{"".join(parts)}</div>'

    # The whole screens, and where they stand
    home, tokens, split = (5, 6, 84), (9, 6, 80), (5, 13.4, 80)
    shade = lambda cls, x, w: f'<b class="tkm-shade tkm-shade--{cls}" style="left:{x / 16:.2f}%;width:{w / 16:.2f}%"></b>'

    # The parts are laid out as they are on the screens, all in the same size: name, the piece, how round, and where it goes.
    parts = [
        ("home", (569.5, 300.5, 364, 86), 21, 565, 62, ""), ("capabilities", (1336.5, 46.5, 118, 54), 27, 424, 78, "phone-no"),
        ("capabilities", (900.8, 299.6, 149.6, 47.8), 24, 443, 170, ""), ("capabilities", (504, 154, 312, 48), 24, 617, 170, "phone-no"),
        ("branding", (297.5, 250.5, 441, 53.4), 15, 48, 240, ""), ("skills", (696.8, 441.8, 371, 256), 20, 558, 240, "phone-no"),
        ("projects", (1289, 43.7, 165.6, 42.6), 21.5, 48, 312, ""), ("branding", (1062.8, 468.8, 139.4, 42.4), 21, 231, 312, ""), ("skills", (574.5, 640.5, 87, 38), 19, 388, 314, ""),
        ("projects", (44.4, 181.4, 55.4, 36.4), 18.5, 48, 374, ""), ("projects", (110.5, 181.5, 73, 37), 18.5, 113, 374, ""), ("projects", (194.5, 181.5, 89, 37), 18.5, 196, 374, ""), ("projects", (294.5, 181.5, 150, 37), 18.5, 295, 374, "phone-no"),
        ("system", (16.5, 190.5, 268.5, 43), 13, 48, 431, ""), ("skills", (328.5, 647.5, 44, 24), 12, 338, 441, ""), ("skills", (480.5, 462, 116, 29.6), 15, 404, 438, ""),
        ("home", (583.5, 566.5, 278, 36.4), 18, 48, 494, ""), ("artifacts", (1258.5, 10.5, 144, 36), 11, 347, 494, ""),
        ("home", (516.5, 768.5, 852, 47.4), 14, 48, 556, "phone-no"),
    ]
    wall = "".join(cut(n, *p, r, f"--x:{x / 9.94:.2f};--y:{y / 9.94:.2f};--w:{(881 if p[2] == 852 else p[2]) / 9.94:.2f}", "tkm-part " + (f"tkm-{c}" if c else ""), style=f"--i:{i}") for i, (n, p, r, x, y, c) in enumerate(parts))

    lock = '<b class="tkm-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="tkm-lock__bow" d="M8 11V7.6a4 4 0 0 1 8 0V11"/><rect x="5.6" y="11" width="12.8" height="9" rx="2.4"/></svg></b>'
    steps = "".join(cut("phases", 1254, y, 338, 62, 13, at(round(5.5 + 11.55 * n, 2), round(8.6 + 10.8 * n, 2)) + f";--n:{n}", "tkm-step", a, spot("phases.first", 79, 60) if n == 0 else spot("phases.next", 74, 58) if n == 2 else "", "five" + (" skip" if n > 1 else ""))
                    for n, (y, a) in enumerate([(78, "Define. Capture structured requirements. Done."), (157, "Design and develop. Configure and build on platform. Running."), (234, "Test. Validate with integrated testing."), (309, "Document. Auto-generate training materials."), (384, "Deploy. Release to production seamlessly.")]))
    roles = "".join(f'<li data-lit="seven {v if v in ("build", "approve", "deploy") else ""}"><b>{r + ("" if r == "Security" else "s")}</b>{f" <span>{v}</span>" if v else ""}{spot("seven." + v, 0, 0) if v in ("build", "approve", "deploy") else ""}</li>' for r, v in does.items())
    who = "".join(cut(n, 0.5, 904, 283, 95.6, 12, "--w:27", "", job, spot("prompt.role", 84, 86) if n == "admin" else "") for n, job in [("home", "Technical Consultant"), ("admin", "Platform Administrator")])
    prompt = "".join(f'<li data-lit="{k}"><p>{big(rules[n])}</p>{f"""<div class="tkm-who">{who}</div>""" if k == "role" else reply(what, 1.12, point=f"prompt.{k}")}</li>' for n, (k, what) in enumerate([("role", ""), ("move", "phase"), ("step", "write")]))

    return [
        ("open", "paper", sheet("open", *(cut("home", *p, 18, at(x, y, w), "tkm-ph tkm-rise", lit="runs") for p, x, y, w in [((583.5, 566.5, 278, 36.4), 5, 53, 66), ((1107.5, 566.5, 194.5, 36.4), 24, 64.4, 46.2), ((829.5, 613, 206, 36), 40, 75.6, 49)]),
            screen("home", at(*home), "Mitra home: a welcome, four ways to start, and a box to say what you need.", cls="tkm-screen--back"),
            lift(home, "home", (690, 168, 504, 98), 14, (27.5, 14.6, 56), "name", inner=spot("open.mitra", 78.5, 13) + spot("open.sn", 34, 90)),
            lift(home, "home", (572, 556, 741, 104), 18, (19, 48.6, 73), "runs", inner=spot("open.runs", 50, 90)))),
        ("say", "sage", sheet("say", cut("capabilities", 866.5, 129.5, 588, 432.5, 22, at(6, 6.5, 47), "tkm-say tkm-near", "Build a New Application. I want to build a ServiceNow application for... Get started.", lit="need build", style=near(11, 4, 1.36)),
            mark("say.need", 60, 25.4),
            cut("artifacts", 329, 137, 740, 345, 18, at(35, 35.6, 59), "tkm-todo", "I'll build your HR onboarding tracker. Five of six to-dos are ticked off.",
                "".join(f'<b class="tkm-veil" style="--i:{i}"></b>' for i in range(6)) + spot("say.build", 65, 63), "build"))),
        ("mine", "clay", sheet("mine", f'<div class="tkm-near" data-lit="ux system" style="{near(.65, -1, 1.24)}">{screen("artifacts", at(5, 7, 68), "The Mitra workspace: the chat in the middle and everything it wrote on the right.")}</div>', mark("mine.ux", 39.4, 45.6),
            cut("system", 74, 14, 752, 114, 14, at(39, 41.6, 54), "tkm-rise", "Mitra Design System. Live previews from production components.", spot("mine.system", 47, 93), "system"),
            cut("artifacts", 322, 628, 540, 98, 14, at(39, 52.6, 54), "tkm-rise", "Pick one: continue discovery questions, or show phase status.", spot("mine.ai", 54, 80), "ai"))),
        ("asks", "peach", sheet("asks", cut("artifacts", 320.8, 104.8, 755.4, 656.6, 20, at(7, 8, 60), "tkm-chat tkm-near", "Mitra replies with its thinking, a to-do list, and the next question.", lit="ask", style=near(8.4, -3.2, 1.12)),
            reply("ask", 1.28, at(31, 38, 61), "ask", "asks.q", cls="tkm-rise"))),
        ("writes", "paper", sheet("writes", *(tile(n, lit, spot(f"writes.{lit}", 66, 26) if lit != "all" else "", "tkm-tile--even" if n % 2 else "") for n, lit in enumerate(["req", "data", "flow", "all", "scripts", "all", "all", "all"])))),
        ("chat", "clay", sheet("chat", f'<div class="tkm-win tkm-ph" data-lit="gone">{cut("artifacts", 301, 0, 440, 57, 0, cls="tkm-win__bar")}<div class="tkm-win__view"><div class="tkm-win__roll">{cut("artifacts", 330, 262, 482, 204, 0)}{reply("phase", 2)}{reply("write", 2)}</div></div></div>',
            f'<div class="tkm-win tkm-no" style="{at(6, 7, 59)}" data-lit="gone">{cut("artifacts", 301, 0, 796, 57, 0, cls="tkm-win__bar", alt="I want to build a scoped app")}'
            f'<div class="tkm-win__view">{cut("artifacts", 301, 88, 796, 688, 0, cls="tkm-win__roll", alt="The chat: Mitra thought for 13 seconds, ticked off a plan, and asked the next question.", inner=spot("chat.think", 22.4, -0.4) + spot("chat.plan", 64, 38.6))}</div></div>',
            f'<p class="tk-line tkm-side">{think}</p>')),
        ("split", "sage", sheet("split", f'<p class="tk-line tkm-top">{keep}</p>', f'<div data-lit="middle right">{screen("artifacts", at(*split), "The Mitra screen: menu on the left, chat in the middle, artifacts on the right.", shade("menu", 0, 284.5) + shade("middle", 284.5, 960) + shade("right", 1244.5, 355.5) + spot("split.middle", 52.2, 89.6))}</div>',
            lift(split, "artifacts", (1246, 0, 354, 620), 16, (62, 7.6, 32.6), "right", cls="tkm-panel", alt="Artifacts: Requirements Document, Data Model, Workflow Diagram, Role Matrix, Script Library.", inner=spot("split.right", 70, 15)))),
        ("same", "peach", sheet("same", *(f'<div class="tkm-seat {cls}" data-lit="admin" style="{near(4.8, .7, 1.3)}">{screen(name, at(x, y, 58), alt)}{cut(name, 0.5, 904, 283, 95.6, 12, at(bx, by, 29), "tkm-badge", job, spot(f"same.{who}", 74, 86))}</div>'
            for who, cls, name, x, y, bx, by, alt, job in [("build", "tkm-near", "home", 6, 4.6, 4, 36.8, "What a technical consultant sees: a welcome and four ways to start.", "Sam Taylor, Acme Corp, Technical Consultant"), ("admin", "tkm-seat--admin", "admin", 35, 22, 26, 52.4, "What an administrator sees: the deployment checklist.", "Sam Taylor, Acme Corp, Platform Administrator")]))),
        ("seven", "dark", f'<ul class="tkm-roles">{roles}</ul>'),
        ("phases", "paper", sheet("phases", steps)),
        ("yes", "gate", sheet("yes", f'<div class="tkm-rule" data-lit="yes">{reply("write", 1.12, at(14.5, 8.4, 69), first=7)}</div>',
            cut("home", 516, 49, 852.5, 106.6, 16, at(7.5, 8.2, 83), "tkm-ok", "Asset Recovery requirements approved. Priya signed off the requirements document, the build can start.", spot("yes.ok", 65.5, 18), "yes"),
            *(tile(n, lit, lock + (spot(f"yes.{lit.split()[0]}", 90.5, 57) if k < 2 else ""), "tkm-gated" + (" tkm-row" if k > 1 else ""), f"--n:{k};" + at(*[(14.5, 29), (50.9, 29), (14.5, 44), (50.9, 44)][k], 32.6)) for k, (n, lit) in enumerate([(1, "data yes"), (4, "scripts yes"), (2, "yes"), (3, "yes")])))),
        ("prompt", "clay", f'<div class="tkm-prompt" data-lit="all"><p class="tk-line">{wrote.replace(chr(39), chr(8217))}</p><ul>{prompt}</ul></div>'),
        ("code", "peach", sheet("code", screen("system", at(*tokens), "The Mitra design system page.", cls="tkm-screen--back"),
            reply("source", 1.8, at(5, 47, 84), "code", cls="tkm-ph tkm-rise"),
            lift(tokens, "system", (446, 724, 972, 104), 20, (6, 35.5, 86), "code", cls="tkm-no", alt="Colors and tokens. Source: src/index.css.", inner=spot("code.src", 83.6, 38)),
            lift(tokens, "system", (465.5, 847.5, 972, 142), 20, (6, 45.6, 86), "code", cls="tkm-table", alt="A table of tokens with their values in dark and blue."))),
        ("parts", "clay", sheet("parts", f'<div class="tkm-wall" data-lit="parts rules"><p class="tkm-count"><b>120+</b> components</p>{wall}{spot("parts.any", 47, 84)}</div>',
            f'<div class="tk-sheet tkm-book" data-lit="rules"><p>{big(book)}</p><ul>{"".join(f"<li>{big(s)}</li>" for s in laws)}</ul>{spot("parts.book", 83.5, 13)}</div>')),
        ("live", "sage", sheet("live", f'<p class="tk-line tkm-top" style="--top:9.4">{big(live)}.</p>', cut("branding", 270.8, 136.8, 958.6, 401.6, 24, at(9.5, 21, 79), "tkm-form", "A new client's profile: organisation name, industry, website and logo.", lit="new"),
            lift((9.5 - 270.8 * 79 / 958.6, 21 - 136.8 * 79 / 958.6, 1500 * 79 / 958.6), "branding", (276, 213, 474, 104), 16, (4.6, 26.8, 44), "new", alt="Organization name: New organization", inner=spot("live.new", 45, 62)))),
        ("last", "paper", '<div class="tkm-ends">'
            f'<div class="tk-end" data-lit="prompt"><p class="tk-line">{part}</p>{reply("phase", 1.17, point="last.prompt")}</div>'
            f'<div class="tk-end" data-lit="buttons"><p class="tk-line">{care}</p><div class="tkm-buttons">{cut("projects", 1289, 43.7, 165.6, 42.6, 21.5, "--w:21", "", "New Project")}{cut("branding", 1062.8, 468.8, 139.4, 42.4, 21, "--w:17.76", "", "Save profile", spot("last.buttons", 74, 72))}{cut("skills", 1328.8, 32.2, 126.6, 38.4, 19.2, "--w:17.8", "", "Add skill")}</div></div></div>'),
    ]
