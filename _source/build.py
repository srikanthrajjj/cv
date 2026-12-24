"""Builds the static portfolio into the folder given as argv[1]."""
import sys, pathlib, hashlib

OUT = pathlib.Path(sys.argv[1])
EMAIL = "srikanthrajj@gmail.com"
SITE = "https://srikanthgowda.vercel.app"
PLAY = "https://play.google.com/store/apps/details?id=in.wardio.app"
EXT = '<svg class="ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>'
BADGE = "https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png"

FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E"
           "%3Crect width='32' height='32' rx='8' fill='%2316181D'/%3E"
           "%3Ccircle cx='22' cy='10' r='4' fill='%232F48F5'/%3E%3C/svg%3E")


# The parts of the film ask for each other one after the other. This way they all start at once.
# The files of the film, in the order it needs them. The other pages fetch them in the background (assets/hello.js). The music comes after them (hello.js).
FILM = ("world.js kit.js me.js cats.js walk.js street.js lens.js three.min.js me.bin face.webp cats.bin cats.webp props.bin about.js about.css start.webp start-tall.webp "
        "poses.js terrace.js desk.js table.js home.js sound.js screens/work.webp screens/window.webp /assets/window/paint-day.webp /assets/window/paint-night.webp")
# The film's files have an address of their own for every version, so that a browser may keep them for good: /assets/about/<8 signs of a checksum>/world.js.
# There is no such folder. Vercel takes those 8 signs out again (rewrites, below).
ABOUT = "/assets/about/" + hashlib.sha1(b"".join(p.name.encode() + p.read_bytes() for p in sorted((OUT / "assets/about").rglob("*")) if p.is_file())).hexdigest()[:8] + "/"
ABOUT_AHEAD = "".join(f'\n<link rel="modulepreload" href="/assets/about/{f}.js">' for f in ("world", "kit", "me", "cats", "walk", "street", "lens", "three.min")) + "".join(f'\n<link rel="preload" as="fetch" crossorigin href="/assets/about/{f}.bin">' for f in ("me", "cats", "props"))


def head(title, desc, script=(), home=False, path="/", listed=True, style="", about=False):
    js = "".join(f'<script src="/assets/{s}" defer></script>' for s in ([script] if isinstance(script, str) and script else script))
    # The street of the About page has no pictures to enlarge, no letter and no window.
    scripts = "\n".join(f'<script src="/assets/{s}.js" defer></script>' for s in (["visit"] if about else ["visit", "lightbox", "peek", "cv", "site", "window-sound", "room", "letter"]))
    if not about:
        scripts += f'\n<script src="/assets/hello.js" data-film="{FILM}" data-at="{ABOUT}" defer></script>'
    # Every page is the same room: a warm wall, and the place, time and weather under the name.
    brand = '<div class="place"><a class="brand" href="/">Srikanth Gowda</a><p>Bangalore, India</p>' + ("" if about else '<p class="place__time"></p><p class="place__sky"></p>') + ("" if home else f'<a class="place__home" href="/">{CHEV_L}Back to home</a>') + "</div>"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{"" if listed else '<meta name="robots" content="noindex">' + chr(10)}<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A white sliding window with a marble sill, looking out over Bangalore. Srikanth Gowda, senior product designer.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#EADFC9">
<link rel="icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
{f'<link rel="stylesheet" href="/assets/{style}">' + chr(10) if style else ""}<script src="/assets/pages.js" data-until="#{"unicef" if home else "day" if about else "story"}"></script>
{scripts}
{js}{room_gate(home)}{ABOUT_AHEAD if about else ""}
</head>
<body class="room{" about" if about else ""}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap">
  {brand}
  <nav class="nav" aria-label="Main">
    <a class="nav__work" href="/#work">Work</a>
    <a class="nav__about" href="/about"{' aria-current="page"' if about else ""}>{"" if about else '<span class="nav__face" aria-hidden="true"></span>'}About<span class="nav__me"> me</span>{"" if about else '<span class="sr">, my day as a short 3D film</span>'}</a>
    <a class="nav__contact" href="/#contact">Contact</a>
    <a class="nav__cv" href="/assets/cv/Srikanth_Resume.pdf" download="Srikanth_Resume.pdf" aria-label="Download my CV">CV</a>
  </nav>
</div>{"" if about else cv("cv-spot--head")}</header>
<main id="main">
"""


# Search engines may list every page except the CV, which has a phone number in it. A PDF can't say so itself, so the server says it.
# Visitors from the countries in BLOCKED are sent to a short notice (unavailable.html) before any page, or the CV, is served.
# Vercel tells the country from the visitor's internet address, so a VPN gets past it. To open the site to a country again,
# take it off the list. For more than one, put a | between them, as in "US|CA". For nobody, use "none". Then rebuild and push.
# The robots in PREVIEWS only fetch the picture and title for a link someone shares, mostly from the US, so they are let through.
# Google's are not: its rule is that a site which blocks a country must block Google's robots from there too.
BLOCKED = "US"
PREVIEWS = "LinkedInBot|Slackbot|Twitterbot|facebookexternalhit|WhatsApp/|TelegramBot|Discordbot|SkypeUriPreview"
VERCEL = """{
  "cleanUrls": true,
  "trailingSlash": false,
  "redirects": [
    { "source": "/((?!unavailable$|robots.txt$|sitemap.xml$|assets/).*)", "has": [{ "type": "header", "key": "x-vercel-ip-country", "value": "^(BLOCKED)$" }], "missing": [{ "type": "header", "key": "user-agent", "value": ".*(PREVIEWS).*" }], "destination": "/unavailable", "permanent": false },
    { "source": "/assets/cv/(.*)", "has": [{ "type": "header", "key": "x-vercel-ip-country", "value": "^(BLOCKED)$" }], "destination": "/unavailable", "permanent": false }
  ],
  "rewrites": [
    { "source": "/assets/about/([0-9a-f]{8})/(.*)", "destination": "/assets/about/$2" }
  ],
  "headers": [
    { "source": "/assets/cv/(.*)", "headers": [{ "key": "X-Robots-Tag", "value": "noindex" }] },
    { "source": "/admin", "headers": [{ "key": "X-Robots-Tag", "value": "noindex, nofollow" }, { "key": "X-Frame-Options", "value": "DENY" }, { "key": "Referrer-Policy", "value": "same-origin" }] },
    { "source": "/assets/about/([0-9a-f]{8})/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/assets/hello/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=600" }] }
  ]
}
""".replace("BLOCKED", BLOCKED).replace("PREVIEWS", PREVIEWS)
UNAVAILABLE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Not available in your country</title>
<style>
body { margin: 0; min-height: 100vh; display: grid; place-content: center; padding: 24px; box-sizing: border-box; background: #eadfc9; color: #1b1815; font: 17px/1.5 system-ui, sans-serif; text-align: center; }
h1 { margin: 0 0 8px; font-size: 26px; line-height: 1.25; letter-spacing: -0.02em; }
p { margin: 0; color: #5b5347; }
</style>
</head>
<body><main><h1>This site isn’t available in your country.</h1><p>Sorry about that.</p></main></body>
</html>
"""


# Who came by, only for Srikanth. No page links to it, it isn't in the sitemap, and search engines are asked to leave it out.
# assets/admin/admin.js fills it, api/admin.js guards it, and assets/visit.js and api/visit.js do the counting.
ADMIN = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Visitors</title>
<link rel="icon" href="{FAVICON}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/admin/admin.css">
NIGHT
<script src="/assets/admin/admin.js" defer></script>
</head>
<body><main class="ad">
<div class="ad__top"><a href="/">Srikanth Gowda</a><button class="ad__out" type="button" hidden>Sign out</button></div>
<section class="ad__door card" hidden>
  <h1>Visitors</h1>
  <p class="ad__sub">This page is only for Srikanth.</p>
  <form><label for="pass">Password</label><input id="pass" type="password" autocomplete="current-password"><button type="submit">Open</button><p class="ad__say" role="alert"></p></form>
</section>
<section class="ad__in" hidden>
  <h1>Visitors</h1>
  <p class="ad__sub">Who came by, by the day in Bangalore. A person counts once a day, and your own visits don't count.</p>
  <div class="ad__miss card" style="margin-top:24px" hidden>
    <p class="none" data-for="setup">This page has no password yet. In Vercel, open the project's settings, then Environment Variables, and add ADMIN_PASSWORD with 12 characters or more. It works after the next time the site goes live.</p>
    <p class="none" data-for="store">The password works. The place to keep the visits isn't connected yet, so nothing is counted so far.</p>
    <p class="none" data-for="later">The numbers didn't arrive. Reload the page in a moment.</p>
  </div>
  <div class="ad__days" role="group" aria-label="Which days" hidden><button type="button" value="1" aria-pressed="false">Today</button><button type="button" value="7" aria-pressed="true">7 days</button><button type="button" value="30" aria-pressed="false">30 days</button><button type="button" value="90" aria-pressed="false">90 days</button></div>
  <div class="ad__all" hidden>
    <dl class="tiles">{"".join(f'<div class="card"><dt>{t}</dt><dd data-n="{k}">0<small></small></dd></div>' for k, t in [("people", "Visitors"), ("views", "Pages opened"), ("lands", "Countries"), ("cv", "CV downloads")])}</dl>
    <section class="chart card"><h2>Visitors per day</h2><div class="cols" role="img" tabindex="0"></div><p class="cols__days" aria-hidden="true"></p>
      <details><summary>Show as a table</summary><table class="perday"><thead><tr><th scope="col">Day</th><th scope="col">Visitors</th><th scope="col">Pages opened</th></tr></thead><tbody></tbody></table></details></section>
    <div class="ad__two">
      <div><section class="card"><h2>Where they come from</h2><div class="from"></div></section>
      <section class="card"><h2>What they open</h2><div class="page"></div></section></div>
      <div><section class="card"><h2>How they found you</h2><div class="via"></div><p class="ad__tip">Add <code>?from=acme</code> to a link you send, and its visits show up here as acme.</p></section>
      <section class="card"><h2>Phone or computer</h2><div class="on"></div></section></div>
    </div>
    <section class="last card"><h2>Latest visits</h2><p class="none">Nobody yet in these days.</p><div class="wide"><table><thead><tr><th scope="col">Bangalore time</th><th scope="col">Place</th><th scope="col">First page</th><th scope="col">Came from</th><th scope="col">On</th></tr></thead><tbody></tbody></table></div><button class="more" type="button" hidden>Show more</button></section>
    <p class="ad__foot">Towns are a guess from the internet connection and can be off, more so with a VPN. No names or internet addresses are kept.</p>
  </div>
</section>
</main></body>
</html>
"""


def cv(where=""):
    """Download my CV: a paper pocket with the first page sticking out. assets/cv.js drops the page into a slot at the bottom of the screen."""
    return f"""<div class="cv-spot {where}"><a class="cv" href="/assets/cv/Srikanth_Resume.pdf" download="Srikanth_Resume.pdf">
    <span class="cv__sheet"><img src="/assets/cv/page.webp" alt="" width="330" height="467" decoding="async"></span>
    <span class="cv__pocket"><b class="cv__name">Download my CV</b><small>PDF, 2 pages</small></span>
   </a><span class="cv__said sr" role="status"></span></div>"""


CONTACT = f"""
<section class="contact post" id="contact"><div class="wrap">
  <h2>Let's talk about your hard problem.</h2>
  <p class="post__lede">I'm open to senior product design roles. The quickest way to reach me is email.</p>
  <div class="post__stage">
    <form class="post__letter" action="mailto:{EMAIL}" method="get">
      <input type="hidden" name="subject" value="A letter from your website">
      <div class="post__sheet">
        <label class="post__dear" for="letter">Dear Srikanth,</label>
        <textarea class="post__text" id="letter" name="body" maxlength="1200" placeholder="What are you working on?"></textarea>
        <div class="post__ends">
          <div class="post__starts" role="group" aria-label="Start the letter for me">
            <button type="button" data-start="We're hiring a senior product designer, and I'd like to talk to you about the role.">A role</button>
            <button type="button" data-start="I have a project that needs a designer. The hard part is ">A project</button>
            <button type="button" data-start="I was looking through your work and wanted to say hello.">Just hello</button>
          </div>
          <button class="btn post__send">Post it</button>
        </div>
      </div>
    </form>
    <div class="post__sent" hidden>
      <svg class="post__mark" viewBox="0 0 230 130" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="65" cy="65" r="60"/><circle cx="65" cy="65" r="40" stroke-width="1.6"/>
        <path d="M130 34q12-9 24 0t24 0 24 0 24 0M133 50q12-9 24 0t24 0 24 0 21 0M134 66q12-9 24 0t24 0 24 0 20 0M133 82q12-9 24 0t24 0 24 0 21 0M130 98q12-9 24 0t24 0 24 0 24 0"/></g>
        <path id="mark-arc" d="M18.5 65a46.5 46.5 0 0 1 93 0" fill="none"/><path id="mark-arc-2" d="M10.5 65a54.5 54.5 0 0 0 109 0" fill="none"/>
        <g fill="currentColor" text-anchor="middle"><text class="post__mark-ring"><textPath href="#mark-arc" startOffset="50%">BANGALORE</textPath></text><text class="post__mark-ring"><textPath href="#mark-arc-2" startOffset="50%">PARAKEET POST</textPath></text>
        <text class="post__mark-day" x="65" y="63"></text><text class="post__mark-time" x="65" y="79"></text></g>
      </svg>
      <h3 class="post__thanks" tabindex="-1">Stamped and ready to go.</h3>
      <p class="post__acts"><button type="button" class="post__again">Write another</button><button type="button" data-copy>No email app? Copy my address</button></p>
    </div>
    <div class="post__box" aria-hidden="true">
      <img src="/assets/letter/box.webp" alt="" width="360" height="456" loading="lazy" decoding="async">
      <div class="post__flap"></div>
      <img class="post__hood" src="/assets/letter/hood.webp" alt="" width="360" height="456" loading="lazy" decoding="async">
      <div class="post__plate"><small>Next collection</small><b>When you post</b></div>
    </div>
    <div class="post__layer" aria-hidden="true"></div>
    <div class="post__air" aria-hidden="true"><div class="post__bird" hidden></div></div>
    <div class="post__address" hidden><span class="post__by">By parakeet post</span><b>Srikanth Gowda</b><span>Bangalore, India</span><img src="/assets/letter/stamp.webp" alt="" width="150" height="184" loading="lazy"></div>
  </div>
  <p class="post__hint"><span class="post__hint-drag">Write a line, then drag the letter to the box.</span><span class="post__hint-tap">Write a line, then post it.</span> The parakeet brings it up to me.</p>
  <p class="post__else">Or write to <a href="mailto:{EMAIL}">{EMAIL}</a><button type="button" data-copy>Copy</button></p>
</div></section>
<footer class="foot"><div class="foot__me"><span class="visits" hidden></span></div></footer>
</main>
<button type="button" class="totop" aria-label="Back to top" hidden>
  <svg class="totop__ring" viewBox="0 0 48 48" aria-hidden="true"><circle class="totop__track" cx="24" cy="24" r="21"/><circle class="totop__fill" cx="24" cy="24" r="21"/></svg>
  <svg class="totop__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>
  <span class="totop__label">Back to top</span>
</button>
</body>
</html>
"""

NDA = '<figcaption class="figcap">{}</figcaption>'

def process_nav(title, steps):
    return f'<nav class="process" aria-labelledby="pr"><h2 class="process__title" id="pr">{title}</h2><ol>' + "".join(
        f'<li><a href="#step-{i+1}"><b>{t}</b><span>{d}</span></a></li>' for i, (t, d) in enumerate(steps)) + "</ol></nav>"


# ---------------------------------------------------------------- mocks

STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>'
STARS5 = '<span class="stars5" role="img" aria-label="5 out of 5 stars">' + STAR * 5 + '</span>'

ALT = {
 "ward-home": "Wardio ward screen. A banner says Riya is back for follow-up today in OPD, above a 3D hospital bed with an Admit a patient button.",
 "patients": "Patients list with 54 cases. Each card has a photo, age, a short title like Wrist drop after a night out, a subject tag and a level.",
 "history": "History checklist. The student chooses what to ask, grouped into presenting complaint, history, review of systems and pain.",
 "history-chat": "History step as a chat. The student asks how it started and the patient answers: he fell asleep with his arm over a chair and woke with a limp wrist.",
 "exam": "Physical examination on a 3D body. Tapping the wrist opens checks for wrist movements and hand sensation.",
 "lab": "At the lab. Four tests show live status, with a tip that cultures go before the first dose of antibiotic.",
 "treatment": "Treatment step. Choose all that apply, such as oral steroids, physiotherapy, a plaster cast or a wrist splint.",
 "discharge": "Discharge screen. Karthik is ready to go home. Diagnosis: radial nerve palsy, with the message You got there.",
 "ask-thinking": "Ask Ananya, the AI tutor. A student asks how to treat a patient with leukemia, and the reply bubble says it is working out what to do.",
 "ask-answer": "Ask Ananya answer on treating leukemia, in short sections: immediate steps, definitive treatment, long-term management. The header shows 49 questions left today.",
 "ask-sources": "End of an Ask Ananya answer: a note to verify against current guidelines, follow-up chips, the textbook source, a related case to open, and a Quiz me button.",
 "ask-quiz-options": "Quiz options: choose 3, 5 or 10 questions and easy, medium or hard, then start the quiz.",
 "ask-quiz": "Quick quiz, question 1 of 5. A clinical question about a child with acute leukemia, with four options.",
 "ask-feedback": "The same quiz question after answering. The right option is highlighted, the chosen wrong one is marked, and an explanation starts below.",
 "viva": "Practice, Viva tab. Choose your examiner: Dr Arjun Mehta, calm, friendly, supportive and clear, with a speaker button.",
 "games": "Practice, Games tab. Short drills, most under a minute: Mystery Wheel, What's your next move, Risk or Reveal, True or False Sprint.",
 "wheel": "Mystery Wheel game. One spin, one question, with subjects like anatomy, pharmacology, pathology and clinical on the wheel.",
 "mcq": "MCQs practice. Accuracy ring, then subjects by year with about 200 questions each. All questions are free.",
 "leave": "A sheet over the history step: You are in the middle of this one. Continue the case, or leave early and pick up next time.",
 "discharged": "The discharge file. A list of past patients with their case title, date and outcome, including famous cases.",
 "rank": "Your rank: Junior Resident with 430 points, 270 more to Senior Resident, and how to earn points from your own ward.",
 "league": "League leaderboard, all time. A podium for the top three, then a list with the student's own row pinned at the bottom. Other students' names are blurred.",
 "pocket": "Offline Ward Pocket: normal values and quick clinical reference cards that work without network.",
 "logbook": "Logbook with offline mode, a big Log a patient case button, Export PDF, counters for practicals and skills, and recent entries.",
 "timer": "Study timer: how long are you studying. 45 minutes selected, split into 2 blocks with 5 minute breaks.",
 "learn": "Learn: type any topic and Ananya builds a lesson around it. Below, recommended lessons like ACS at a glance and Beta blockers in clinic.",
 "lesson-doc": "Lesson from document: upload a PDF, upload photos or take photos of pages, with a clear note that reading documents is still in development.",
}


PHONE_ICONS = ('<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>'
               '<svg viewBox="0 0 16 12"><path d="M8 0C5 0 2.3 1.2.3 3.1l1.6 1.9a8.8 8.8 0 0 1 12.2 0l1.6-1.9C13.7 1.2 11 0 8 0zm0 4.4c-1.8 0-3.5.7-4.8 1.9l1.6 1.9a4.9 4.9 0 0 1 6.4 0l1.6-1.9C11.5 5.1 9.8 4.4 8 4.4zm0 4.4c-.8 0-1.6.3-2.2.8L8 12l2.2-2.4c-.6-.5-1.4-.8-2.2-.8z"/></svg>'
               '<svg viewBox="0 0 26 12"><rect x=".6" y=".6" width="22" height="10.8" rx="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".5"/><rect x="2.4" y="2.4" width="16.5" height="7.2" rx="1.6"/><rect x="23.7" y="4" width="1.8" height="4" rx=".9" opacity=".5"/></svg>')
DARK_TOP = {"ward-home", "patients", "leave", "games", "ask-answer", "ask-thinking", "viva", "ask-sources", "ask-quiz-options", "ask-quiz", "mcq", "timer", "ask-feedback", "wheel", "discharged", "pocket", "logbook", "rank", "league", "learn", "lesson-doc"}


def shot(name, cls="", lazy=True):
    """A real Wardio screen inside a phone frame. Status bar is redrawn clean (no low battery or notification icons)."""
    ld = ' loading="lazy"' if lazy else ''
    tone = " on-dark" if name in DARK_TOP else ""
    return (f'<div class="dev {cls}"><div class="dev__body"><div class="dev__screen{tone}">'
            f'<img src="/assets/wardio/{name}.webp" alt="{ALT[name]}" width="720" height="1569"{ld} decoding="async">'
            f'<div class="dev__sb" aria-hidden="true"><span>10:48</span><span class="dev__ic">{PHONE_ICONS}</span></div>'
            f'</div></div></div>')


MOCK_WARDIO = f"""
<div class="stage stage--phones"><div class="devs3">
 {shot("ward-home", "dev--side", lazy=False)}{shot("history-chat", "dev--main", lazy=False)}{shot("discharge", "dev--side", lazy=False)}
</div></div>"""

# Written reviews on Google Play (December 2026), word for word. Two one-word ones are left out.
REVIEWS_TOP = [
 ("Prabhat V.", "Sep 2026", "Wonderful app. It totally replicates the way questions are asked in final prof viva. A game-changer for viva prep!!!! Once you solve a case on this app, you get confident in it."),
 ("Sanket N.", "Oct 2026", "very good app for medical students"),
 ("Omkar D.", "Oct 2026", "great app, i started using it today and I had great experience of learning as real rounds and attending patients"),
 ("Akshaya J.", "Oct 2026", "Absolutely loving this app"),
]
REVIEWS_BOTTOM = [
 ("Omkar N.", "Sep 2026", "This is what a medical student want ... This app is going to increase my practical knowledge by 10x"),
 ("Afreed M.", "Oct 2026", "amazing for learning"),
 ("Hamza I.", "Dec 2026", "it looks like real Emergency room but it seem ik can use only well educated person not biginer"),
 ("Shreepriya N.", "Oct 2026", "very helpful"),
 ("Ubaidur R.", "Oct 2026", "fabulous app"),
]
REVIEWS = REVIEWS_TOP + REVIEWS_BOTTOM


def review_cell(n, d, t, i, hidden=False):
    ini = "".join(w[0] for w in n.replace(".", "").split()[:2]).upper()
    ah = ' aria-hidden="true"' if hidden else ""
    return (f'<figure class="rvm__cell"{ah}><figcaption><span class="rvm__av rvm__av--{i % 4}" aria-hidden="true">{ini}</span>'
            f'<span class="rvm__who"><b>{n}</b><span>Google Play, {d}</span></span>{STARS5}</figcaption>'
            f'<blockquote><p>"{t}"</p></blockquote></figure>')


def rvm_html():
    rows = []
    for k, (items, cls) in enumerate(((REVIEWS_TOP, "rvm__row--l"), (REVIEWS_BOTTOM, "rvm__row--r"))):
        base = k * 2
        once = "".join(review_cell(n, d, t, base + i) for i, (n, d, t) in enumerate(items))
        twice = "".join(review_cell(n, d, t, base + i, hidden=True) for i, (n, d, t) in enumerate(items))
        rows.append(f'<div class="rvm__row {cls}"><div class="rvm__track" style="--dur:{len(items) * 9}s">{once}{twice}</div></div>')
    return f'<div class="rvm">{"".join(rows)}</div>'


def reviews_block():
    return f"""
<section class="reviews" aria-labelledby="rv">
 <div class="reviews__head">
  <h2 id="rv">What students say</h2>
  <a class="rating rating--play" href="{PLAY}" target="_blank" rel="noopener" aria-label="Wardio, rated 4.9 out of 5 on Google Play (opens in a new tab)"><span class="rating__num">4.9</span>{STARS5}<img class="rating__badge" src="{BADGE}" alt="" width="646" height="250" decoding="async"></a>
 </div>
 {rvm_html()}
</section>"""


WALK = [
 ("patients", "Pick a patient", "54 cases so far, each with a face, a short story and a level."),
 ("history-chat", "Take the history", "Choose your questions. The patient answers in their own words."),
 ("exam", "Examine", "Tap the body to check the part that matters."),
 ("lab", "Order tests", "Results come back like a real lab, with a tip on the way."),
 ("treatment", "Treat", "Choose everything you would do. Unsafe calls get flagged."),
 ("discharge", "Discharge", "Get it right and send the patient home."),
]


def walk_block():
    items = "".join(
        f'<li><a class="walk__img" href="/assets/wardio/{n}.webp">{shot(n)}</a><h3>{t}</h3><p>{d}</p></li>'
        for n, t, d in WALK)
    return f"""
<figure class="walk-fig">
 <figcaption class="walk-fig__cap"><b>How a case flows</b><span>Real screens from the live app. Tap a screen to see it full size.</span></figcaption>
 <ol class="walk">{items}</ol>
</figure>"""


CHEV_L = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5"/></svg>'
CHEV_R = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5L13 10l-5.5 5.5"/></svg>'


def gallery(title, intro, items):
    """A row of phones, each with one small design detail underneath."""
    lis = "".join(
        f'<li><a class="gal__img" href="/assets/wardio/{n}.webp">{shot(n)}</a><b>{t}</b><span>{d}</span></li>'
        for n, t, d in items)
    return f"""
<figure class="gal">
 <div class="gal__head">
  <figcaption><b>{title}</b><span>{intro}</span></figcaption>
  <div class="gal__nav"><button type="button" class="gal__btn" data-dir="-1" aria-label="Show previous screens">{CHEV_L}</button><button type="button" class="gal__btn" data-dir="1" aria-label="Show more screens">{CHEV_R}</button></div>
 </div>
 <ol class="gal__row">{lis}</ol>
 <script src="/assets/gal.js" defer></script>
</figure>"""


GAL_ASK = gallery("Ask Ananya, the AI tutor", "It shows its work, names its sources and turns every answer into practice.", [
 ("ask-thinking", "Says what it's doing", "While it thinks, it tells you what it's working out. No empty spinner."),
 ("ask-answer", "Built to scan", "Short sections, first steps first. The daily limit sits in the header, so it never surprises."),
 ("ask-sources", "Names its source", "Each answer shows the textbook it follows, a safety note, and a related case to try."),
 ("ask-quiz-options", "Quiz me", "Any answer becomes a quiz. Pick 3, 5 or 10 questions and a difficulty."),
 ("ask-quiz", "One question at a time", "Clinical questions, written the way exams ask them, with progress on top."),
 ("ask-feedback", "Explains straight away", "Answer, and it shows the right option and why, before you move on."),
])

# Image stream header for the Wardio page: two rails of real screens flying out of a vanishing point.
# Adapted from the Image Stream Hero idea on 21st.dev, rebuilt as plain HTML and CSS keyframes.
# Corridor geometry, in units of --u (1u = 1% of a 1440 by 700 scene, see .ws__scene).
# Cards are drawn at their exit size, so they only ever shrink: no upscaled, blurry frames.
STREAM_PATH = dict(perspective=45, cardHeight=70, birthHeight=3, railBirth=-6, railExit=110,
                   fan=2.5, turnBirth=6, turnExit=20, stops=24)
STREAM_SCREENS = ["ward-home", "ask-answer", "history-chat", "viva", "exam", "games", "lab", "league",
                  "treatment", "wheel", "discharge", "ask-sources", "patients", "logbook", "rank",
                  "mcq", "discharged", "ask-quiz", "pocket", "timer", "ask-thinking", "learn", "lesson-doc"]


def stream_keyframes(d, name, p):
    steps = []
    for i in range(p["stops"] + 1):
        u = i / p["stops"]
        scale = (p["birthHeight"] / p["cardHeight"]) * (p["cardHeight"] / p["birthHeight"]) ** u
        z = p["perspective"] * (1 - 1 / scale)
        rail = p["railExit"] - (p["railExit"] - p["railBirth"]) * (1 - u) ** p["fan"]
        turn = p["turnBirth"] + (p["turnExit"] - p["turnBirth"]) * u
        fog = min(1.0, 0.1 + u * 3.0)
        steps.append(f"{u * 100:.2f}%{{transform:translate3d(calc(var(--u) * {d * rail:.2f}),0,calc(var(--u) * {z:.2f})) rotateY({-d * turn:.2f}deg);opacity:{fog:.2f}}}")
    return f"@keyframes {name}{{{''.join(steps)}}}"


def wardio_stream(cards=7, speed=26, axis=54):
    p = STREAM_PATH
    h = p["cardHeight"]
    w = round(h * 720 / 1569, 2)
    css = stream_keyframes(1, "wsR", p) + stream_keyframes(-1, "wsL", p)
    css += (f".ws__card{{left:50%;top:{axis}%;width:calc(var(--u) * {w});height:calc(var(--u) * {h});"
            f"margin-left:calc(var(--u) * {-w / 2});margin-top:calc(var(--u) * {-h / 2});border-radius:calc(var(--u) * {h * 0.045:.2f});"
            f"animation-duration:{speed}s}}")
    css += ".ws__rail--r .ws__card{animation-name:wsR}.ws__rail--l .ws__card{animation-name:wsL}"
    rails = []
    n = len(STREAM_SCREENS)
    for side, off, shift in (("r", 0, 0.0), ("l", n // 2, 0.5)):
        items = []
        for i in range(cards):
            name = STREAM_SCREENS[(i + off) % n]
            delay = -((i + shift) * speed) / cards
            items.append(f'<div class="ws__card" style="animation-delay:{delay:.2f}s"><img src="/assets/wardio/s/{name}.webp" alt="" width="640" height="1395" decoding="async"></div>')
        rails.append(f'<div class="ws__rail ws__rail--{side}">{"".join(items)}</div>')
    return f"""<div class="ws" style="--axis:{axis}%">
 <style>{css}</style>
 <div class="ws__scene" aria-hidden="true"><div class="ws__cam" style="perspective:calc(var(--u) * {p['perspective']});perspective-origin:50% {axis}%"><div class="ws__world">{''.join(rails)}</div></div></div>
 <div class="ws__copy">
  <p class="ws__title">Real patients.<br>Real decisions.</p>
  <a class="ws__pill" href="{PLAY}" rel="noopener"><b>4.9</b> on Google Play</a>
 </div>
 <script src="/assets/ws.js" defer></script>
</div>"""



# ---------------------------------------------------------------- Illuminaite
IALT = {
 "il-home": "Aisha's home in the employee portal: What can I help with today, then her open requests, what needs her reply and the common requests she can start.",
 "il-ask": "Aisha's VPN conversation after three short questions. An Activity panel on the right shows the checks Illuminaite is running: network connection, VPN authentication, similar incidents and recent gateway changes.",
 "il-propose": "Findings in plain words, a note that the root cause is not confirmed yet, and a proposed fix, Refresh VPN session, marked low impact and reversible, waiting for her OK.",
 "il-handoff": "A handoff prepared for Network support after the fix did not work: the conversation, what was tried, key facts such as 8 of 12 reports look related and the 07:40 policy change, and a send button.",
 "il-home-rahul": "Rahul's home in network support: an ask bar, a banner that 189 VPN requests look related, queue numbers, priority requests, active incidents and recommendations.",
 "il-case": "Case R-2041 for Aisha's VPN: summary with the likely cause at 82 percent confidence, a recommended fix that needs approval, impact, risk, evidence and time, the affected path and the agent's run.",
 "il-cmdb": "The CMDB service map: Intranet (SharePoint) and the services it depends on, with service health at 50 percent, incidents and the affected path.",
 "il-dark": "Ravi's Service Operations home in dark mode, built from the same theme tokens.",
 "il-sb": "Storybook open on the Data grid component: a sidebar of foundations, components, patterns and pages, a live preview of the component, and a Controls panel with its props.",
 "il-theme": "Storybook Foundations, colours: the light theme surfaces, text, lines and brand green, each shown with its token name and value.",
 "il-sb-pages": "Storybook Pages by persona: Service Operations (Ravi) selected, listing nine screens from Home to Data model, with the flow designer shown in the preview.",
 "il-ops-home": "Ravi's Service Operations home: one ask bar, a What's important feed with a major incident, SLA breaches, SLA risk, unassigned items and items waiting on him, counts for the day, and the open queue.",
 "il-ai-agents": "The AI agents page in Ravi's admin side: 31 new incidents routed by rule to VPN self-heal, Triage agent or Service desk, and agents that work alongside, each with runs, completion rate and autonomy level.",
 "il-guardrails": "Agent guardrails: safety rules such as checking caller text for instructions and handing off P1s, privacy rules such as masking personal data, and limits on steps per run and daily spend, each with how often it stepped in this week.",
 "il-flow-designer": "The flow designer canvas for a high-priority incident response: a start trigger, find affected CMDB items, check for a pending change, ask the change owner, notify the on-call team and add a work note, with a prompt to change the flow in plain words and Test and Turn off buttons.",
 "rv-chat": "Incident INC-3094 open in the middle, with the Illuminaite chat docked on the right. It suggests the next step, lists two similar incidents and has drafted an update for the caller.",
 "rv-chain": "The CMDB service map with the gateway vpn-lon-1 selected. Everything it touches stays bright and is joined by lines, the rest is faded.",
 "rv-test": "The flow designer after a test: a bar says the test on INC001024 passed with 4 steps, and nothing was changed or sent. Turn on is at the top right.",
 "rv-forms": "Form configuration: record actions in a table with their conditions, roles and placement, and the settings of one action, renamed to Mark as fixed, on the right.",
 "rv-levels": "Guardrails page, scrolled to the table What each autonomy level allows: reading, changing records and contacting people, for suggest only, ask first and act on its own.",
 "rv-connect": "Client onboarding, step 1, Connect: what will be read from the client's ServiceNow, and how to make a login that can only read.",
 "rv-asks": "Client onboarding, step 3, Understand: incidents, fields, groups, articles and rules flow from ServiceNow to Illuminaite, and a panel says 9 things only you can answer.",
 "rv-prove": "Client onboarding, step 4, Prove: the last 30 days replayed as a bar chart, agreement with people at 87 percent, and a yellow note that agents got 56 of these wrong.",
 "rv-golive": "Client onboarding, step 5, Go live: Device Support suggested as the first team, and three stages, alongside, both ways and switched over.",
 "rv-type": "The ticket list after typing unassigned p2. The words have turned into two filters, and four incidents are left.",
 "rv-long": "The ticket list with a very long title that breaks into two lines, and a long description and name that are cut with dots.",
 "rv-empty": "The ticket list with no rows: the headings stay, and a line says No incidents match.",
 "rv-play": "The ticket list sorted by SLA. Four incidents are late, in red, with how long ago.",
 "rv-bulk": "The ticket list with three rows ticked and a bar at the bottom: Triage, Assign to, State, Priority, Cancel incidents, Clear.",
 "rv-dark": "The same ticket list in dark mode.",
 "il-cmdb3d": "The CMDB service map in 3D: Intranet (SharePoint) selected, with health lamps, incident counts, service health at 50 percent, and Map, Flow, Layers, Impact and 3D view buttons.",
}


def ishot(name, lazy=True):
    ld = ' loading="lazy"' if lazy else ''
    alt = IALT.get(name) or next(a for key, _, _, a in ILL_FLOW if key == name)
    return f'<img class="wshot" src="/assets/illuminaite/{name}.webp" alt="{alt}" width="1600" height="1000"{ld} decoding="async">'


def ifig(names, cap):
    imgs = "".join(f'<a href="/assets/illuminaite/{n}.webp">{ishot(n)}</a>' for n in names)
    cls = "mfig mfig--pair" if len(names) > 1 else "mfig"
    return f'<figure class="{cls}"><div class="mfig__imgs">{imgs}</div><figcaption>{cap}</figcaption></figure>'


SN_FLOW = "https://www.servicenow.com/docs/r/washingtondc/build-workflows/create-flow.html"
SN_FIELD = "https://www.servicenow.com/community/developer-articles/why-your-mandatory-fields-aren-t-really-mandatory-and-how-to-fix/ta-p/3492162"
ILL_BOOK = "https://illuminaite-new.vercel.app/storybook"

# A major incident in Illuminaite, end to end, as numbered steps (real screens from the live demo)
ILL_FLOW = [
 ("il-flow-1", "Spotted", "Illuminaite notices 189 VPN requests share one pattern and says why: same symptom, same start, same device, same gateways. Nothing changes for employees until Rahul confirms.",
  "Possible major incident: 189 VPN requests look related, with why Illuminaite grouped them, a Confirm as major incident button, and who is affected by team, location and device."),
 ("il-flow-2", "Investigated", "Confirmed as MI-0042. Above 100 people it becomes P1 and the head of IT Ops is told. The summary gives the likely cause at 82% confidence, and the next step waits for approval.",
  "Major incident MI-0042: auto-escalated to P1, live counts, a summary with the likely cause at 82% confidence, a recommended next step that needs approval, and the assistant docked on the right."),
 ("il-flow-3", "Evidence", "Every claim is labelled as a verified fact or a hypothesis, with its source and time. A timeline shows who did what, person or AI.",
  "Evidence table with five verified facts and two hypotheses, each with a source and time, and a timeline from the 07:40 policy change to the recommended fix."),
 ("il-flow-4", "Approve", "Impact, risk, undo and time, in one place, before anything runs. The AI proposes. A person decides.",
  "Approve fix dialog: restore trust for Device CA 1 on the VPN gateway, with impact, risk, undo and time, and Cancel or Approve and run."),
 ("il-flow-5", "Pilot first", "The fix reaches 20 IT laptops first. Only when they pass, and Rahul says so, does it go to everyone. Undo is always written next to the button.",
  "Rolling out: the pilot of 20 laptops is done with no errors, everyone affected is waiting, with a Continue to everyone button and the undo written beside it."),
 ("il-flow-6", "Fixed, people told", "The working fix confirms the cause. Illuminaite drafts a plain message for all 194 people, and one click resolves every linked request.",
  "Fixed and verified: resolve all 194 linked requests with a ready message to each person, and a written update ready to send."),
]


def ill_walk(key, label, steps, cls="", cap=""):
    """Screens that go by themselves (feat--auto, feat.js). A step is (picture, name, words, the part to move in on: x, y, w, h on a screen of 1600 by 1000).
    Words are one text, or two: the problem and what was designed instead, which stand side by side."""
    tabs, panels = [], []
    for k, (pic, name, words, (x, y, w, h)) in enumerate(steps):
        on, i = k == 0, f"{key}-{k + 1}"
        z = max(1.04, min(1600 / w, 1000 / h, 2.1) * 0.97)
        fx, fy = (min(1, max(0, (c * z - 0.5) / (z - 1))) * 100 for c in ((x + w / 2) / 1600, (y + h / 2) / 1000))
        tabs.append(f'<button type="button" role="tab" id="ft-{i}" aria-controls="fp-{i}" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}"><span class="feat__n">{k + 1}</span><b>{name}</b></button>')
        said = f"<p><b>{name}.</b> {words}</p>" if isinstance(words, str) else f'<div class="feat__two"><p><b>The problem</b>{words[0]}</p><p><b>The design</b>{words[1]}</p></div>'
        panels.append(f'<div class="feat__panel{" is-on" if on else ""}" role="tabpanel" id="fp-{i}" aria-labelledby="ft-{i}"{"" if on else " hidden"}>'
                      f'<a class="feat__img" href="/assets/illuminaite/{pic}.webp" style="--x:{fx:.1f}%;--y:{fy:.1f}%;--z:{z:.2f}">{ishot(pic).replace("wshot", "feat__shot")}</a>{said}</div>')
    note = f"<figcaption>{cap}</figcaption>" if cap else ""
    return f'''<figure class="feat feat--flow feat--auto {cls}">
 <div class="feat__tabs" role="tablist" aria-label="{label}">{''.join(tabs)}</div>
 <div class="feat__stage">{''.join(panels)}</div>{note}
 <script src="/assets/feat.js" defer></script>
</figure>'''


# Ravi's six problems, each with what was designed instead. The same order as the talk.
ILL_FIX = [
 ("il-ai-agents", "Sorting new tickets", ("Somebody has to read every new ticket and pick a category, a priority and a team. Then the next one, all morning.",
  "Each incident goes to the first agent whose rule fits, and it's sorted in seconds. The critical ones still go straight to a person."), (300, 290, 1280, 355)),
 ("rv-chat", "Working on one", ("The answer is rarely in the ticket. It's in another tab, in an old case, or in a colleague's head.",
  "The chat on the right already knows which ticket is open. Ravi asks what to do next, finds similar ones and gets the update for the caller written, all in one place."), (1010, 330, 590, 640)),
 ("rv-chain", "What else breaks", ("The CMDB lists everything IT runs. But a list can't show what goes down with it when one gateway fails.",
  "So it's a map. Click one gateway and its whole chain lights up: 7 items depend on it, including 3 services. It turns in 3D too."), (320, 420, 1260, 490)),
 ("rv-test", "Automation", ("One small flow, built by hand, takes 23 steps in ServiceNow's own guide.",
  "Ravi types what should happen. The steps get built and tried on a real ticket, and nothing goes out until he turns it on."), (420, 60, 1180, 560)),
 ("rv-forms", "Forms", ("Every team wants its own form, and a rule for one field can sit in four different places.",
  "One place for all of it. Rename a button, set who sees it and when, and it changes on the ticket straight away."), (320, 150, 1260, 420)),
 ("rv-levels", "How far AI may go", ("Would you let AI loose on all this? Ravi wouldn't either.",
  "Every agent has a level: suggest only, ask first, or act on its own. It never contacts a person without a yes. Above them sit guardrails that mask personal data and cap what a run may do and cost."), (320, 735, 990, 250)),
]

# Bringing a client over from ServiceNow. Meridale Logistics is the demo's sample client.
ILL_MOVE = [
 ("rv-connect", "Only read", "It starts with a login that can only read. The client's own admin makes it, so nobody shares a password, and nothing in their ServiceNow can change.", (1060, 180, 540, 590)),
 ("rv-asks", "Ask little", "Most of it is worked out from their data. What's left are nine questions only the client can answer, each with a suggestion next to it.", (310, 190, 1270, 480)),
 ("rv-prove", "Replay their month", "The last 30 days run again, each incident as it arrived, before anyone had touched it. 676 had a fix ready, 1,348 were sorted and sent on, 82 went straight to a person.", (310, 190, 880, 290)),
 ("rv-prove", "Show the mistakes", "87% went to the team their own people chose. 56 went wrong, and that is on the same screen, with the reason and a button that says Teach it, and replay.", (1000, 180, 580, 420)),
 ("rv-golive", "One team first", "It suggests a team with enough work to notice and results that are already good. It runs next to ServiceNow, only suggests, and can be turned off in one click.", (310, 190, 1270, 560)),
]

# The ticket list in the states a drawn prototype would not have had. Live examples from Storybook.
ILL_LIST = [
 ("rv-type", "Whatever you type", "Plain words turn into filters while you type, so you can see what it understood.", (60, 60, 1160, 620)),
 ("rv-long", "A long name", "A title can wrap. A row can't, so it's cut with dots and the columns stay where they are.", (60, 30, 1180, 640)),
 ("rv-empty", "An empty list", "The headings stay and one line says why it's empty, so it doesn't look broken.", (60, 40, 1480, 640)),
 ("rv-play", "Already late", "Late tickets come first, in red, and say how late they are.", (780, 60, 780, 560)),
 ("rv-bulk", "Three at once", "Tick a few and the actions come to you, with triage first.", (60, 440, 1340, 560)),
 ("rv-dark", "In the dark", "The same part with other tokens. Nothing is drawn twice.", (60, 40, 1480, 920)),
]


def ill_flow():
    return ill_walk("mi", "A major incident, step by step", [(key, name, text, spot) for (key, name, text, alt), spot in zip(ILL_FLOW, (
        (290, 60, 1270, 400), (270, 370, 910, 460), (270, 160, 910, 400), (440, 270, 720, 460), (270, 380, 910, 420), (270, 260, 910, 400)))])


def ill_count():
    """23 steps in ServiceNow's guide, 5 here."""
    many = "".join(f'<li style="--i:{i}"></li>' for i in range(23))
    few = "".join(f'<li style="--i:{i}"><b>{i + 1}</b>{t}</li>' for i, t in enumerate(("AI", "Flow designer", "New flow", "Type it", "Build it")))
    return f'''<figure class="il-count">
 <div><p><b>23</b><span>steps in ServiceNow's guide</span></p><ol class="il-count__many" aria-hidden="true">{many}</ol></div>
 <div><p><b>5</b><span>steps here</span></p><ol class="il-count__few">{few}</ol></div>
 <figcaption>One small flow, from the menu to a saved draft. Counted from <a href="{SN_FLOW}">Create a flow</a> in ServiceNow's documentation, and in the live demo.</figcaption>
</figure>'''


def afig(img, spots, cap):
    dots = "".join(f'<span class="afig__dot" data-n="{i+1}" style="left:{x}%;top:{y}%">{i+1}</span>' for i, (x, y, t, d) in enumerate(spots))
    items = "".join(f'<li data-n="{i+1}"><span class="afig__n">{i+1}</span><div><b>{t}</b><span>{d}</span></div></li>' for i, (x, y, t, d) in enumerate(spots))
    return f"""<figure class="afig">
 <div class="afig__img">{img}<div class="afig__dots" aria-hidden="true">{dots}</div></div>
 <figcaption><span>{cap}</span></figcaption>
 <ol class="afig__list" aria-label="What each part does">{items}</ol>
</figure>"""


# Ravi's home (service operations and admin) as a guided tour. Region = x, y, w, h in % of the screenshot.
ILL_TOUR = [
 ((33.0, 6.8, 50.0, 11.5), "Ask first", "Ravi types a question in plain words, instead of building a filter or a report. The same bar is on every screen.", "Ask", "one bar, in plain words"),
 ((26.9, 30.5, 62.2, 42.4), "What's important", "Six things that need him now, in order: the major incident, two breached SLAs, SLAs at risk, unassigned incidents, and one waiting on his answer.", "6", "items sorted by what needs him first"),
 ((26.9, 75.2, 62.2, 6.0), "The day at a glance", "Five numbers, from open incidents to breaches, tell him in one look whether today is normal.", "31", "open incidents, 2 breached, 7 due within the hour"),
 ((26.9, 83.4, 62.2, 16.6), "The open queue", "Every open incident in one table, with caller, priority, owner and SLA, so he can move work without opening each record.", "31", "open incidents in one queue"),
 ((0.0, 5.0, 16.0, 55.0), "The admin side, one click away", "The same sidebar holds the service queues and the ADMIN tools: AI agents, guardrails, the flow designer and the CMDB map, which Ravi also owns.", "3", "admin areas for Ravi: Platform, Administration, AI and Automation"),
]


def ill_tour():
    steps = []
    for i, ((x, y, w, h), t, d, num, lab) in enumerate(ILL_TOUR):
        on = i == 0
        steps.append(f'''<li class="tour__step{' is-on' if on else ''}">
   <button type="button" class="tour__btn" aria-expanded="{'true' if on else 'false'}" data-r="{x},{y},{w},{h}"><span class="tour__n">{i + 1}</span><span class="tour__t">{t}</span></button>
   <div class="tour__body"><div><p>{d}</p><p class="tour__data"><b>{num}</b><span>{lab}</span></p></div></div>
  </li>''')
    x, y, w, h = ILL_TOUR[0][0]
    return f'''<figure class="tour" aria-label="A tour of Ravi's home, one part at a time">
 <ol class="tour__list">{''.join(steps)}</ol>
 <div class="tour__stage"><div class="tour__zoom">
  <img src="/assets/illuminaite/il-ops-tour.webp" alt="Ravi's Service Operations home: an ask bar, a What's important feed with a major incident, SLA breaches, SLA risk, unassigned items and items waiting on him, five numbers for the day, the open queue, and a sidebar with service and admin tools." width="1800" height="1250" loading="lazy" decoding="async">
  <div class="tour__spot" aria-hidden="true" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%"></div>
 </div></div>
 <figcaption>Ravi's home, one part at a time. Pick a step, or let it play. <a href="/assets/illuminaite/il-ops-tour.webp">Open full size</a></figcaption>
 <script src="/assets/tour.js" defer></script>
</figure>'''


MOCK_ILL = f"""<div class="stage stage--ill"><div class="ill-pair">
 <div class="ill-pair__back">{ishot("il-dark", lazy=False)}</div>
 <div class="ill-pair__front">{ishot("il-ops-home", lazy=False)}</div>
</div></div>"""


def ill_cast():
    people = [
        ("main", "Main persona", "Ravi Chaurasia", "Service Operations and admin. Runs the service queues, approves what the AI may do, and sets the rules in the admin side."),
        ("", "Secondary", "Rahul Sharma", "Network support. Fixes the hard cases and leads the major incident."),
        ("", "Secondary", "Daniel Price", "Admin console. Platform admin who sets rules and checks the audit log."),
        ("", "Secondary", "Aisha Khan", "Employee portal. Asks for help, approves a fix, and gets a clear hand back."),
    ]
    items = "".join(
        f'<li class="cast__p{" cast__p--main" if k == "main" else ""}"><span class="cast__tag">{tag}</span><b>{name}</b><span class="cast__sub">{sub}</span></li>'
        for k, tag, name, sub in people)
    return f'<ul class="cast" aria-label="The four personas">{items}</ul>'


ILL_CASE = dict(slug="illuminaite", q="What if you could just ask, and IT got it done?",
  project="https://illuminaite-new.vercel.app/", project_note="The live demo. It opens as Ravi, the main persona. Switch roles with View as in the account menu at the top right.",
  dek="Illuminaite, an AI-first service management concept, from idea to production-ready components in under a week",
  meta="Advance Solutions. A concept our VP asked for, and liked. December 2026.",
  facts=[("Role", "Lead designer: concept, design system, prototype"), ("Company", "Advance Solutions"), ("Timeline", "Under a week, 8 to 11 December 2026"), ("Result", "Liked by the VP. Components ready for production")],
  mock=MOCK_ILL, cap="Real screens from the working prototype. People, requests and systems are sample data.",
  short=["Our VP asked a big question: what would an AI-first alternative to ServiceNow look like? One where you say what you need and the work gets done.",
         "In under a week I shaped the concept, built the design system in code, and shipped a working prototype for four roles.",
         "The VP liked it. The components live in Storybook, tested for accessibility, and are ready to go to production."],
  decisions=[
   ("Start in code, not slides.", "An idea that lives in slides dies in slides. I built the system in code from the first day, so every screen would be real and every part reusable."),
   ("Start with the person, not the menu.", "Ravi's home opens with what needs him now, in order. For anything else, he asks."),
   ("Show the work, not the magic.", "The agent shows what it will do, what it touched and where facts came from."),
   ("People approve, the system enforces.", "Sensitive actions arrive as previews with a clear approve step. Every agent has a level, and it can't go past it."),
   ("Move one team, not the whole company.", "A client's last 30 days are replayed first, mistakes included. Then one team starts, next to ServiceNow."),
   ("Quiet by default, bright on purpose.", "Green appears only where something is actionable, live or AI, so it always means something."),
  ],
  after_short=process_nav("What's inside", [
    ("The problem", "A tool that can do almost everything"),
    ("Ravi's day", "Six problems, and what was designed instead"),
    ("Moving a client over", "The scary part, one team at a time"),
    ("No Figma file", "Designed in code, kept in Storybook"),
    ("Everyone else", "Aisha asks, Rahul fixes, the VP decides"),
  ]),
  staged=True, stage_word="Part",
  talk=[
   ("STAGE", "The problem"),
   ("What was the brief?", "<p>Short and open. The reference was Otto, ServiceNow's new AI agent. Instead of hunting through menus and forms, you tell it what you need, and it routes the work and gets it done. I had one week to make the idea real enough to judge.</p>"),
   ("What makes ServiceNow hard?", f"<p>It can do almost everything, and that's kind of the problem. The menu is so long that it has its own search box. Making one field mandatory can be done in <a href=\"{SN_FIELD}\">at least four places</a>. And one small flow, built by hand, is a guide of 23 steps.</p>"),
   ("FIG", ill_count()),
   ("STAGE", "Ravi's day"),
   ("Who is it for?", "<p><strong>Ravi is the main persona.</strong> He runs service operations and the admin side, so he gets all of it: a major incident, SLAs at risk, a queue to keep moving, and AI agents that act only with his OK. Most of the decisions were made for him.</p>"),
   ("What does Ravi's home show?", "<p>It opens with a question: <strong>What can I help with today?</strong> Under it, what needs him now, in order. Pick a part to see what it does.</p>"),
   ("FIG", ill_tour()),
   ("And the rest of his day?", "<p>Six things take most of his time. Here is each problem, and what was designed instead.</p>"),
   ("FIG", ill_walk("fix", "Six problems in Ravi's day, and the design for each", ILL_FIX, "feat--two")),
   ("STAGE", "Moving a client over"),
   ("What's the scariest part of leaving ServiceNow?", "<p>The move. All the tickets, rules and habits live in there, and nobody wants to find out on a Monday that the new system sends work to the wrong team.</p><p>So the client doesn't have to believe a promise. They see their own last month, done again.</p>"),
   ("FIG", ill_walk("move", "Bringing a client over from ServiceNow, step by step", ILL_MOVE, cap="Meridale Logistics is a made-up client, and its numbers are sample data.")),
   ("Why show what it got wrong?", "<p>Because the client will find it anyway, and then it looks hidden. On the same screen as the good result, a mistake is something you can fix together before anyone depends on it.</p>"),
   ("STAGE", "No Figma file"),
   ("Where's the Figma file?", "<p>There isn't one. A Figma prototype only does what you drew, and this had to deal with whatever people type: a long name, an empty list, a ticket that's already late. Drawing it first would have meant building it twice.</p><p>So it was designed right where it works. This is one part, the ticket list, in six of its states.</p>"),
   ("FIG", ill_walk("list", "The ticket list in six states", ILL_LIST)),
   ("So is Figma no good?", "<p>It's great when you want to compare ten looks side by side, or sketch with a team before anything exists. Here the look was settled early, and the hard questions were about behaviour. Those are quicker to answer in the real thing.</p>"),
   ("What keeps it consistent, then?", "<p>Storybook. Every part is built once and shared across all four role views, and light and dark come from the same parts. There are 155 live examples, and the ticket list alone has eleven. Fix it once, and it's fixed everywhere. Every example is checked for accessibility by itself.</p><p>And for feedback you don't send a picture. You send a link, and people click the real thing.</p>"),
   ("FIG", afig(ishot("il-sb"), [
       (9.0, 80.3, "Every state in one place", "Docs, Playground, Variants, Edge cases and Dark sit side by side on one page."),
       (60.0, 14.0, "The real component", "The preview runs the shipping component, not a picture of it."),
       (21.3, 72.1, "Controls", "Change any prop and the preview updates at once. No code, no mock file."),
       (46.6, 72.1, "Accessibility", "Every story runs an automated check, so a broken state fails before review."),
     ], f'Storybook, open on the Data grid component. <a href="{ILL_BOOK}">Open it yourself</a>')),
   ("STAGE", "Everyone else"),
   ("What about the other three?", "<p>They get the same idea: the AI proposes, a person decides. Aisha just wants her VPN back, so she gets three short questions and a small fix she can undo. Daniel sets the rules. And Rahul in network support gets the hard ones, like the morning when 189 people have Aisha's problem.</p>"),
   ("FIG", ill_flow()),
   ("How did it land?", "<p>The VP liked it. The prototype runs as a live demo, with four roles to view. Under a week, from a question to something real enough to decide on.</p>"),
  ])



# Student survey (Jotform, 31 Jul to 8 Aug 2026). Counts only, no names or emails.
SURVEY = [
 ("How they want to learn", [
   ("Very interested in interactive clinical cases", 8, True),
   ("Want AI to answer doubts instantly", 8, False),
   ("Want AI-made study plans", 7, False),
   ("Expect today's study plan first when they open an app", 5, False),
 ]),
 ("The clinical logbook", [
   ("Keep a paper logbook", 6, False),
   ("Want entries filled in automatically", 8, False),
   ("Say their college doesn't allow a digital logbook", 3, True),
 ]),
 ("Paying", [
   ("Would pay if it saved them time every day", 5, False),
   ("Prefer a one-time payment to a subscription", 5, False),
 ]),
]


def survey_dots(n, big=False):
    cls = "sv2__dots sv2__dots--big" if big else "sv2__dots"
    dots = "".join(f'<i class="{"on" if i < n else ""}" style="--i:{i}"></i>' for i in range(9))
    return f'<span class="{cls}" role="img" aria-label="{n} of 9 students">{dots}</span>'


def survey_fig():
    hero = [
        (8, "were very interested in interactive clinical cases", "Became the core of Wardio"),
        (3, "said their college doesn't allow a digital logbook", "The logbook moved to the background"),
    ]
    cards = "".join(
        f'<div class="sv2__card"><p class="sv2__big"><b data-n="{n}">{n}</b><span>of 9</span></p>{survey_dots(n, True)}'
        f'<p class="sv2__what">{what}</p><p class="sv2__tag">{tag}</p></div>' for n, what, tag in hero)
    groups = []
    for title, rows in SURVEY:
        items = "".join(
            f'<li><span class="sv2__l">{label}</span><span class="sv2__row">{survey_dots(n)}<b class="sv2__c" data-n="{n}">{n} of 9</b></span></li>'
            for label, n, key in rows if not key)
        groups.append(f'<div class="sv2__g"><h3>{title}</h3><ul>{items}</ul></div>')
    return f"""<figure class="sv2">
 <div class="sv2__head"><p class="sv2__k">Student survey, July to August 2026</p><p class="sv2__lead">9 MBBS students, most in their clinical years. Every dot is one student.</p></div>
 <div class="sv2__cards">{cards}</div>
 <div class="sv2__groups">{''.join(groups)}</div>
 <figcaption>Nine answers is a small sample, so I read them as signals, not proof.</figcaption>
 <script src="/assets/svy.js" defer></script>
</figure>"""


RIYA = f'<figure class="inline-shot">{shot("ward-home")}<figcaption>Riya is back for her review. The ward remembers her.</figcaption></figure>'

OLD_MOCK_WARDIO = f"""
<div class="stage stage--wardio" aria-hidden="true"><div class="stage__inner">
 <div class="wd">
  <div class="phone">
   <div class="phone__screen">
    <div class="phone__top"><span>Night shift, ward 3</span><span>2:14 am</span></div>
    <div class="wd-call">
     <span class="wd-tag">Nurse call</span>
     <b>Bed 4, Mrs. Iyer</b>
     <p>Breathless and restless. SpO2 89% on room air.</p>
    </div>
    <p class="wd-ask">What do you do first?</p>
    <div class="wd-opt pick">Sit her up, start oxygen, review now</div>
    <div class="wd-opt">Note it for the morning round</div>
    <div class="wd-mentor"><i>A</i><span>Think about what can't wait until morning.</span></div>
   </div>
  </div>
  <div class="phone phone--b">
   <div class="phone__screen">
    <div class="phone__top"><span>Case debrief</span><span>Day 2</span></div>
    <div class="wd-score">
     <svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="#E3E4E8" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="#2F48F5" stroke-width="10" stroke-linecap="round" stroke-dasharray="243 314" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-size="26" font-weight="600" fill="#16181D">7/9</text></svg>
     <b>How did you do, Doctor?</b>
     <span>Right calls: 7 of 9</span>
     <div class="stars"><i class="on">{STAR}</i><i class="on">{STAR}</i><i>{STAR}</i></div>
    </div>
    <div class="wd-fix"><b>One quick fix</b><span>Recheck SpO2 after starting oxygen.</span></div>
    <div class="wd-next">Mrs. Iyer is back tomorrow</div>
   </div>
  </div>
 </div>
</div></div>"""

# HomeSense. The picture is a screenshot of the phone that assets/homesense.js draws and plays.
HS_PHONE = '<img class="hx-shot" src="/assets/homesense/home.webp" alt="{alt}" width="696" height="1424" decoding="async">'
HS_ALT = "HomeSense home screen on a phone. Movement in the kitchen, above a floor plan where the kitchen glows and its Wi-Fi signal bends."
MOCK_HOMESENSE = f'<div class="stage stage--hs">{HS_PHONE.format(alt=HS_ALT)}</div>'


def hs_play(kind, label, cls="", side="", inside=""):
    """A phone that plays one script from assets/homesense.js. The label says in words what the animation shows."""
    return (f'<div class="hx {cls}">{side}<div class="hx-cam" data-hs="{kind}" role="img" aria-label="{label}">{inside}</div>'
            f'<p class="hx-tag" aria-hidden="true"></p><button type="button" class="hx-pause" hidden></button></div>')


def hs_fig(body, cap):
    return ("FIG", f'<figure class="hx-fig">{body}<figcaption class="figcap">{cap}</figcaption></figure>')


HS_TOUR = hs_play("tour", "The HomeSense app playing by itself: setup finds five devices, a test in the kitchen, the home screen with glowing Wi-Fi signals, an alert, live motion, history, settings, sensitivity and devices.",
                  "hx-tour", '<div class="hx-say" aria-hidden="true"><b></b><p></p></div>', HS_PHONE.format(alt=""))

HS_CASE = dict(slug="homesense", script="homesense.js", q="How do you trust a sensor you can't see?",
  dek="HomeSense, a camera-free smart home app for Deutsche Telekom",
  meta="Deutsche Telekom, through F1 Design Agency. Led UX, 2024 to 2025.",
  facts=[("Role", "Senior UI/UX designer, UX lead"), ("Client", "Deutsche Telekom"), ("Agency", "F1 Design Agency"), ("Year", "2024 to 2025")],
  mock=MOCK_HOMESENSE, hero=HS_TOUR, cap="A working version, rebuilt for this site in its own colours with sample data. Real client screens stay under NDA.",
  short=["HomeSense notices movement at home using Wi-Fi signals, not cameras.",
         "No video means nothing to look at, so trust has to come from clarity.",
         "I led the UX, from first setup to the error states: simple navigation, plain real-time alerts and a calm visual style."],
  after_short=process_nav("How it came together", [
    ("The problem", "Trusting something you can't see"),
    ("The approach", "Words that do the job of a video"),
    ("The process", "Eight screens, in the order people meet them"),
    ("Looking back", "What an alert has to carry"),
  ]),
  staged=True, stage_word="",
  talk=[
   ("STAGE", "The problem"),
   ("What is HomeSense?", "<p>A smart home app for Deutsche Telekom that detects movement using the Wi-Fi signals already in your home. No cameras anywhere.</p>"),
   ("Why is that a design problem?", "<p>With a camera, you can see what happened. Here there's nothing to look at. You get an alert about something invisible, inside your own home.</p><p>That can feel reassuring or deeply unsettling. The difference is mostly design.</p>"),
   hs_fig(hs_play("walk", "Close-up of the home screen. Someone walks from the hallway to the kitchen and the living room. Each room glows and its signal bends as they pass."),
          "Someone walks through the home. The app feels the signal bend. It never sees who is there."),
   ("STAGE", "The approach"),
   ("What did you go for?", "<p>Calm.</p><ul><li>Alerts say what happened, where and when, in plain words.</li><li>Navigation stays simple, so nobody hunts for settings while they're worried.</li><li>The visual style is quiet on purpose, so a real alert stands out when it matters.</li></ul><p>Privacy came first in every decision, because \"no cameras\" is the reason people would choose it.</p>"),
   ("PULL", "When the technology is invisible, the interface is the product."),
   ("What makes a good alert?", "<p>It answers your next question before you ask it. Where is it? When did it start? Should I worry?</p><p>Add the answers one at a time and a vague alert turns into a useful one.</p>"),
   hs_fig(hs_play("words", "Close-up of an alert on the lock screen. It starts as Motion detected, then says where, then when, then that nobody should be home."),
          "The same alert, with one more answer each time."),
   ("STAGE", "The process"),
   ("How did you work through it?", "<p>In the order people meet the app: setting it up, leaving home, getting an alert, then the day something breaks. That came to eight screens.</p><ol><li><strong>Setup</strong> finds your devices and checks each room.</li><li><strong>Away mode</strong> shows if home is quiet while you're out.</li><li><strong>Live motion</strong> shows unusual movement as it happens.</li><li><strong>History</strong> keeps past movement. A colleague and I worked on this one together.</li><li><strong>Notifications</strong> send real-time alerts in plain words.</li><li><strong>Sensitivity</strong> sets how much movement it takes.</li><li><strong>Devices</strong> lists what's connected and what it works with.</li><li><strong>Error states</strong> explain what's wrong and how to fix it.</li></ol><p>All of it had to fit strict brand and design system guidelines. I worked with the developers from specification and approval through to the build.</p>"),
   ("Why does setup matter so much?", "<p>Because it's the first time you see the app sense anything. It finds the devices you already own, shows which room each one covers, then asks you to walk into a room.</p><p>You feel it work before you ever have to rely on it.</p>"),
   hs_fig(hs_play("setup", "Close-up of setup. Five devices appear on the floor plan one by one with their signals, then two rooms are tested."),
          "Setup finds each device, draws its signal, then tests it."),
   ("What happens after an alert?", "<p>You open it and see the signal itself, live, with where it is and when it started.</p><p>History keeps the rest, so you can check one alert against a normal day.</p>"),
   hs_fig('<div class="hx-pair">' + hs_play("live", "Close-up of live motion. A signal line jumps above the band that marks a quiet home.") + hs_play("history", "Close-up of the history screen, scrolling from today to yesterday.") + '</div>',
          "The signal as it happens, then the same home over two days."),
   ("How do you avoid false alarms?", "<p>Pets and curtains move too. Too many false alarms and people stop looking.</p><p>So the sensitivity screen doesn't ask you to pick a number and hope. It tells you what each level will alert you to.</p>"),
   hs_fig(hs_play("sense", "Close-up of the sensitivity slider. As it moves, the list below changes between a person, a large dog, a cat and a curtain."),
          "The list answers back as the slider moves."),
   ("What happens when it breaks?", "<p>I redesigned the errors on the dashboard. Each one now explains the problem clearly and guides you to the fix: what happened, what still works, and what to do next.</p>"),
   hs_fig(hs_play("error", "Close-up of an error. Before, it only says something went wrong. After, it names the room, says what still works and how to fix it, and the fix works."),
          "The same fault, before and after. Sample wording, written for this page."),
   ("STAGE", "Looking back"),
   ("What did you learn?", "<p>Every word in an alert does the job a video feed normally does. If the words are vague, people fill the gap with worry.</p>"),
  ])

MOCK_MITRA = """
<div class="stage stage--mitra" aria-hidden="true"><div class="stage__inner">
 <div class="win">
  <div class="win__bar"><span>Volunteer onboarding</span><small>Solution design phase</small></div>
  <div class="mi">
   <div class="mi__chat">
    <div class="bubble me">We need volunteer onboarding for three country offices, with manager approval.</div>
    <div class="bubble ai">Got it. Who approves when a manager is away?</div>
    <div class="bubble me">Their deputy.</div>
    <div class="bubble ai">Added a fallback approver to the blueprint. Should approvals expire after a set time?</div>
    <div class="mi__input">Reply to Mitra</div>
   </div>
   <div class="mi__bp">
    <div class="bp-head"><b>Blueprint</b><span>Updated just now</span></div>
    <div class="bp-sec"><h5>Requirements</h5><ul>
     <li>Volunteer registration form</li><li>Manager approval step</li><li>Country office routing</li><li class="new">Deputy as fallback approver</li></ul></div>
    <div class="bp-sec"><h5>Data model</h5><div class="tags"><span>volunteer</span><span>assignment</span><span>approval</span><span>country_office</span></div></div>
    <div class="bp-sec"><h5>Who does what</h5><div class="tags"><span class="role-on">Architect builds</span><span>Stakeholder reviews</span><span>Admin deploys</span></div></div>
   </div>
  </div>
 </div>
</div></div>"""

MOCK_TRAVEL = """
<div class="stage stage--travel" aria-hidden="true"><div class="stage__inner">
 <div class="win">
  <div class="win__bar"><span>New travel request</span><small>Draft</small></div>
  <ol class="steps"><li class="on">Booking and ticket</li><li>Mission details</li><li>Entitlements</li><li>Review and submit</li></ol>
  <div class="tr-body">
   <div>
    <p class="mk-q">Who is this booking for?</p>
    <div class="roles">
     <div class="role"><i></i><div><b>Myself</b><span>I'm the one travelling</span></div></div>
     <div class="role picked"><i></i><div><b>Someone I arrange travel for</b><span>Travel arranger</span></div></div>
     <div class="role"><i></i><div><b>A staff member, as the travel unit</b><span>Travel unit</span></div></div>
    </div>
   </div>
   <div class="tr-side">
    <p class="side-title">Already checked</p>
    <ul class="checks">
     <li>Security training<span>Valid</span></li>
     <li class="warn">Passport<span>Expires in 4 months</span></li>
     <li>Ticket class<span>Matches grade</span></li>
    </ul>
    <span class="btn-mk">Scan ticket</span><span class="link-mk">Type it in</span>
   </div>
  </div>
 </div>
</div></div>"""

PINS = [(489, 104, ""), (572, 151, ""), (574, 262, ""), (664, 143, ""), (751, 211, ""), (266, 241, ""), (251, 227, ""), (424, 208, "warn"), (723, 178, "warn")]


def pin_svg():
    out = []
    for x, y, k in PINS:
        fill = "#C77A06" if k == "warn" else "#5D626C"
        out.append(f'<circle cx="{x}" cy="{y}" r="8" fill="{fill}" stroke="#fff" stroke-width="3"/>')
    out.append('<circle class="pin-pulse" cx="560" cy="240" r="9" fill="#D9412C"/>')
    out.append('<circle cx="560" cy="240" r="9" fill="#D9412C" stroke="#fff" stroke-width="3"/>')
    return "".join(out)


MOCK_FIELD = f"""
<div class="stage stage--field" aria-hidden="true"><div class="stage__inner">
 <div class="win">
  <div class="win__bar"><span>Field sites</span><small>42 sites, 3 need attention</small></div>
  <div class="fi">
   <div class="fi__map">
    <svg viewBox="0 0 1000 440"><path class="js-dots" d="" stroke="#C3C7CF" stroke-width="5.4" stroke-linecap="round" fill="none"/>{pin_svg()}</svg>
    <div class="fi__legend"><span>Healthy</span><span class="l-warn">Needs a look</span><span class="l-alert">Down</span></div>
   </div>
   <div class="queue">
    <h4>Needs action now</h4>
    <ol>
     <li class="alert"><b>Juba: satellite link down</b><span>12 minutes ago</span></li>
     <li class="warn"><b>Dhaka: UPS running on battery</b><span>40 minutes ago</span></li>
     <li class="warn"><b>Dakar: vendor contract ends</b><span>In 12 days</span></li>
     <li><b>Amman: 2 laptops to approve</b><span>Today</span></li>
    </ol>
   </div>
  </div>
 </div>
</div></div>"""

REC = "Recreated for this site. Real client screens stay under NDA."

# ---------------------------------------------------------------- cases

MALT = {
 "mitra-artifacts": "Mitra workspace. The chat shows a plan with a ticked-off to-do list and a note that data model and scripts unlock after stakeholder approval. The right panel lists nine deliverables, from Requirements Document to Deployment Checklist.",
 "mitra-phases": "Mitra phase status. Define is done, Design and Develop is running, then Test, Document and Deploy. Phase 2 of 5.",
 "mitra-home": "Mitra home. A notification says a stakeholder approved the requirements, above four ways to start: new application, industry template, import requirements, analyse an existing app.",
 "mitra-admin": "Mitra admin control panel. A go-live checklist where each step unlocks only after the one before it is complete.",
 "mitra-system": "Mitra design system page. Foundations, colours and tokens, typography, spacing, components and patterns, with a token table for dark and blue themes.",
}


def mshot(name, lazy=True):
    ld = ' loading="lazy"' if lazy else ''
    return f'<img class="wshot" src="/assets/mitra/{name}.webp" alt="{MALT[name]}" width="1600" height="1000"{ld} decoding="async">'



ML_I = {
 "plus": '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 "folder": '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
 "link": '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 "down": '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
 "right": '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
 "search": '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
 "bell": '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
 "side": '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 5v14"/></svg>',
 "share": '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.3 10.8l6.4-3.6M8.3 13.2l6.4 3.6"/></svg>',
 "art": '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 "branch": '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-6 3-11 5.5"/></svg>',
 "mic": '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 "clip": '<svg viewBox="0 0 24 24"><path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4L14 7.6"/></svg>',
 "send": '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
 "db": '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/></svg>',
 "sun": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 "moon": '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 "x": '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 "dots": '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="1.3"/><circle cx="12" cy="6" r="1.3"/><circle cx="18" cy="6" r="1.3"/><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/><circle cx="6" cy="18" r="1.3"/><circle cx="12" cy="18" r="1.3"/><circle cx="18" cy="18" r="1.3"/></svg>',
}


def mitra_live(theme="dark"):
    I = ML_I
    projects = "".join(f'<li>{I["right"]}{I["folder"]}<span>{n}</span><em>{c}</em></li>' for n, c in (("Mitra AI Architect", 3), ("Remix Travel", 1), ("Backup VPro", 1)))
    return f"""<div class="ml" data-theme="{theme}">
 <div class="ml__bar">
  <p class="ml__hint"><b>Try it.</b> Pick a request, or type your own.</p>
  <div class="ml__seg" role="group" aria-label="Theme"><button type="button" data-ml-theme="light" aria-pressed="{'true' if theme == 'light' else 'false'}">Light</button><button type="button" data-ml-theme="dark" aria-pressed="{'true' if theme == 'dark' else 'false'}">Dark</button></div>
 </div>
 <div class="ml__app">
  <aside class="ml__side" aria-label="Mitra sidebar">
   <div class="ml__brand"><span class="ml__logo" aria-hidden="true"></span><span class="ml__apps" aria-hidden="true">{I["dots"]}</span><span class="ml__icons" aria-hidden="true">{I["search"]}{I["bell"]}{I["side"]}</span></div>
   <div class="ml__nav">
    <button type="button" data-ml-reset>{I["plus"]}<span>New chat</span></button>
    <span>{I["folder"]}Projects</span><span>{I["link"]}Connections</span><span>{I["down"]}More</span>
   </div>
   <p class="ml__lbl">Projects</p>
   <ul class="ml__projects">{projects}</ul>
   <p class="ml__lbl">Recents</p>
   <p class="ml__muted">No recent chats</p>
   <div class="ml__user"><span class="ml__av">ST</span><span><b>Sam Taylor</b><em>Acme Corp</em><small>Technical Consultant</small></span></div>
  </aside>
  <section class="ml__main" aria-label="Chat with Mitra">
   <header class="ml__top"><h4 class="ml__title">New chat</h4><span class="ml__share">{I["share"]}Share</span><button type="button" class="ml__sheetbtn" data-ml-sheet="open">{I["art"]}<span>Artifacts</span><span class="ml__count">0</span></button></header>
   <div class="ml__thread" aria-live="polite"></div>
   <form class="ml__composer">
    <label class="sr" for="ml-in">Message Mitra</label>
    <textarea id="ml-in" class="ml__input" rows="2" placeholder="Describe what you want to build…"></textarea>
    <div class="ml__cbar"><span class="ml__chipx">{I["db"]}DEV 01{I["down"]}</span><span class="ml__chipx">Plan{I["down"]}</span><span class="ml__cicons" aria-hidden="true">{I["mic"]}{I["clip"]}</span><button type="submit" class="ml__send" aria-label="Send">{I["send"]}</button></div>
   </form>
  </section>
  <aside class="ml__panel" aria-label="Artifacts and status">
   <div class="ml__tabs" role="tablist"><button type="button" role="tab" data-ml-tab="arts" aria-selected="true">{I["art"]}Artifacts <span class="ml__count">0</span></button><button type="button" role="tab" data-ml-tab="status" aria-selected="false">{I["branch"]}Status</button><button type="button" class="ml__sheetclose" data-ml-sheet="close" aria-label="Close artifacts">{I["x"]}</button></div>
   <div class="ml__arts"></div>
   <div class="ml__status" hidden></div>
   <button type="button" class="ml__mode" data-ml-theme="toggle" aria-label="Switch between light and dark"><span class="ml__sun">{I["sun"]}</span><span class="ml__moon">{I["moon"]}</span></button>
  </aside>
 </div>
 <noscript><style>.ml__app{{display:none}}</style>{mshot("mitra-artifacts", lazy=False)}</noscript>
 <script src="/assets/mitra-live.js" defer></script>
</div>"""


MOCK_MITRA_REAL = f'<div class="stage stage--wide">{mshot("mitra-artifacts", lazy=False)}</div>'

MITRA_STATS = """
<div class="stats">
 <div><b>Live</b><span>in production, new clients added every day</span></div>
 <div><b>7</b><span>roles, each with its own view</span></div>
 <div><b>9</b><span>deliverables it writes, from requirements to a go-live checklist</span></div>
 <div><b>5</b><span>gated phases, from define to deploy</span></div>
</div>"""


def mfig(names, cap):
    imgs = "".join(f'<a href="/assets/mitra/{n}.webp">{mshot(n)}</a>' for n in names)
    cls = "mfig mfig--pair" if len(names) > 1 else "mfig"
    return f'<figure class="{cls}"><div class="mfig__imgs">{imgs}</div><figcaption>{cap}</figcaption></figure>'


MITRA_FEATURES = [
 ("projects", "Projects", "Every solution, where it stands",
  "Each card shows the phase, how many artifacts, versions and conversations it has, and when it last moved. People see progress without opening anything, and filter by mine, shared or organisational.",
  "Projects page: a grid of solution cards, each with its phase, counts of artifacts, versions and conversations, and when it was last updated."),
 ("capabilities", "Capabilities", "A place to start",
  "A blank chat box is hard to start from. Capabilities lists ready starting points by goal, like build, automate or insights, and shows what you'll get before you begin.",
  "Capabilities page: a searchable list of starting points grouped by goal, with a detail panel that lists what each one produces and a Get started button."),
 ("skills", "Skills", "AI skills, managed like content",
  "Reusable skills for design, development, documentation and testing. Each one is versioned, published, switched on or off, and can be run on its own.",
  "Skills page: cards for skills such as API Specification and Create Test Cases, each with a category, a published tag, a version, an active switch and a Run button."),
 ("insights", "Insights", "The numbers leaders ask for",
  "Adoption, developer productivity, token use and quality in one place, so the people paying for Mitra can see what it gives back.",
  "Mitra Insights page: totals for active users, developers, conversations and hours saved, with charts for users over time, token use, top use cases and conversations by day."),
 ("branding", "Profile and branding", "Each client's own brand",
  "Admins set the organisation's name, industry and logo. The logo sits beside the Mitra mark and falls back to initials, so every workspace feels like theirs.",
  "Profile and branding page: a form for organisation name, industry, website and logo initials, and a branding card to upload a logo."),
]


def feat_block():
    tabs, panels = [], []
    for k, (key, name, line, text, alt) in enumerate(MITRA_FEATURES):
        on = k == 0
        tabs.append(f'<button type="button" role="tab" id="ft-{key}" aria-controls="fp-{key}" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}"><b>{name}</b><span>{line}</span></button>')
        panels.append(f'<div class="feat__panel{" is-on" if on else ""}" role="tabpanel" id="fp-{key}" aria-labelledby="ft-{key}"{"" if on else " hidden"}>'
                      f'<a class="feat__img" href="/assets/mitra/mitra-{key}.webp"><img src="/assets/mitra/mitra-{key}.webp" alt="{alt}" width="1500" height="1000" loading="lazy" decoding="async"></a>'
                      f'<p><b>{name}.</b> {text}</p></div>')
    return f'''<figure class="feat">
 <div class="feat__tabs" role="tablist" aria-label="Mitra features">{''.join(tabs)}</div>
 <div class="feat__stage">{''.join(panels)}</div>
 <script src="/assets/feat.js" defer></script>
</figure>'''


MITRA_CASE = dict(slug="mitra", q="What if one chat could build your ServiceNow app?",
  dek="Mitra, an AI platform that plans, builds and ships ServiceNow solutions",
  meta="Advance Solutions. Live in production, with new clients added every day. 2026.",
  facts=[("Role", "Senior UX designer: UX, design system, AI behaviour"), ("Company", "Advance Solutions"), ("Status", "Live in production"), ("Built with", "Design system in code, React, Claude Code")],
  mock=MOCK_MITRA_REAL, cap="Real screens from Mitra. Names and data are demo data.",
  project="https://mitra-v4.vercel.app/", project_label="View prototype",
  short=["Mitra turns a conversation into a real ServiceNow solution: requirements, data model, workflows, role matrix, scripts, test scripts and a go-live checklist.",
         "It's live in production, with new clients added every day.",
         "I designed the experience, the design system and how the AI behaves, and used AI coding tools to turn the designs into working software fast."],
  talk=[
   ("What is Mitra?", "<p>An AI platform for ServiceNow teams, built at Advance Solutions. You describe what your organisation needs. Mitra asks the questions a good architect would, then writes what a real project needs: requirements, data model, workflow, role matrix, scripts, test scripts, an executive summary, an RFP pack and a go-live checklist.</p><p>It's live in production, and new clients are being added every day.</p>"),
   ("What's hard about designing for AI?", "<p>Chat is a great way to think and a terrible place to keep a plan. Decisions scroll away, and three days later nobody can find what was agreed.</p><p>So I split the screen. The conversation sits in the middle. On the right, every deliverable Mitra has written, ready to open, download or share.</p>"),
   ("PULL", "The chat is where you think. The artifacts are what you keep."),
   ("Who is it for?", "<p>Seven roles: business owner, architect, stakeholder, developer, admin, security and sponsor.</p><p>There was a pull to narrow it down to one persona. I argued for the opposite: a role-based model, like Google Docs. One product, different permissions and views. Business owners describe the need. Architects build. Stakeholders approve. Admins deploy.</p>"),
   ("FIG", mfig(["mitra-home"], "An architect's home. A stakeholder's approval arrives as a notification, so the build can start.")),
   ("How do you stop the AI running ahead?", "<p>Gates. Mitra works in five phases: define, design and develop, test, document, deploy. It can't skip ahead. The data model and scripts stay locked until a business stakeholder approves the requirements.</p><p>At the end, admins get a go-live checklist where each step unlocks only when the one before it is done. The AI moves fast. People still hold the keys.</p>"),
   ("FIG", mfig(["mitra-phases", "mitra-admin"], "Left: the five phases, with the current one running. Right: the admin's go-live checklist, in strict order.")),
   ("What's around the chat?", "<p>Everything a team needs to run real projects: where the work lives, where to start, reusable skills, the numbers leaders ask for, and each client's own branding.</p>"),
   ("FIG", feat_block()),
   ("How did you find what was missing?", "<p>I laid Mitra over the seven phases of a real ServiceNow project, from discovery to deployment. One gap stood out: stakeholder review. Without it, architects would export a PDF and email it, and Mitra would stay a tool for one person.</p><p>So stakeholders got their own review queue. They approve in one click, and the architect hears about it straight away.</p>"),
   ("Did you design the AI too?", "<p>Yes, and I think more designers should. I wrote Mitra's system prompt: how it behaves for each role, when it may move a project to the next phase, and what it writes at each step.</p><p>I also designed how it shows its work: a to-do list it ticks off as it goes, how long it thought, and clear next steps instead of a blank box.</p><p>In an AI product, the prompt is part of the interface. It deserves the same care as the buttons.</p>"),
   ("How do you keep 120+ components consistent?", "<p>I created and maintain Mitra's design system, built for developers, not for a design file. It has three parts: tokens, code examples for every component, and references for each pattern.</p><p>Tokens come first. One set of colour, type and spacing tokens drives the light, dark and blue themes. The rule is simple: about 90% calm, neutral surfaces and 10% neon green, used only for actions, focus and status.</p><p>Every component has a live preview in an in-app style guide, so designers and developers look at the same source of truth.</p>"),
   ("FIG", mfig(["mitra-system"], "The in-app design system: foundations, tokens per theme, components and patterns.")),
   ("How do you use AI to build this fast?", "<p>On Mitra I skipped Figma and designed straight in code. The design system is the source of truth: developers and AI agents build screens from its tokens, code examples and references. Then I use AI coding tools like Claude Code to turn ideas into working React screens, so they get tested in the real product quickly.</p><p>The trick is rules. I wrote a guidelines file every AI agent has to follow: only design-token colours, no hard-coded hex values, fixed type styles for headings and body. So moving fast never breaks the system.</p>"),
   ("How did the design get there?", "<p>Four rounds. Each version was checked against the same list: visual design, structure, how present the artifacts felt, and how clear the input was. Then the chat message types went into the design system as coded components with examples, so the developers and I built from the same parts.</p>"),
  ])

RALT = {
 "roster-home-v4": "REACH home page, version 4. Bright UNICEF blue with a sentence-style search: find experts in any field, who speak any language, based anywhere.",
 "roster-search": "Search for an expert. Filters on the left for location, practice area, programme, region, languages, emergency experience, past UNICEF work and travel. Expert cards on the right with skills, languages and regions.",
 "roster-profile": "Expert profile. Verified badge, trust rating, availability, core skills with levels, contact details, daily fee and past UNICEF assignments.",
 "roster-admin": "Admin experts management. Totals by country and region, sort by fee, availability or missions, and a table of every expert.",
 "roster-add": "Add expert form with five tabs: basic info, experience, skills and languages, education, attachments, plus bulk upload.",
 "roster-layouts": "Four home page directions for REACH side by side, from a photo-led layout to a flat blue sentence-style search.",
}


def rshot(name, lazy=True):
    ld = ' loading="lazy"' if lazy else ''
    w, h = {"roster-layouts": (1600, 1005), "roster-home-v4": (1600, 867)}.get(name, (1600, 1000))
    return f'<img class="wshot wshot--light" src="/assets/roster/{name}.webp" alt="{RALT[name]}" width="{w}" height="{h}"{ld} decoding="async">'


def rfig(names, cap):
    imgs = "".join(f'<a href="/assets/roster/{n}.webp">{rshot(n)}</a>' for n in names)
    cls = "mfig mfig--pair" if len(names) > 1 else "mfig"
    return f'<figure class="{cls}"><div class="mfig__imgs">{imgs}</div><figcaption>{cap}</figcaption></figure>'


ROSTER_STEPS = [
 ("Understand the job", "Who searches, and what they need"),
 ("Map how people choose", "Filters and profiles that follow real decisions"),
 ("Explore directions", "Four home pages, all built in code"),
 ("Design the working tool", "Search table, profiles and admin"),
 ("Review with the roster teams", "Click-through prototype, not slides"),
]
ROSTER_PROCESS = '<nav class="process" aria-labelledby="pr"><h2 class="process__title" id="pr">How it came together</h2><ol>' + "".join(
    f'<li><a href="#step-{i+1}"><b>{t}</b><span>{d}</span></a></li>' for i, (t, d) in enumerate(ROSTER_STEPS)) + "</ol></nav>"


ROSTER_PROTO = "https://experts-roster.netlify.app/?v=4"


def proto_embed(url, host, title, page_h, interactive=True):
    """The live prototype in a browser frame. It scrolls itself from top to bottom so the whole page is seen.
    The page is drawn at desktop width and scaled to fit, so it looks the same as on a laptop."""
    open_link = (f'<a class="pe__open" href="{url}" target="_blank" rel="noopener noreferrer">Open in a new tab{EXT}'
                 f'<span class="sr"> (opens in a new tab)</span></a>') if interactive else ''
    mode = "" if interactive else " pe--preview"
    return f"""<div class="pe{mode}" data-h="{page_h}">
 <div class="pe__chrome"><span class="pe__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="pe__url">{host}</span>{open_link}</div>
 <div class="pe__view"><img class="pe__poster" src="/assets/roster/roster-home-v4.webp" alt="" width="1600" height="867"><iframe src="{url}" title="{title}" width="1440" height="{page_h}" loading="lazy" scrolling="no" tabindex="-1"></iframe></div>
 <div class="pe__track" aria-hidden="true"><span></span></div>
 <script src="/assets/embed.js" defer></script>
</div>"""


MOCK_ROSTER = f'<div class="stage stage--wide stage--embed">{proto_embed(ROSTER_PROTO, "experts-roster.netlify.app", "REACH, the Experts Roster prototype, version 4", 3286, interactive=False)}</div>'

ROSTER_CASE = dict(slug="experts-roster", q="Who's the right expert for this job?",
  dek="REACH, a way for UNICEF teams to find vetted experts fast",
  meta="UNICEF, through Advance Solutions. Appreciated by UNICEF's roster teams. 2026.",
  facts=[("Role", "Senior UX designer"), ("Client", "UNICEF, through Advance Solutions"), ("Built as", "Working prototype in code, with AI tools"), ("Result", "Appreciated by UNICEF's roster teams")],
  mock=MOCK_ROSTER, hero=proto_embed(ROSTER_PROTO, "experts-roster.netlify.app", "REACH, the Experts Roster prototype, version 4", 3286),
  project=ROSTER_PROTO, project_label="View prototype",
  cap="The live prototype, version 4. It scrolls on its own. Hover to pause and click around. Expert names and photos are sample content.",
  short=["UNICEF keeps rosters of vetted specialists across ten areas, from child protection to climate. Staff need to find the right person quickly.",
         "REACH lets them search by skill, language and region, compare experts in a table, open a full profile, and get in touch.",
         "I designed four home page directions, the search as cards and as a table, the profiles and the admin side, and built it as a working prototype. UNICEF's teams for the internal roster and the external expert roster appreciated it."],
  after_short=ROSTER_PROCESS,
  staged=True,
  talk=[
   ("STAGE", "Understand the job"),
   ("What is it?", "<p>REACH is a search tool for UNICEF's rosters of vetted specialists and consultants. It sits inside a technical assistance hub, next to a knowledge library and a way to request support.</p>"),
   ("Who is it for?", "<p>Two groups. UNICEF staff who need the right expert for a piece of work, and the roster teams who look after the internal roster and the external expert roster.</p><p>Staff want a good shortlist, fast. Roster teams want a clean list they can trust and keep up to date. The design had to work for both.</p>"),
   ("STAGE", "Map how people choose"),
   ("What does someone actually need to find?", "<p>Not just a name. Someone with the right skill, who speaks the language, knows the region, and is free when you need them.</p><p>So the filters follow how people decide: practice area, programme, region, languages, emergency experience, past UNICEF work, and whether they can travel.</p>"),
   ("PULL", "Not just a name. The right skill, the right language, the right region."),
   ("What makes a profile useful?", "<p>It answers three questions fast: can they do it, can I trust them, can I afford them.</p><p>Skills with levels. A verified badge and a rating. Past UNICEF assignments. Daily fee and availability. All in one view, with contact details one click away.</p>"),
   ("STAGE", "Explore directions"),
   ("How did you pick the look?", "<p>I designed four home page directions and built all of them, with a small layout switch so anyone can flip between them in the live prototype.</p><p>The latest one turns search into a sentence: find experts in any field, who speak any language, based anywhere. Flat UNICEF blue, big type, one clear action.</p>"),
   ("FIG", rfig(["roster-layouts"], "Four directions for the home page, all built and clickable.")),
   ("STAGE", "Design the working tool"),
   ("What if you need to compare many experts?", "<p>Cards are good for browsing. But with a long list, you want to see people side by side. So results also come as a table: one row per expert, with country, practice area, programme, languages and region in columns.</p>"),
   ("And the people who run the roster?", "<p>They get their own admin side. Every expert sits in one table they can sort by fee, availability or missions. New experts can be added one at a time in five short tabs, or uploaded in bulk, with the option to send a welcome email.</p>"),
   ("FIG", rfig(["roster-admin", "roster-add"], "Left: managing the roster. Right: adding an expert in five short steps.")),
   ("Anything easy to miss?", "<p>Two small things I care about. Before anyone engages an expert, a short note reminds them that UNICEF's recruitment and procurement rules still apply. And every photo is openly licensed, with a credits page that says the people shown are not real experts.</p>"),
   ("STAGE", "Review with the roster teams"),
   ("How did it land?", "<p>I shared it as a working prototype, built with AI coding tools, so the teams could click through real search and filters instead of reading a slide deck.</p><p>UNICEF's teams for both the internal roster and the external expert roster appreciated the work.</p>"),
  ])

STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>'
CHECK_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle class="c" cx="10" cy="10" r="8.5"/><path class="k" d="M6 10.4l2.7 2.7L14.2 7.6"/></svg>'

MOTION_SECTION = '''<section class="section motion" aria-labelledby="mo"><div class="wrap">
  <h2 class="section-title" id="mo">Motion and micro-interactions</h2>
  <p class="how__lead">Motion that explains, not decorates.</p>
  <p class="how__intro">Five working pieces from my products. Each one is built around a single decision a user makes. I designed the timing, the physics and the feel, then coded them with AI. Try them.</p>
  <div class="mo-grid">

    <figure class="mo mo--full" data-demo="monitor">
      <div class="mo__stage mo__stage--dark">
        <div class="vm">
          <div class="vm__top"><p class="vm__pt"><b>Bed 3</b> Breathless, oxygen falling</p><span class="vm__alarm" aria-live="polite"></span></div>
          <div class="vm__body">
            <div class="vm__traces"><canvas class="vm__cv" aria-hidden="true"></canvas><span class="vm__lbl vm__lbl--ecg">ECG II</span><span class="vm__lbl vm__lbl--pl">Pleth</span></div>
            <div class="vm__nums">
              <div class="vm__n vm__n--hr"><small>HR <svg class="vm__heart" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14s-5.6-3.4-5.6-7.3A3 3 0 0 1 8 4.9a3 3 0 0 1 5.6 1.8C13.6 10.6 8 14 8 14z"/></svg></small><b data-k="hr">128</b></div>
              <div class="vm__n vm__n--sp"><small>SpO₂ %</small><b data-k="sp">86</b></div>
              <div class="vm__n vm__n--bp"><small>NIBP</small><b><span data-k="sys">104</span>/<span data-k="dia">66</span></b></div>
            </div>
          </div>
          <div class="vm__foot">
            <div class="vm__choices" role="group" aria-label="Choose a treatment">
              <button type="button" data-c="o2" aria-pressed="false">Give oxygen</button>
              <button type="button" data-c="fluids" aria-pressed="false">Start IV fluids</button>
              <button type="button" data-c="wait" aria-pressed="false">Wait and watch</button>
            </div>
            <p class="vm__fb" aria-live="polite">Pick a treatment and watch the monitor.</p>
          </div>
        </div>
      </div>
      <figcaption><b>Every decision changes the patient, Wardio</b><span>The monitor answers before the app does. Students feel a wrong call in the numbers, instead of just seeing a red cross.</span><button type="button" class="mo__replay">Reset patient</button></figcaption>
    </figure>

    <figure class="mo" data-demo="build">
      <div class="mo__stage">
        <div class="bd">
          <div class="bd__prompt"><p class="bd__text" aria-hidden="true"></p><span class="bd__send" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 15V5M5.5 9.5L10 5l4.5 4.5"/></svg></span></div>
          <div class="bd__app" aria-hidden="true">
            <div class="bd__bar"><span class="bd__slot bd__slot--what" data-slot="what"><span class="v"></span></span><span class="bd__slot bd__slot--sla" data-slot="sla"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2"/><path class="hand" d="M8 8V4.4"/></svg><span class="v"></span></span></div>
            <div class="bd__fields"><div class="bd__field"><span></span><i></i></div><div class="bd__field"><span></span><i></i></div><div class="bd__field"><span></span><i></i></div></div>
            <div class="bd__flow"><span class="bd__node">Submit</span><span class="bd__line"></span><span class="bd__slot bd__slot--who" data-slot="who"><span class="v"></span></span><span class="bd__line"></span><span class="bd__node bd__node--end">Done</span></div>
          </div>
          <p class="bd__status">Built from one sentence</p>
        </div>
      </div>
      <figcaption><b>One sentence becomes an app, Mitra</b><span>Each phrase flies into the part it creates, so people can see exactly what the AI understood.</span><button type="button" class="mo__replay">Replay</button></figcaption>
    </figure>

    <figure class="mo" data-demo="roster">
      <div class="mo__stage">
        <div class="rs">
          <div class="rs__chips" role="group" aria-label="Filter experts">
            <button type="button" class="rs__chip" data-k="fr" aria-pressed="false">Speaks French</button>
            <button type="button" class="rs__chip" data-k="f0" aria-pressed="false">Health</button>
            <button type="button" class="rs__chip" data-k="em" aria-pressed="false">Emergency work</button>
            <button type="button" class="rs__chip" data-k="tr" aria-pressed="false">Can travel now</button>
          </div>
          <p class="rs__count" aria-live="polite"><b>72</b> <span>experts</span></p>
          <div class="rs__area"><canvas class="rs__cv" aria-hidden="true"></canvas></div>
        </div>
      </div>
      <figcaption><b>Filters you can feel, Experts Roster</b><span>Experts who don't match drop away. Narrow it down far enough and the dots turn into people.</span><button type="button" class="mo__replay">Replay</button></figcaption>
    </figure>

    <figure class="mo" data-demo="home">
      <div class="mo__stage mo__stage--night">
        <canvas class="hm__cv" aria-hidden="true"></canvas>
        <p class="hm__hint">Move over the plan, or tap a room</p>
        <p class="hm__status" aria-live="polite"><span class="hm__dot"></span><span class="hm__txt">Living room light on</span></p>
      </div>
      <figcaption><b>A house that follows you, HomeSense</b><span>Lights come on fast and fade slowly, so the home reacts without ever feeling jumpy.</span><button type="button" class="mo__replay">Replay</button></figcaption>
    </figure>

    <figure class="mo" data-demo="globe">
      <div class="mo__stage">
        <div class="gl">
          <canvas class="gl__cv" aria-hidden="true"></canvas>
          <div class="gl__panel" aria-live="polite">
            <p class="gl__route"><span class="gl__a">Geneva</span> to <span class="gl__b">Nairobi</span></p>
            <p class="gl__dist"><b>0</b> km</p>
            <ul class="gl__checks">
              <li><i aria-hidden="true"></i><span>Security training</span><em></em></li>
              <li><i aria-hidden="true"></i><span>Passport</span><em></em></li>
              <li><i aria-hidden="true"></i><span>Ticket class</span><em></em></li>
            </ul>
            <p class="gl__status"></p>
          </div>
        </div>
      </div>
      <figcaption><b>Checks that travel with you, UN travel</b><span>As the route draws, the trip gets checked. People see problems before they submit, not after.</span><button type="button" class="mo__replay">Next trip</button></figcaption>
    </figure>

  </div>
  <script src="/assets/motion.js" defer></script>
</div></section>
'''


# ---------------------------------------------------------------- Travel and Expense (UN agencies)
TALT = {
 "te-hero": "Create Travel Request, itinerary step. Suggested flights from Mumbai to New York, with the Emirates flight selected. A trip summary on the right adds up flights, hotels, meals and transport, and shows the budget available.",
 "te-step-1": "Traveler details step: purpose, destination and an extra stop, a table of travelers with staff details, the event, the currency, and the travel and budget approvers. The trip summary on the right already shows the route.",
 "te-step-2": "Itinerary step: flight segments with airline, times, class and estimated fare, and three suggested flights for the dates. The selected fare appears in the trip summary.",
 "te-step-3": "Expenses step: estimated flight, hotel, transport and daily allowance costs, a total, cost splits across teams, and the cost center, project code and funding source. The budget bar in the trip summary has turned red.",
 "te-step-4": "Review and submit step: travel details, traveler information, approvers, and the expense breakdown with the total, all on one page before it is sent.",
 "te-before": "The old Travel and Expense portal: a Shared Services Catalog with six tiles, Travel Planning, Travel Processing, Post Travel, Flight Booking, My Cases and My Bookings, and a panel of announcements.",
 "te-wireframe": "Wireframe of the new dashboard: four counts for awaiting approval, pending actions, claims in progress and payment due, a pending actions table with the reason and an Edit or Continue button, recent claims, quick actions and notifications.",
 "te-home": "The new home: Here's what you can do, with four large tiles for Create Travel Request, Submit Expenses, Travel Bookings and Flight Search, over a sunset sky.",
 "te-create": "A chooser on the home page: What would you like to create? Create Request, to submit a travel request for approval, or Create Travel Plan, to plan an upcoming trip.",
 "te-requests": "Requests dashboard: counts for pending requests, approved trips, total expenses and claims in process, and a table of requests with colour-coded states such as In progress, Sent back, Draft, Rejected, Approved and Missing.",
 "te-concept": "An early concept of the request: step two of three, Tickets and Expenses, with a ticket form, an empty expense lines table and the totals at the very bottom.",
 "te-plan": "Create a New Travel Plan: mission details, the primary traveler with staff ID, duty station and traveler type, a table to add more travelers from the directory, flight search, and approvers already filled in.",
 "te-track": "Travel Request Details: a banner saying Pending approval, currently with Sarah Mitchell, direct supervisor. Trip summary, travel details and expense breakdown on the left. An approval timeline on the right: submitted, supervisor review in progress, budget approval and final approval waiting.",
 "te-claims": "Travel Claims Dashboard: counts for approved requests, claims in progress and money reimbursed this year, and a list of trips where approved ones have a Start Claim button and claimed ones are closed.",
 "te-flight-search": "Search and Book Flights: one way or round trip, origin, destination, a stop, date and currency, and cards for upcoming organisation events, each with a Create Request button.",
 "te-flights": "Flight results from New York to London with filters for time, stops, airlines and price, and a Travel Insights and Tools button highlighted at the top.",
 "te-insights": "AI Travel Insights panel with sections for visa and documentation, cultural insights, local cuisine, safety and health, and the weather forecast, above a currency converter.",
 "te-drafts": "Drafts page: all drafts in one list, filtered by travel requests, flight searches and expense claims, each with its type, when it was last edited, its status, and Resume or Delete.",
 "te-help": "Help page: a search box for policies and guides, four topic cards, frequently asked questions with the first one open, and options for live chat, email or phone.",
 "te-profile": "Profile page: work details, reporting manager and personal details, with a side panel for payment currency, payment method and the daily allowance, and a 92 percent completion bar.",
}
TSIZE = {"te-hero": (2400, 1610), "te-step-1": (2000, 1342), "te-step-2": (2000, 1342), "te-step-3": (2000, 1342), "te-step-4": (2000, 1342),
         "te-home": (2000, 1183), "te-create": (2000, 1183), "te-requests": (1440, 966), "te-track": (2000, 1667), "te-claims": (2000, 1342),
         "te-plan": (1440, 1180), "te-wireframe": (1381, 1222), "te-before": (1365, 640), "te-concept": (1440, 1165), "te-flights": (1440, 1172),
         "te-insights": (763, 851), "te-flight-search": (1440, 1091), "te-drafts": (1440, 1091), "te-help": (1440, 1620), "te-profile": (1440, 1240)}


def tshot(name, lazy=True, cls="wshot"):
    w, h = TSIZE[name]
    ld = ' loading="lazy"' if lazy else ''
    return f'<img class="{cls}" src="/assets/travel/{name}.webp" alt="{TALT[name]}" width="{w}" height="{h}"{ld} decoding="async">'


def tfig(names, cap, cls=""):
    imgs = "".join(f'<a href="/assets/travel/{n}.webp">{tshot(n)}</a>' for n in names)
    return f'<figure class="mfig{(" " + cls) if cls else ""}"><div class="mfig__imgs">{imgs}</div><figcaption>{cap}</figcaption></figure>'


def tgrid(items, cls=""):
    cells = "".join(f'<li><a href="/assets/travel/{n}.webp">{tshot(n)}</a><p><b>{t}</b> {d}</p></li>' for n, t, d in items)
    return f'<figure class="tgrid{(" " + cls) if cls else ""}"><ul>{cells}</ul></figure>'


TE_HERO = f"""<div class="stage stage--te"><div class="te-hero">
 {tshot("te-hero", lazy=False, cls="te-hero__shot")}
 <div class="te-card" aria-hidden="true">
  <p class="te-card__id">TR-2026-0234</p>
  <p class="te-card__t">Pending approval</p>
  <p class="te-card__s">With Sarah Mitchell, direct supervisor</p>
  <ol class="te-card__steps">
   <li class="is-done" style="--i:0"><i></i>Submitted</li>
   <li class="is-now" style="--i:1"><i></i>Supervisor review</li>
   <li style="--i:2"><i></i>Budget approval</li>
   <li style="--i:3"><i></i>Final approval</li>
  </ol>
 </div>
</div></div>"""

TE_MM = [
 ("What services exist?", "Four jobs, first thing on the home page: request, expenses, bookings, flights."),
 ("I have a trip.", "Create travel request, one click from anywhere in the sidebar."),
 ("Is it approved?", "A state on every request, and a timeline that names who has it now."),
 ("Do I need to claim?", "Approved trips wait on the claims page with a Start claim button."),
 ("Where is my money?", "Claims in progress and money reimbursed this year, as numbers at the top."),
]


def te_mm():
    old = "".join(f"<li>{x}</li>" for x in ["Travel Planning", "Travel Processing", "Post Travel", "Flight Booking", "My Cases"])
    rows = "".join(f'<li style="--i:{i}"><b>{q}</b><span>{a}</span></li>' for i, (q, a) in enumerate(TE_MM))
    return f"""<figure class="mm" data-te>
 <div class="mm__old"><p class="mm__k">How the old portal was organised</p><ul>{old}</ul></div>
 <div class="mm__new">
  <p class="mm__cols" aria-hidden="true"><span>What people ask, in order</span><span>Where the new portal answers it</span></p>
  <ol class="mm__rows">{rows}</ol>
 </div>
 <figcaption>The left is a list of teams. The right is a trip. The redesign follows the right.</figcaption>
</figure>"""


TE_PERSONAS = [
 ("Traveler", "Alex", "I just want a frictionless way to book my trip, do my job, and get reimbursed without a headache.", "Submitted, tracked, paid.", True),
 ("Manager who approves", "Marcus", "I'm fine reviewing between meetings. Is it within budget? Just give me the summary.", "Review and decide in under 2 minutes.", True),
 ("Back-office processor", "David", "I'm the engine of ops. If I have to touch a request twice, the system has failed.", "Processed once, correctly, without rework.", True),
 ("Travel arranger", "Sarah", "I'm juggling requests from multiple executives. I need a control center, not just a booking form.", "Manage multiple travelers without losing track.", False),
 ("Budget approver, finance", "Priya", "My job is controlling cost and staying compliant. Show me the fund codes and the policy deviations.", "Clear visibility of funds and policy compliance.", False),
 ("Travel admin", "Linda", "I'm here when things break. My goal is a stable system where I can manually override when necessary.", "The system runs smoothly with few escalations.", False),
]


def te_personas():
    cards = []
    for i, (role, name, quote, ok, first) in enumerate(TE_PERSONAS):
        tag = '<span class="ps__tag">Designed for first</span>' if first else ""
        cards.append(f'<li class="ps__p{" is-first" if first else ""}" style="--i:{i}"><div class="ps__top"><span class="ps__av" aria-hidden="true">{name[0]}</span><div><h3>{name}</h3><p class="ps__role">{role}</p></div>{tag}</div>'
                     f'<blockquote><p>"{quote}"</p></blockquote><p class="ps__ok"><b>Success</b>{ok}</p></li>')
    return f"""<figure class="ps" data-te>
 <ul class="ps__grid">{''.join(cards)}</ul>
 <figcaption>Six roles, one persona each. The three marked first shaped version one.</figcaption>
</figure>"""


# Journey: 10 phases, and how people feel at five moments (x in 0..1000 of the curve, y lower = better)
TE_PHASES = ["Log in", "Profile", "Request", "Supervisor", "Compliance", "PO and invoice", "The trip", "Claim", "Claim check", "Paid"]
TE_MOODS = [(50, 128, "Start", "Neutral"), (250, 176, "Submit", "A little anxious"), (350, 62, "Approved", "Relief"),
            (650, 150, "Processing", "Waiting"), (950, 82, "Paid", "Closure")]


def _smooth(pts):
    d = f"M{pts[0][0]},{pts[0][1]}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]},{p2[1]}"
    return d


def te_journey():
    pts = [(0, 128)] + [(x, y) for x, y, _, _ in TE_MOODS] + [(1000, 82)]
    path = _smooth(pts)
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="7" style="--d:{x / 1000:.2f}"/>' for x, y, _, _ in TE_MOODS)
    below = ' class="is-below"'
    labels = "".join(f'<li{below if y >= 170 else ""} style="left:{x / 10}%;top:{y / 2.1:.1f}%;--d:{x / 1000:.2f}"><b>{m}</b><span>{f}</span></li>' for x, y, m, f in TE_MOODS)
    wait = ' class="is-wait"'
    phases = "".join(f'<li{wait if 4 <= i <= 8 else ""} style="--i:{i}"><span>{i + 1}</span>{p}</li>' for i, p in enumerate(TE_PHASES))
    return f"""<figure class="jr" data-te>
 <p class="jr__hint" aria-hidden="true">Swipe to see the whole trip</p>
 <div class="jr__scroll"><div class="jr__in">
  <div class="jr__curve">
   <svg viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true"><line class="jr__mid" x1="0" y1="105" x2="1000" y2="105"/><path class="jr__path" d="{path}"/></svg>
   <svg class="jr__dots" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true">{dots}</svg>
   <ol class="jr__moods" aria-label="How people feel along the way">{labels}</ol>
  </div>
  <ol class="jr__phases" aria-label="The ten steps of a trip">{phases}</ol>
 </div></div>
 <figcaption>Ten steps from logging in to getting paid, and how people feel along the way. The shaded steps are the long wait after approval, and the old portal showed none of it.</figcaption>
 <script src="/assets/te.js" defer></script>
</figure>"""


TE_FLOW = [
 ("te-step-1", "Traveler details", "Purpose, destination, who is travelling and who approves. The trip summary on the right starts filling in from the first field."),
 ("te-step-2", "Itinerary", "Flight segments, with suggested flights for the dates. Pick one and its fare lands in the summary straight away."),
 ("te-step-3", "Expenses", "Hotel, transport and daily allowance, then who pays: cost center, project code and funding source, split across teams if needed. The budget bar turns red as the total nears the limit."),
 ("te-step-4", "Review and submit", "Everything on one page before it goes, and a note that says exactly what happens next."),
]


def te_flow():
    tabs, panels = [], []
    for k, (key, name, text) in enumerate(TE_FLOW):
        on = k == 0
        w, h = TSIZE[key]
        tabs.append(f'<button type="button" role="tab" id="ft-{key}" aria-controls="fp-{key}" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}"><span class="feat__n">{k + 1}</span><b>{name}</b></button>')
        panels.append(f'<div class="feat__panel{" is-on" if on else ""}" role="tabpanel" id="fp-{key}" aria-labelledby="ft-{key}"{"" if on else " hidden"}>'
                      f'<a class="feat__img" href="/assets/travel/{key}.webp"><img src="/assets/travel/{key}.webp" alt="{TALT[key]}" width="{w}" height="{h}" loading="lazy" decoding="async"></a>'
                      f'<p><b>{k + 1}. {name}.</b> {text}</p></div>')
    return f'''<figure class="feat feat--flow">
 <div class="feat__tabs" role="tablist" aria-label="The travel request, step by step">{''.join(tabs)}</div>
 <div class="feat__stage">{''.join(panels)}</div>
 <script src="/assets/feat.js" defer></script>
</figure>'''


TRAVEL_CASE = dict(slug="travel", q="Is it approved? Where's my money?",
  dek="A travel and expense portal for UN agencies, rebuilt around the questions travelers actually ask",
  meta="Advance Solutions, for UN agencies. In design, 2026.",
  facts=[("Role", "Senior UI/UX designer: research, flows, interface"), ("Client", "UN agencies, through Advance Solutions"), ("Platform", "ServiceNow"), ("Status", "In design. Requests done, claims next")],
  mock=TE_HERO, cap="Real screens from the design file. People, trips and amounts are sample data.",
  staged=True, stage_word="Part",
  short=["Staff at UN agencies plan trips, get them approved, book, and claim back what they spent, all in one portal on ServiceNow.",
         "The old portal was organised by team. People think in questions: is it approved, do I need to claim, where is my money?",
         "I rebuilt it around those questions: a home that answers them, a request with a live cost and budget panel, and a timeline that names who has your request."],
  talk=[
   ("STAGE", "What was wrong"),
   ("What is it?", "<p>A travel and expense portal for staff at UN agencies, built on ServiceNow at Advance Solutions. Plan a trip, get it approved, book flights and hotels, claim back what you spent, and get paid.</p><p>I'm the designer on it: research, flows and the interface. It's in design now. Requests are done, and claims are next.</p>"),
   ("What was wrong with the old portal?", "<p>It was organised like the organisation. Six tiles, one per team: Travel Planning, Travel Processing, Post Travel, Flight Booking, My Cases and My Bookings. Before you could do anything, you had to know which team owned it.</p><p>A third of the page went to announcements. Nothing on it told you where your own trip was.</p>"),
   ("FIG", tfig(["te-before"], "The portal before: a catalog of services, one tile per team.", "mfig--narrow")),
   ("How do people actually think about a trip?", "<p>In questions, and always in the same order. I wrote the old structure next to the questions people ask about a trip. The gap was the brief.</p>"),
   ("FIG", te_mm()),
   ("PULL", "Nobody wants Travel Processing. They want to know if their trip is approved."),
   ("Who did you design for?", "<p>Six roles touch every trip, from the person travelling to the admin who fixes things when they break. I wrote a persona for each, with one line that says what success looks like for them.</p><p>Then I picked three to design for first: the traveler, the manager who approves, and the back-office processor. If a request works for those three, it works for most trips.</p>"),
   ("FIG", te_personas()),
   ("What does a trip look like, end to end?", "<p>Ten steps, from logging in to getting paid. I mapped how people feel along the way: neutral at the start, a little anxious when they submit, relieved at approval.</p><p>Then the longest stretch: compliance checks, purchase orders, the trip, the claim being checked. It's where people feel least in control, so it's where the design had to show the most.</p>"),
   ("FIG", te_journey()),
   ("STAGE", "What I designed"),
   ("Where did you start?", "<p>With a wireframe of a home page that answers the questions. Four numbers at the top: awaiting approval, pending actions, claims in progress, payment due.</p><p>Below them, anything that needs you, with the reason and the fix in one row. Sent back by your supervisor: edit. Receipt missing: edit. Draft: continue.</p>"),
   ("FIG", tfig(["te-wireframe"], "The first wireframe. Every number on it answers one of the questions.", "mfig--narrow")),
   ("What does the finished home do?", "<p>It leads with the four jobs people come for: create a travel request, submit expenses, see bookings, search flights. Creating starts with one honest choice: a request that goes for approval, or a plan to estimate costs first.</p><p>Requests get their own dashboard, where every trip shows its state in colour: in progress, sent back, draft, approved, rejected, or missing something.</p>"),
   ("FIG", tgrid([("te-home", "Home.", "Four jobs, nothing else competing."), ("te-create", "Create.", "A request for approval, or a plan to estimate first."), ("te-requests", "Requests.", "Every trip with its state, so nobody has to ask.")], "tgrid--3")),
   ("What changed in the request form?", "<p>In my early concepts, the form had three long steps and the total appeared only at the end. By then it's too late to change anything.</p><p>Now a trip summary sits beside every step and adds up as you go: route, days, nights, flights, hotels, meals, transport. Under it sits the budget available, with a bar that turns red as the trip gets close to the limit. You see the problem while you can still fix it.</p>"),
   ("FIG", te_flow()),
   ("PULL", "Show the cost while people can still change it."),
   ("Who fills it in?", "<p>Often not the traveler. Arrangers book for executives and whole teams. Her persona put it in one line: a control center, not just a booking form.</p><p>So a plan has a primary traveler and as many more as you need, picked from the staff directory with their staff ID and traveler type. Approvers come from the profile, so nobody has to look them up.</p>"),
   ("FIG", tfig(["te-plan"], "A travel plan: the primary traveler, more travelers from the directory, flights, and approvers already filled in.", "mfig--narrow")),
   ("How does someone know it's approved?", "<p>Every request has one page that answers it. The banner gives the status and who has it right now: pending approval, with Sarah Mitchell, direct supervisor. A timeline shows each step: supervisor, then budget, then final approval. Comments live on the request, not in email.</p><p>\"Pending\" on its own is not an answer. A name is.</p>"),
   ("FIG", tfig(["te-track"], "One page per request: status, who has it, the approval timeline and the conversation.")),
   ("And claiming the money back?", "<p>A claim starts from the trip, not from a blank form. The claims page lists your trips, and approved ones have a Start claim button, so dates, destination and purpose are already there. Claimed trips close.</p><p>The claim form itself is what I'm designing next.</p>"),
   ("FIG", tfig(["te-claims"], "Claims start from approved trips. Reimbursed this year sits at the top, because that's the number people ask about.")),
   ("What else did travelers need?", "<ul><li><b>Flights within policy.</b> Search shows options that meet travel policy, and upcoming organisation events let you start a request straight from the event.</li><li><b>AI travel insights.</b> Visa and documents, safety and health, weather, and a currency converter, one click from the results.</li><li><b>Drafts in one place.</b> Unfinished requests, flight searches and claims, each with Resume.</li><li><b>Help that answers first.</b> Policy questions up front, then chat, email or phone.</li><li><b>A profile set once.</b> Payment method and daily allowance live here, so claims don't ask again.</li></ul>"),
   ("FIG", tgrid([("te-flight-search", "Flight search.", "Start from a route, or from an event."), ("te-flights", "Results.", "Filters on the left, insights one click away."), ("te-insights", "Travel insights.", "Visa, safety, weather and currency."),
                  ("te-drafts", "Drafts.", "Every unfinished thing, with Resume."), ("te-help", "Help.", "Answers before tickets."), ("te-profile", "Profile.", "Payment and allowance, set once.")], "tgrid--3")),
   ("STAGE", "Where it stands"),
   ("Anything not go to plan?", "<p>Yes. The live trip summary and the richer widgets need a custom portal, and ServiceNow's standard request forms can't do them. Instead of fighting the platform, we planned a ServiceNow-native version first, on standard tables and forms, and kept the richer widgets for the portal build.</p>"),
   ("What's next?", "<p>Finish claims, then test with real travelers, approvers and processors. The persona success lines are the test: submitted, tracked, paid. Review and decide in under two minutes. Processed once, without rework.</p>"),
  ],
  learned=[
   ("Structure is a design decision", "The old portal mirrored the org chart. Organising around people's questions changed more than any visual polish could."),
   ("Show cost early", "A total at the end of a form arrives too late. A live summary lets people fix the trip before anyone has to send it back."),
   ("Name the person", "Pending tells you nothing. Who has it, and what comes next, is what stops the follow-up emails."),
   ("Design for the people you never see", "Processors never touch the form, but every bad field lands on their desk. Designing for them made the form better for everyone."),
  ])


# ---------------------------------------------------------------- TeamOne, the internal roster

TR_ALT = {
 "tr-table": "TeamOne roster as a table. Ten experts with country, technology, functional area, languages, region and the date they are next available. Two of them are ticked, and a bar at the bottom offers to email both.",
 "tr-free": "The roster filtered to people who are available. Three of ten experts are left, and the filter shows as a tag above the list.",
 "tr-cards": "The same roster as cards, each with rating, place, years of experience, top skills, and buttons to view the profile or make contact.",
 "tr-profile": "An expert's profile on the availability tab: 50% utilised, two active projects, next available on 21 December 2026, and a month calendar coloured by how busy each day is.",
 "tr-skills": "An expert's profile on the technical skills tab: Azure at expert level, ServiceNow and DevOps at advanced, and three certificates.",
 "tr-me": "The Digital Advisor's own page: 50% utilised, two projects, four open weeks, a month calendar in yellow, green and red, and a panel to update a week.",
 "tr-edit": "Editing a profile. Every skill has a level from beginner to expert, picked with one click.",
}


def tr_shot(name, lazy=True, cls="wshot"):
    ld = ' loading="lazy"' if lazy else ''
    return f'<img class="{cls}" src="/assets/team-roster/{name}.webp" alt="{TR_ALT[name]}" width="2000" height="1250"{ld} decoding="async">'


# The two sides in one picture: the panel where an expert sets a week, over the table where that date shows up.
TR_HERO = f"""<div class="stage stage--te stage--tr"><div class="te-hero">
 {tr_shot("tr-table", lazy=False, cls="te-hero__shot")}
 <span class="tr-hit" aria-hidden="true"></span>
 <img class="tr-week" src="/assets/team-roster/tr-week.webp" alt="The panel where an expert sets a week: which week, project work, partly available, fully available or on leave, and a percentage." width="796" height="1028" decoding="async">
</div><script src="/assets/te.js" defer></script></div>"""

TR_ICON = {
 "lead": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
 "expert": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 15l2 2 4-4"/></svg>',
}
TR_PEOPLE = [
 ("lead", "Primary Digital Advisor", "Finds the expert and staffs the work", "Who can do this, and when are they free?",
  ["Search by name, skill or certificate", "Filters for availability, workload, skills, region and language", "A table to compare, cards to browse", "Every profile with levels, certificates and a calendar", "One email to several people at once"]),
 ("expert", "Digital Advisor", "Is the expert", "Does the roster show my time and skills as they really are?",
  ["The month in colour: free, partly free, booked, on leave", "One panel to change a week", "Skills with four levels, from beginner to expert", "Certificates in one place", "How full the calendar is, and how many weeks are open"]),
]


def tr_people():
    cards = "".join(
        f'<li class="ps__p is-first" style="--i:{i}"><div class="ps__top"><span class="ps__av" aria-hidden="true">{TR_ICON[k]}</span><div><h3>{role}</h3><p class="ps__role">{job}</p></div></div>'
        f'<p class="ps__ask">{ask}</p><ul class="ps__has">{"".join(f"<li>{x}</li>" for x in has)}</ul></li>'
        for i, (k, role, job, ask, has) in enumerate(TR_PEOPLE))
    return f"""<figure class="ps ps--two" data-te>
 <ul class="ps__grid">{cards}</ul>
 <figcaption>The question each of them brings, and what the app gives them for it.</figcaption>
</figure>"""


# Picture, name, text, and where the picture zooms in: the spot that stays put (x %, y %) and how much.
TR_LEAD = [
 ("tr-free", "Narrow it down", "Filters start with what matters most for staffing: who is free, and how much of their week is taken. Then skills, team, experience and language. Here one filter takes ten people to three, and it stays in sight as a tag.", 0, 50, 1.38),
 ("tr-cards", "Compare or browse", "The table puts people side by side. The cards are for browsing: rating, place, years of experience and top skills, with the profile one click away.", 100, 78, 1.27),
 ("tr-profile", "Check the calendar", "The profile shows how full someone is, what they are working on and the date they are next free, with the month in colour underneath.", 50, 100, 1.22),
 ("tr-table", "Write to all of them", "Tick the people who fit and send one email to all of them, instead of opening every profile.", 100, 100, 1.27),
]
TR_EXPERT = [
 ("tr-me", "See the month", "The first thing on the page is their own time. Green is free, yellow is partly free, red is booked. The ring at the top says how full they are.", 12, 100, 1.62),
 ("tr-me", "Change a week", "Pick the week, say what it is, set the percentage. That is the whole job, so it can be done between two meetings.", 100, 95, 1.7),
 ("tr-edit", "Keep skills honest", "Every skill has four levels to choose from, with the date of the last update next to them.", 50, 95, 1.35),
 ("tr-skills", "Look at it from outside", "This is what the person who staffs the work sees: levels, certificates and the same calendar.", 50, 60, 1.22),
]


def tr_flow(key, label, steps):
    tabs, panels = [], []
    for k, (pic, name, text, x, y, z) in enumerate(steps):
        on, i = k == 0, f"{key}-{k + 1}"
        tabs.append(f'<button type="button" role="tab" id="ft-{i}" aria-controls="fp-{i}" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}"><span class="feat__n">{k + 1}</span><b>{name}</b></button>')
        panels.append(f'<div class="feat__panel{" is-on" if on else ""}" role="tabpanel" id="fp-{i}" aria-labelledby="ft-{i}"{"" if on else " hidden"}>'
                      f'<a class="feat__img" href="/assets/team-roster/{pic}.webp" style="--x:{x}%;--y:{y}%;--z:{z}">{tr_shot(pic, cls="feat__shot")}</a>'
                      f'<p><b>{name}.</b> {text}</p></div>')
    return f"""<figure class="feat feat--flow feat--auto">
 <div class="feat__tabs" role="tablist" aria-label="{label}">{''.join(tabs)}</div>
 <div class="feat__stage">{''.join(panels)}</div>
 <script src="/assets/feat.js" defer></script>
</figure>"""


TEAM_CASE = dict(slug="team-roster", q="Who's free, and from when?",
  dek="TeamOne, a roster for finding UNICEF's own digital experts and planning their time",
  meta="UNICEF, through Advance Solutions. Working prototype, 2026.",
  facts=[("Role", "Senior UX designer"), ("Client", "UNICEF, through Advance Solutions"), ("Built as", "Working prototype in code"), ("Made for", "Primary Digital Advisors and Digital Advisors")],
  mock=TR_HERO, project="https://internal-roster-v1.netlify.app/", project_label="View prototype",
  cap="Real screens from the prototype. People, ratings and dates are sample data.",
  staged=True, stage_word="Part",
  short=["UNICEF's digital experts sit in country offices, regional hubs and headquarters. When a programme needs one, a name is only half of the answer. The other half is time.",
         "TeamOne puts both in one place: skills and certificates you can check, and a calendar that says who is free, from which week, and for how much of it.",
         "It's designed around two people. One staffs the work, so they search, compare and get in touch. The other is the expert, who keeps their own weeks and skills up to date."],
  talk=[
   ("STAGE", "Two people, one calendar"),
   ("What is it?", "<p>TeamOne is how UNICEF brings its digital experts together: country offices, regional hubs and headquarters working as one team. This is the roster behind it, where you find the right person and see when they have time.</p>"),
   ("How is it different from the Experts Roster?", "<p>The Experts Roster answers who is right for a job. This one starts from the people already on the team, and answers the next question: when can they start, and how much of their week is left?</p>"),
   ("Who is it for?", "<p>Two people, mainly. The Primary Digital Advisor has programmes to staff. The Digital Advisor is the expert who gets asked.</p><p>There is a lighter third role, the end user in a country office, who browses the roster and asks for support. So the app starts with one question, which of these are you, and opens the right view. You can switch at any time from the header.</p>"),
   ("FIG", tr_people()),
   ("PULL", "A roster is only as good as the last time somebody updated it."),
   ("STAGE", "For the person who staffs the work"),
   ("What do they do all day?", "<p>They match a need to a person, against the clock. So every row in the roster ends with a date: available now, or the day someone is free again. And four numbers at the top say how many are free in the next 30 days, partly free, fully booked or on leave.</p>"),
   ("FIG", tr_flow("tl", "How a Primary Digital Advisor finds someone", TR_LEAD)),
   ("STAGE", "For the expert"),
   ("Why would an expert keep it up to date?", "<p>Because it's quick, and because it's about them. Their page opens on their own month, not on a form. Changing a week takes three choices, and the panel says what happens next: managers can now find and book you.</p>"),
   ("FIG", tr_flow("te", "How a Digital Advisor keeps their time and skills up to date", TR_EXPERT)),
  ])


CASES = [
 dict(slug="wardio", q="What if the patient came back tomorrow?",
  dek="Wardio, a virtual hospital ward that helps MBBS students learn by making real decisions",
  meta="My own product. Founder and designer, 2026.",
  facts=[("Role", "Founder, product designer, builder"), ("Platform", "Android, built in Flutter"), ("Rating", f'<a href="{PLAY}" rel="noopener">4.9 on Google Play</a>'), ("Cases", "54 patient cases")],
  mock=MOCK_WARDIO, hero=wardio_stream(), cap="Real screens from the live app.",
  decisions=[
   ("Let go of my headline feature.", "The timetable was my headline. Moving it to a quiet tool underneath made the whole product clearer."),
   ("Bring the patient back.", "Each patient returns, better or worse depending on what you decided. That's the reason to open the app tomorrow, not a streak."),
   ("Never crush people with a score.", "Mistakes show up as amber quick fixes, never red. An unsafe choice is still called unsafe."),
   ("Make AI earn trust.", "I tested how it fails, kept doctors in the review loop, and made it name its sources and add safety notes."),
  ],
  learned=[
   ("What people say isn't what they do.", "Students asked for a study plan. In real use, nobody opened the app at night to read one. They came back for a patient."),
   ("Design for the rules people live with.", "Colleges still sign paper logbooks. A digital copy that can't replace paper is just more work, so I stopped pushing it."),
  ],
  after_short=reviews_block(),
  short=["Wardio started as a study planner. A student survey and real users showed me that wasn't the problem worth solving.",
         "It became a virtual ward: 54 patient cases, night calls, consultant reviews, and patients who come back.",
         "I designed it and I build it. It's live on Google Play with a 4.9 rating."],
  talk=[
   ("So what is Wardio?", "<p>An Android app for medical students in India. You run a virtual ward. You admit patients, order tests, make calls on the night shift, and discharge them once the consultant agrees.</p><p>It's my own product. I lead the design and the build.</p>"),
   ("Where did it start?", "<p>As a study planner with a clinical logbook. Before building more, I asked nine MBBS students how they study and what they'd pay for. Nine is small, so I treated it as a set of signals, not proof. Two signals were loud.</p>"),
   ("FIG", survey_fig()),
   ("What went wrong?", "<p>A doctor testing the beta said what the survey had hinted: most colleges still want the paper logbook. A digital copy doesn't replace it, so it's just more work.</p><p>And the timetable wasn't landing. In the survey, five of nine said they'd want today's study plan first. In real use, nobody opened the app at night to look at a plan.</p>"),
   ("PULL", "Students said they wanted a plan. What kept them coming back was a patient."),
   ("So what did you change?", "<p>The whole product. Students don't lack plans. They lack practice making real decisions before they're on a real ward. So Wardio became a ward, and the planner and logbook became quiet tools underneath.</p>"),
   ("What does a session feel like?", "<p>Like a real shift. Every case follows the steps a junior doctor takes on the ward.</p><p>The ward pushes back, too. At night the nurse calls and you triage. A wrong call is flagged as an unsafe choice, with the reason why. The consultant asks follow-up questions, and you can only discharge once they clear it.</p>"),
   ("FIG", walk_block()),
   ("Why does the patient come back?", "<p>That's the retention design. It gives you a reason to open the app tomorrow that isn't a streak or a push notification. It's someone you're responsible for.</p>" + RIYA),
   ("How do new users start?", "<p>With a case, not a sign-up form. The first screen is a short micro-case. Sign-up comes only after the debrief, framed as saving your ward.</p>"),
   ("And the AI parts?", "<p>Medical AI can be confidently wrong, so I test it hard. I stress-tested it on tough clinical topics and logged how it fails: invented citations, made-up mechanisms, steps in the wrong order. The MCQs are checked by 20 doctors.</p><p>Ananya, the tutor, says what it's working on, names the textbook it follows, and turns any answer into a short quiz.</p>"),
   ("FIG", GAL_ASK),
   ("What's next?", "<p>Proving it works. Before looking at any data, I wrote down four checks: do students come back the next morning, do they finish their first case, are they still here at day 30, and will they pay.</p>"),
  ]),
 MITRA_CASE,
 ILL_CASE,
 HS_CASE,
 ROSTER_CASE,
 TRAVEL_CASE,
 TEAM_CASE,
 dict(slug="field-it", script="map.js", q="What does a site manager need in the first five seconds?",
  dek="An IT operations portal for a UN agency's field offices",
  meta="Advance Solutions, portal redesign. 2026.",
  facts=[("Role", "Senior UX designer"), ("Company", "Advance Solutions"), ("Platform", "ServiceNow, web maps"), ("Year", "2026")],
  mock=MOCK_FIELD, cap=REC,
  short=["Site managers keep IT running in field offices around the world.",
         "The portal now opens on a map and a queue of what needs action, not a wall of records.",
         "I proposed a reading order for each site. A site manager confirmed it, and showed me what I'd missed."],
  talk=[
   ("Who uses this?", "<p>Site managers who look after IT in field offices across many countries: servers, network gear, satellite links, backup power and vendor contracts. When something breaks in a remote office, they find out first and fix it.</p>"),
   ("What was wrong before?", "<p>Everything had the same weight. A healthy site and a site running on battery looked the same in a list. You had to dig to find the fire.</p>"),
   ("So what opens first?", "<p>A world map. Every site is a marker. Healthy sites stay quiet and sites with problems get loud. Next to the map sits an action queue, sorted by what needs attention, not by when a ticket was created.</p>"),
   ("And when you open one site?", "<p>This is where I spent the most time, on the order more than the look. I proposed alerts first, then device health, pending tasks, contacts, contracts, and configuration last. What you check daily goes at the top. What you set once goes at the bottom.</p>"),
   ("Did real users agree?", "<p>Mostly, and the \"mostly\" was the useful part. A site manager agreed with the order, then explained how they actually think: in asset types. Servers. Network devices. Telecoms and satellites. UPS and power.</p><p>They also needed contract details and IT vendor addresses close at hand. My first version had neither, and that gap would have sent people back to spreadsheets.</p>"),
   ("PULL", "Getting the order right did more than any amount of visual polish."),
   ("What did it look like in the end?", "<p>Light and plain on purpose. ServiceNow-style forms so it felt like the platform people already use, clear alert banners, a small map on every site page, and links to nearby sites in the same region.</p>"),
  ]),
]

ORDER = [c["slug"] for c in CASES]




def ext_link(label, url, cls="view-project", note=""):
    n = f'<span class="view-project__note">{note}</span>' if note else ""
    return (f'<p class="{cls}-wrap"><a class="{cls}" href="{url}" target="_blank" rel="noopener noreferrer">{label}{EXT}'
            f'<span class="sr"> (opens in a new tab)</span></a>{n}</p>')


def learned_block(items):
    if not items:
        return ""
    cells = "".join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t, d in items)
    return f'''<section class="learned" aria-labelledby="lr"><h2 id="lr">What I learned</h2><ul class="learned__grid">{cells}</ul></section>'''


def decisions_block(items):
    if not items:
        return ""
    cells = "".join(f'<li><h3>{t}</h3><p>{d}</p></li>' for t, d in items)
    return f'''<section class="learned learned--first" aria-labelledby="dc"><h2 id="dc">The decisions that mattered</h2><ul class="learned__grid">{cells}</ul></section>'''


# ---------------------------------------------------------------- the talks
# Press his portrait on a case page and he explains the project in his own voice, while the pictures move to what he names.
# The words and cues are in talk_<slug>.json, the times in talk_<slug>_times.json (made by art/talk.py). Behaviour: assets/talk.js.
# The pictures for Wardio are below, for the others in talk_<slug>.py, with their styles in assets/talk-<slug>.css.
# What the last button of a talk leads to, beside "Read the full story".
TALK_LAST = {"wardio": (PLAY, "See it on Google Play"), "illuminaite": ("project", "Open the live demo"), "mitra": ("project", "View prototype")}

# The quiet music under every talk: "Serendipity" by Purrple Cat, from Pixabay (README, assets/talk.js).
TUNE = "/assets/talk/serendipity.m4a"


def screen_piece(name, x, y, w, h, r, cls="", alt="", inner=""):
    """A piece of a real screen, cut out along the edges of one of its own cards (r is how round its corners are) and shown bigger. Measured on the screen at 480 by 1046."""
    return (f'<div class="tk-cut {cls}" style="aspect-ratio:{w}/{h};border-radius:{100 * r / w:.2f}%/{100 * r / h:.2f}%"><img src="/assets/wardio/{name}.webp" alt="{alt}" width="720" height="1569" loading="lazy" decoding="async" '
            f'style="width:{48000 / w:.3f}%;left:{-100 * x / w:.3f}%;top:{-100 * y / h:.3f}%">{inner}</div>')


def spot(name, x, y):
    """Where his pointer goes, in percent of the thing it sits in."""
    return f'<i class="tk-spot" data-spot="{name}" style="left:{x:.1f}%;top:{y:.1f}%"></i>'


def talk_phone(name, cls="", lit="", spots=()):
    """A whole screen in its phone. Spots are measured on the screen at 480 by 1046, and moved in by the frame."""
    marks = "".join(spot(n, 3.4 + 93.2 * x / 480, 1.6 + 96.8 * y / 1046) for n, x, y in spots)
    return f'<div class="tk-phone {cls}"{f""" data-lit="{lit}" """ if lit else ""}>{shot(name)}{marks}</div>'


def talk_pictures(slug):
    """The pictures in the order he talks about them: name, ground, and what is in it."""
    import importlib, sys, types
    if slug == "wardio":
        return talk_pictures_wardio()
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
    return importlib.import_module(f"talk_{slug}").pictures(types.SimpleNamespace(**globals()))


def talk_pictures_wardio():
    """The pictures in the order he talks about them. Only what is on this page: the real screens, the survey, the reviews and lines from the story."""
    said = {q: a for q, a in next(c for c in CASES if c["slug"] == "wardio")["talk"]}
    survey = {label: n for _, rows in SURVEY for label, n, _ in rows}
    flagged = "A wrong call is flagged as an unsafe choice, with the reason why."
    fails = ["Invented citations", "Made-up mechanisms", "Steps in the wrong order"]
    read = ["Students asked for a study plan.", "In real use, nobody opened the app at night to read one."]
    pull = ["Students said they wanted a plan.", "What kept them coming back was a patient."]
    learned = next(c for c in CASES if c["slug"] == "wardio")["learned"][0][1]
    # These are lines from the page. If they change there, they have to change here.
    assert flagged in said["What does a session feel like?"] and ", ".join(fails).lower() in said["And the AI parts?"].lower()
    assert all(r in learned for r in read) and " ".join(pull) == said["PULL"]

    def asked(label, *spots):
        n = survey[label]
        return (f'<div class="tk-count"><p class="tk-count__n"><b>{n}</b> of 9</p><div class="tk-count__dots">{survey_dots(n, True)}{"".join(spot(name, x, 60) for name, x in spots)}</div>'
                f'<p class="tk-count__what">{label}</p></div>')
    cells = {n: (n, d, t) for n, d, t in REVIEWS}
    reviews = "".join(review_cell(*cells[n], 3) for n in ("Omkar D.", "Akshaya J.", "Omkar N."))
    riya = dict(x=19.5, y=136.9, w=441, h=98.2, r=23.4)
    return [
        ("open", "ward", talk_phone("history-chat", "tk-phone--side") + talk_phone("ward-home", "tk-phone--mid", spots=[("open.top", 240, 178), ("open.bed", 250, 640)]) + talk_phone("discharge", "tk-phone--side")),
        ("made", "paper", talk_phone("exam") + talk_phone("viva", spots=[("made.a", 250, 470)]) + talk_phone("patients") + talk_phone("ask-answer", spots=[("made.b", 250, 420)]) + talk_phone("logbook")),
        ("study", "clay", f'<figure>{talk_phone("timer", spots=[("study.timer", 386, 300)])}<figcaption>Study timer, in the app today</figcaption></figure>'
                          f'<figure>{talk_phone("logbook")}<figcaption>Logbook, in the app today</figcaption></figure>'),
        ("survey", "dark", '<div class="tk-survey" data-lit="nine plan"><p class="tk-survey__k">Student survey, July to August 2026</p>'
                           f'<p class="tk-survey__lead">9 MBBS students, most in their clinical years. Every dot is one student.</p>'
                           f'<div class="tk-survey__rows">{asked("Want AI-made study plans", ("survey.nine", 95), ("survey.seven", 73))}{asked("Expect today" + chr(39) + "s study plan first when they open an app")}</div>'
                           '<p class="tk-survey__note">Nine answers is a small sample, so I read them as signals, not proof.</p></div>'),
        ("night", "night", f'<p class="tk-words"><span data-lit="asked">{read[0]}</span> <span data-lit="nobody">{read[1]}</span></p>'),
        ("patient", "peach", screen_piece("history-chat", 28, 586, 394, 182, 16, "tk-cut--said", "Karthik answers in the history step: he fell asleep around 2 AM in a wooden chair with his right arm over the backrest, and at 9 AM the wrist was hanging limp.")
                             + screen_piece("patients", 20.2, 440.9, 439.6, 148.2, 22, "tk-cut--karthik", "A patient card: Karthik, a 24-year-old man. Wrist Drop After a Night Out. Beginner, 10 minutes.", spot("patient.face", 13, 84))),
        ("ward", "sage", talk_phone("ward-home") + screen_piece("ward-home", 19.5, 407.5, 441, 406, 14, "tk-cut--bed", "", spot("ward.bed", 52, 64))),
        ("pick", "paper", talk_phone("patients", lit="pick", spots=[("pick.row", 431, 520)]) + talk_phone("history-chat", lit="ask", spots=[("pick.ask", 418, 340)])),
        ("check", "sage", talk_phone("exam", lit="examine", spots=[("check.wrist", 240, 402)]) + talk_phone("lab", lit="lab", spots=[("check.lab", 411, 428)])),
        ("treat", "peach", talk_phone("treatment") + f'<div class="tk-beside">{screen_piece("treatment", 35.6, 399.8, 409.4, 103.3, 25.2, "tk-cut--row", "", spot("treat.tick", 93, 70))}'
                           f'<p class="tk-line" data-lit="flag">{flagged}{spot("treat.flag", 30, 106)}</p></div>'),
        ("back", "clay", talk_phone("ward-home") + f'<div class="tk-beside">{screen_piece("ward-home", **riya, cls="tk-cut--row", inner=spot("back.riya", 71, 74))}'
                         '<p class="tk-line">This time it is Riya, back for her review. The ward remembers her.</p></div>'),
        ("outcome", "paper", talk_phone("discharge", lit="right", spots=[("outcome.right", 425, 800)]) + talk_phone("discharged", lit="file", spots=[("outcome.file", 445, 306)])),
        ("tutor", "dark", talk_phone("ask-thinking", lit="think", spots=[("tutor.think", 452, 392)]) + talk_phone("ask-answer", lit="answer", spots=[("tutor.answer", 440, 352)])),
        ("fails", "clay", '<div class="tk-sheet" data-lit="fails"><p>I stress-tested it on tough clinical topics and logged how it fails:</p><ul>'
                          + "".join(f"<li>{f}</li>" for f in fails) + f'</ul>{spot("fails.list", 62, 52)}</div>'),
        ("source", "dark", talk_phone("ask-sources") + screen_piece("ask-sources", 15.5, 128, 450, 349, 24, "tk-cut--source", "", spot("source.book", 69, 60))),
        ("play", "paper", f'<div class="tk-play"><div class="tk-play__score"><b>4.9{spot("play.score", 90, 84)}</b><span>{STARS5}on Google Play</span><img src="{BADGE}" alt="" width="646" height="250" loading="lazy" decoding="async"></div>'
                          f'<div class="tk-play__said">{reviews}</div></div>'),
        ("end", "sage", f'<div class="tk-end" data-lit="plan"><p class="tk-line">{pull[0]}</p><div class="tk-end__card">{asked("Want AI-made study plans", ("end.plan", 73))}</div></div>'
                        f'<div class="tk-end" data-lit="patient"><p class="tk-line">{pull[1]}</p>{screen_piece("ward-home", **riya, cls="tk-cut--row", alt="Riya is back for follow-up. Review date today, in OPD.", inner=spot("end.patient", 71, 74))}</div>'),
    ]


def talk_data(slug):
    """The words with their times. None as long as there is no recording, or there are no pictures for it."""
    import json
    here = pathlib.Path(__file__).resolve().parent
    words, times = here / f"talk_{slug}.json", here / f"talk_{slug}_times.json"
    if not words.exists() or not times.exists() or (slug != "wardio" and not (here / f"talk_{slug}.py").exists()):
        return None
    words, times = json.loads(words.read_text(encoding="utf-8")), json.loads(times.read_text(encoding="utf-8"))
    if "say" not in times or not times.get("photo"):
        return None
    say, cues, k = [], [], 0
    for i, part in enumerate(words["parts"]):
        for n, c in enumerate(part["say"]):
            assert k < len(times["say"]) and len(times["say"][k]["words"]) == len(c["text"].split()), f'The words of the talk have changed at "{c["text"]}". Run art/talk.py with the recording again.'
            t = times["say"][k]
            plain = [w.strip(".,!?:;").lower() for w in c["text"].split()]
            say.append(dict(part=i, start=t["start"], text=c["text"], head=c.get("head") or (part["head"] if n == 0 else None)))
            for cue in c.get("cues", []):
                word, _, nth = cue.get("at", "").partition("#")
                at = t["start"]
                if word:
                    hits = [j for j, w in enumerate(plain) if w == word.lower()]
                    assert len(hits) >= int(nth or 1), f'The talk has no word "{cue["at"]}" in "{c["text"]}"'
                    at = t["words"][hits[int(nth or 1) - 1]]
                cues.append(dict(at=at, **{a: cue[a] for a in ("show", "point", "lit") if a in cue}))
            k += 1
    assert k == len(times["say"]), "The talk has fewer captions than before. Run art/talk.py with the recording again."
    return dict(times, say=say, cues=cues, parts=words["parts"])


def clock(seconds):
    return f"{int(seconds) // 60}:{int(seconds) % 60:02d}"


PLAY_MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4a.8.8 0 0 0-1.2.7z"/></svg>'


def talk_row(c):
    """The lede, and beside it the portrait that starts the talk. While the voice or the photo is a stand-in, talk.js only shows it on this computer."""
    dek, t = f'<p class="dek">{c["dek"]}</p>', talk_data(c["slug"])
    if not t:
        return dek
    return f"""<div class="talk-row">{dek}
   <button class="talk-go" type="button"{" hidden" if t["standin"] else ""}><span class="talk-go__face"><img src="/assets/talk/portrait-s.webp" alt="" width="240" height="240"><i>{PLAY_MARK}</i></span><span class="talk-go__say"><b>Hear me walk you through it</b><small>{clock(t["length"])}{". AI voice, not my real accent." if t.get("ai") else ""}</small></span></button>
  </div>"""


def talk_view(c):
    """The talk itself. It waits in a template, so nothing in it is fetched before somebody wants to hear it."""
    import html
    t = talk_data(c["slug"])
    if not t:
        return ""
    seen = {q["show"] for q in t["cues"] if "show" in q}
    pictures = [p for p in talk_pictures(c["slug"]) if p[0] in seen]  # one that no caption shows stays out
    to, label = TALK_LAST.get(c["slug"], ("", ""))
    to = c.get("project", "") if to == "project" else to
    last = f'<a href="{to}" rel="noopener">{label}</a>' if to else ""
    spots = set(__import__("re").findall(r'data-spot="([^"]+)"', "".join(h for _, _, h in pictures)))
    for q in t["cues"]:  # a cue that names something that isn't there
        assert q.get("show", "open") in [n for n, _, _ in pictures] and q.get("point", "none") in spots | {"none"}, q
    cues = ";".join(f'{q["at"]},{q.get("show", "")},{q.get("point", "")},{q.get("lit", "")}' for q in t["cues"])
    say = "".join(f'<li data-at="{s["start"]}" data-part="{s["part"]}"{f""" data-head="{html.escape("|".join(s["head"]).replace(chr(39), chr(8217)))}" """ if s["head"] else ""}>{html.escape(s["text"], quote=False)}</li>' for s in t["say"])
    column = "".join(f'<section class="tk-pic tk-pic--{g} tk-pic--{n}" data-pic="{n}"><div class="tk-pic__in">{h}</div></section>' for n, g, h in pictures)
    parts = "".join(f'<li><button type="button" aria-label="Part {i + 1}: {html.escape(" ".join(p["head"]).replace(chr(39), chr(8217)))}"></button></li>' for i, p in enumerate(t["parts"]))
    facts = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in c["facts"])
    name = c["dek"].split(",")[0]
    return f"""
<template id="talk" data-voice="/assets/talk/{c["slug"]}.m4a" data-tune="{TUNE}" data-length="{t["length"]}" data-standin="{str(t["standin"]).lower()}" data-levels="{t["levels"]}" data-cues="{cues}">
<dialog class="tk" role="dialog" aria-modal="true" aria-label="Srikanth walks you through {name}">
 <div class="tk__wall"></div>
 <div class="tk__stage" tabindex="0" role="region" aria-label="Pictures of {name}"><div class="tk__col">{column}</div></div>
 <div class="tk__over">
  <div class="tk__hand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4.2 3.1l15.3 6.6c.9.4.8 1.7-.1 2l-6.3 1.9-2.6 6c-.4.9-1.7.8-2-.1L3 4.4c-.3-.8.5-1.6 1.2-1.3z"/></svg><b>Srikanth</b></div>
  <button class="tk__follow" type="button">Follow along</button>
  <p class="tk__cap" aria-hidden="true"><span></span></p><p class="tk__cap"><span></span></p>
  <p class="tk__next"><button class="tk__read" type="button">Read the full story</button>{last}</p>
 </div>
 <div class="tk__side">
  <p class="tk__name">{name}</p>
  <h2 class="tk__head"><span></span> <span></span></h2>
  <dl class="tk__facts">{facts}</dl>
  <div class="tk__face"><canvas aria-hidden="true"></canvas><img src="/assets/talk/portrait.webp" alt="Srikanth Gowda" width="640" height="640"></div>
  <p class="tk__time"><b>0:00</b><span>of {clock(t["length"])}</span>{"<small>AI copy of my voice, not my real accent.</small>" if t.get("ai") else ""}</p>
  <button class="tk__play" type="button" aria-label="Pause"><svg class="tk__i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.6" height="13" rx="1.2"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1.2"/></svg>{PLAY_MARK.replace("<svg ", '<svg class="tk__i-play" ')}<svg class="tk__i-again" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5V9h4.5"/></svg></button>
  <button class="tk__close" type="button" aria-label="Close the talk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>
  <ol class="tk__parts" aria-label="Parts">{parts}</ol>
 </div>
 <ol class="tk__script" hidden>{say}</ol>
</dialog>
</template>"""


# ---------------------------------------------------------------- the talk ends


def case_page(c):
    i = ORDER.index(c["slug"])
    order = [x for x in STORY_ORDER]
    k = order.index(c["slug"]) if c["slug"] in order else -1
    nxt = next(x for x in CASES if x["slug"] == order[(k + 1) % len(order)])
    facts = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in c["facts"])
    short = "".join(f"<li>{s}</li>" for s in c["short"])
    talk = []
    step = 0
    qtag = "h3" if c.get("staged") else "h2"
    for q, a in c["talk"]:
        if q == "STAGE":
            step += 1
            word = c.get("stage_word", "Step")
            label = f'<p class="stage-head__n">{word} {step}</p>' if word else ""
            talk.append(f'<div class="stage-head" id="step-{step}">{label}<h2>{a}</h2></div>')
        elif q == "FIG":
            talk.append(a)
        elif q == "PULL":
            talk.append(f'<blockquote class="pull"><p>{a}</p></blockquote>')
        else:
            talk.append(f'<div class="qa"><{qtag} class="q">{q}</{qtag}><div class="a">{a}</div></div>')
    body = f"""
<article class="case">{light_cord()}<div class="wrap">
 <div class="case-top">
  <h1>{c['q']}</h1>
  {talk_row(c)}
  {ext_link(c.get("project_label", "View project"), c["project"], note=c.get("project_note", "")) if c.get("project") else ""}
  <dl class="facts">{facts}</dl>
 </div>
 <figure class="case-fig">{c.get('hero', c['mock'])}{NDA.format(c['cap'])}</figure>
 <section class="shortv" id="story" aria-labelledby="sv"><h2 id="sv">The short version</h2><ul>{short}</ul></section>
 {decisions_block(c.get('decisions'))}
 {c.get('after_short', '')}
 <section class="talk" aria-label="The story">{''.join(talk)}</section>
 {learned_block(c.get("learned"))}
 <a class="next" href="/work/{nxt['slug']}"><small>Next story</small><span>{nxt['q']}</span></a>
</div></article>{talk_view(c)}
"""
    title = f"{c['q']} | Srikanth Gowda"
    scripts = [x for x in (c.get("script", ""), "talk.js" if talk_data(c["slug"]) else "") if x]
    style = f"talk-{c['slug']}.css" if talk_data(c["slug"]) and (pathlib.Path(__file__).resolve().parent.parent / f"assets/talk-{c['slug']}.css").exists() else ""
    return head(title, c["dek"], script=scripts, style=style, path=f"/work/{c['slug']}", listed=c["slug"] in STORY_ORDER) + body + CONTACT


# ---------------------------------------------------------------- home

UN_CARDS = [
 ("experts-roster", "UNICEF", "REACH, the Experts Roster", "Find a vetted expert with the right skills, languages and region, fast. Four home page directions, built as a working prototype.",
  "/assets/roster/roster-home-v4.webp", "REACH home page: a bright UNICEF blue page with a sentence-style search for experts by field, language and location.", 1600, 1000),
 ("travel", "UN agencies", "Travel and Expense portal", "Plan, approve, book and claim, rebuilt around the questions travelers actually ask: is it approved, and where is my money?",
  "/assets/travel/te-hero.webp", "Travel request with suggested flights and a live trip summary showing costs and the budget available.", 2400, 1610),
 ("team-roster", "UNICEF", "TeamOne, the internal roster", "Find UNICEF's own digital experts by skill, and see who is free, from which week and for how much of it. Designed around two people: the one who staffs the work, and the expert.",
  "/assets/team-roster/tr-table.webp", "TeamOne roster: a table of digital experts with skills, languages, region and the date each is next available.", 2000, 1250),
]


def praise():
    """The Google Play rating on the Wardio card, with one short review at a time. The full reviews are read out from the strip below the board."""
    said = {n: t for n, _, t in REVIEWS}
    lines = []
    for n, part in (("Akshaya J.", "Absolutely loving this app"), ("Prabhat V.", "A game-changer for viva prep!!!!"), ("Afreed M.", "amazing for learning"),
                    ("Sanket N.", "very good app for medical students"), ("Ubaidur R.", "fabulous app")):
        assert part in said[n], n  # Always their own words
        lines.append(f'<span class="praise__line{"" if lines else " is-on"}"><q>{part}</q> {n}</span>')
    return f"""<div class="praise">
     <p class="praise__score" role="img" aria-label="Rated 4.9 out of 5 stars on Google Play"><b>4.9</b><span class="praise__stars">{STAR * 5}</span><span class="praise__src">on Google Play</span></p>
     <p class="praise__say" aria-hidden="true">{''.join(lines)}</p>
    </div>"""


def pinned(pic, title, text, foot, href="", link=None, soon="", cls="", extra="", tag=""):
    """One case study as a postcard pinned to the board. The title's link covers the whole card."""
    go = f'<span class="pinned__read">Read the case study</span>' if href else f'<span class="pinned__soon">{soon}</span>'
    if link:
        go += f'<a class="pinned__out" href="{link[1]}">{link[0]}{EXT}<span class="sr"> (opens in a new tab)</span></a>'
    return f"""
   <article class="pinned {cls}"><i class="pinned__pin" aria-hidden="true"></i>
    {f'<div class="pinned__pic">{pic}</div>' if pic else ''}{f'<span class="pinned__tag">{tag}</span>' if tag else ''}
    <div class="pinned__body"><h3>{f'<a href="{href}">{title}</a>' if href else title}</h3><p>{text}</p></div>
    {extra}
    <p class="pinned__go">{go}</p>
    <p class="pinned__foot">{foot}</p>
   </article>"""


def un_section():
    cards = [pinned(f'<div class="un__img un__img--{slug}"><img src="{img}" alt="{alt}" width="{w}" height="{h}" loading="lazy" decoding="async"></div>',
                    name, text, client, href=f"/work/{slug}")
             for slug, client, name, text, img, alt, w, h in UN_CARDS]
    return f"""
<section class="section un" id="unicef" aria-labelledby="un-h"><div class="wrap">
  <div class="un__head">
   <h2 class="section-title" id="un-h">UNICEF and UN work</h2>
   <p class="un__lead">Tools for the people who keep UN programmes moving.</p>
   <p class="un__intro">Built at Advance Solutions on ServiceNow, where policy, budgets and approvals shape every screen. Each one starts with how the work really happens, not with the org chart.</p>
  </div>
  <div class="board"><div class="board__felt">{''.join(cards)}
  </div></div>
</div></section>"""


FEATURED = ["wardio", "illuminaite", "mitra", "homesense"]
NEW = ["illuminaite"]  # these cards carry the small "New" tag
UN_WORK = ["experts-roster", "travel", "team-roster"]  # the standalone UNICEF and UN section
STORY_ORDER = FEATURED + UN_WORK


def room_gate(home):
    """Runs in the head, before the first paint. Sets night by Bangalore's clock (or by the cord, if it was pulled in this tab).
    On the home page it also covers the page when the window intro is about to play, so nothing flashes up early.
    The intro plays once per tab, never on a link to a section, and never with reduced motion. It starts with the city,
    so the city and its traffic are fetched right here, ahead of the scripts (window.js then asks for the same files).
    Coming out of the painting at the end of the About film (blr-paint, set by assets/about/about.js) it plays too, and starts with the painted city.
    Chrome and Edge open the home page unseen while that film ends (blr-unseen): then it gets ready for the painting, and forgets about it if the visitor
    comes another way after all. --bar is the width of the scrollbar, so the page doesn't move when that comes back.
    Backticks on purpose: the build curls straight quotes in anything between tags, which would break this script."""
    intro = ('try{const un=document.prerendering,film=un&&/\\/about$/.test(document.referrer.split(/[?#]/)[0].replace(`.html`,``)),store=sessionStorage,a=film||store.getItem(`blr-paint`);store.removeItem(`blr-paint`);'
             'if(un){p.classList.add(`blr-unseen`);document.addEventListener(`prerenderingchange`,()=>{p.classList.remove(`blr-unseen`);if(film&&!store.getItem(`blr-paint`)){p.classList.remove(`blr-paint`);store.getItem(`blr`)&&p.classList.remove(`blr-intro`)}store.removeItem(`blr-paint`)},{once:true})}if(!location.hash&&(a||!sessionStorage.getItem(`blr`))&&!matchMedia(`(prefers-reduced-motion: reduce)`).matches){p.classList.add(`blr-intro`);if(a){p.classList.add(`blr-paint`);const e=document.createElement(`i`);e.style.cssText=`position:absolute;width:60px;height:60px;overflow:scroll`;p.append(e);p.style.setProperty(`--bar`,e.offsetWidth-e.clientWidth+`px`);e.remove()}'
             'const n=p.classList.contains(`is-night`)?`night`:`day`,d=`/assets/window/`,get=(href,more)=>document.head.append(Object.assign(document.createElement(`link`),{rel:`preload`,as:`image`,fetchPriority:`high`,href},more));'
             'a&&get(d+`paint-`+n+`.webp`);get(d+`city-`+n+`.webp`,{imageSrcset:d+`city-`+n+`-1000.webp 1000w, `+d+`city-`+n+`.webp 2000w`,imageSizes:`100vw`});get(d+`cars-`+n+`.webp`)}}catch(e){}') if home else ""
    return (
        '<script>{const p=document.documentElement,t=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Kolkata`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).format(new Date());'
        'let cord;try{cord=sessionStorage.getItem(`blr-night`)}catch(e){}'
        'if(cord?cord===`1`:t<`06:30`||t>=`18:30`)p.classList.add(`is-night`);' + intro + '}</script>')


def light_cord():
    """The light cord. Pulling it switches the page between day and night (assets/room.js)."""
    return ('<button class="cord" type="button"><svg class="cord__rope" width="4" height="4" aria-hidden="true"><path/><path/></svg>'
            '<img class="cord__bob" src="/assets/window/cord.webp" alt="" width="270" height="444">'
            '<span class="cord__hint">Pull for night</span></button>')


# What the markers in the full view of the city say, and where they sit in the picture (0 to 1 from the top left).
CITY_SPOTS = [
    ("Vidhana Soudha", "The seat of Karnataka's state government, finished in 1956.", 0.482, 0.225),
    ("UB City", "Bangalore's own little Empire State Building.", 0.825, 0.225),
    ("Namma Metro", "The quickest way across town. Wait for the next train.", 0.925, 0.434),
    ("Cubbon Park", "About 300 acres of old trees in the middle of the city.", 0.925, 0.55),
    ("Pink trumpet trees", "They turn whole streets pink early in the year.", 0.138, 0.665),
]


def hero_window():
    """The window on Bangalore above the headline. Behaviour is in assets/window.js, pictures in assets/window/."""
    alt = "Illustration of the Vidhana Soudha in Bangalore, with pink trumpet trees, a busy road and the city skyline."
    return f"""
  <div class="blr">
    <div class="blr__win">
      <div class="blr__view">
        <div class="blr__scene">
          <noscript><img src="/assets/window/city-day-1000.webp" alt="{alt}"></noscript>
          <img class="blr__city" data-look="day" alt="{alt}"><img class="blr__city" data-look="cloud" alt="{alt}"><img class="blr__city" data-look="night" alt="{alt}">
          <canvas class="blr__street" width="1200" height="880" aria-hidden="true"></canvas><canvas class="blr__rain" width="600" height="440" aria-hidden="true"></canvas>
        </div>
        <div class="blr__sash"><span class="blr__glass"><i></i></span><img src="/assets/window/sash.webp" alt="" fetchpriority="high"><span class="blr__shade"><i></i></span></div>
      </div>
      <img class="blr__frame" src="/assets/window/frame.webp" alt="" fetchpriority="high">
      <button class="blr__hit" type="button" aria-label="Open the window and hear Bangalore"></button><div class="blr__lift" aria-hidden="true"></div>
      <canvas class="blr__sill" aria-hidden="true"></canvas>
    </div>
    <div class="blr__acts"><button class="blr__hear" type="button" tabindex="-1"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 9L8 4.5 12.5 9M3.5 13h9"/></svg>Lift to hear Bangalore</button><button class="blr__enter" type="button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4"/></svg>See the full city</button><button class="blr__sound" type="button" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 7L8 11.5 12.5 7M3.5 3h9"/></svg>Lower the window for silence</button></div>
    <div class="blr-city" role="dialog" aria-modal="true" aria-label="Bangalore, the full view" hidden>
      <p class="blr-city__now"><b>Bangalore right now</b><span></span></p>
      {"".join(f'<button class="blr-city__spot" type="button" data-x="{x}" data-y="{y}"><i></i><span><b>{n}</b>{t}</span></button>' for n, t, x, y in CITY_SPOTS)}
      <p class="blr-city__tip">Look around. Tap an auto and it answers.</p>
      <span class="blr-city__beep" aria-hidden="true" hidden></span>
      <div class="blr-city__bar"><button class="blr-city__exit" type="button">Back to the window</button><button class="blr-city__light" type="button">Night</button><button class="blr-city__mute" type="button">Mute</button></div>
    </div>
  </div>
  <script src="/assets/window-street.js" defer></script><script src="/assets/window.js" defer></script><script src="/assets/board.js" defer></script><script src="/assets/trip.js" defer></script><script src="/assets/cats.js" defer></script>"""


WINDOW_INTRO = """<div class="blr-sheet" aria-hidden="true"></div><div class="blr-cover" aria-hidden="true"></div>"""


def home():
    by = {c["slug"]: c for c in CASES}
    work = []
    # Each picture on the board is the project's own mock.
    for s in FEATURED:
        c = by[s]
        name, _, rest = c["dek"].partition(",")
        work.append(pinned(c["mock"], c["q"], f"<b>{name}</b>,{rest}.", c["meta"], href=f"/work/{s}",
                           link=(c.get("project_label", "View project"), c["project"]) if c.get("project") else None,
                           cls=f"pinned--{s}", extra=praise() if s == "wardio" else "", tag="New" if s in NEW else ""))
    small = [
        (by["travel"]["q"], "Travel requests for UN agencies on ServiceNow. The form was asking the wrong person first.", "/work/travel", "Read the story"),
        (by["field-it"]["q"], "An IT operations portal for field offices. A map, an action queue, and the right reading order.", "/work/field-it", "Read the story"),
    ]
    cards = []
    for t, d, href, cta in small:
        link = f'<a class="mini__link" href="{href}">{cta}<span class="sr"> about {t}</span></a>' if href else '<span class="mini__soon">Case study on request</span>'
        cards.append(f'<div class="mini"><h3>{t}</h3><p>{d}</p>{link}</div>')

    body = f"""
<section class="hero hero--window">{light_cord()}<div class="wrap">{hero_window()}
  <h1 aria-label="I make complicated work feel calm, simple, clear, fast and human."><span aria-hidden="true">I make complicated work feel <span class="swap"><span class="swap__w is-on">calm.</span><span class="swap__w">simple.</span><span class="swap__w">clear.</span><span class="swap__w">fast.</span><span class="swap__w">human.</span></span></span></h1>
  <script src="/assets/hero.js" defer></script>
  <p class="hero__intro">Senior product designer, <strong>12+ years</strong>. I build design systems, in Figma or straight in code, and use AI to turn them into working products fast.</p>
  <p class="hero__status">Open to senior product design roles</p>
  {cv("cv-spot--hero")}
</div>{WINDOW_INTRO}</section>
<section class="section" id="work" aria-labelledby="wk"><div class="wrap">
  <h2 class="section-title" id="wk">Selected work</h2>
  <div class="board"><div class="board__felt">{''.join(work)}
  </div></div>
  <p class="figcap figcap--list">HomeSense screens are recreated for this site, as the real ones are under NDA. All other screens are real.</p>
</div></section>
{un_section()}
"""
    return head("Srikanth Gowda, product designer",
                "Senior product designer with 12+ years across consumer apps, AI products and enterprise software.", home=True) + body + CONTACT


# What the day says, and when: from and to in seconds. The last one stays. A third text is what a phone says instead.
def _seen(page, words):
    return f'<a href="/work/{page}">{words}</a>'


DAY_LINES = [
    (1.9, 4.7, "A day with me", "It starts early. Bangalore, just after sunrise."),
    (5.1, 8.1, "Rio and Koko", "See you later, you two."),
    (9.4, 12.2, "Oh, hello.", ""),
    (13.2, 19.6, "First, the gym.", "Every day."),
    (21.5, 26.4, "Then yoga, on the terrace.", "Every day, too."),
    (27.6, 32.2, "Koko does it better.", ""),
    (34.0, 38.4, "Then, work.", "Rio keeps me company."),
    (38.9, 40.85, "Wardio", _seen("wardio", "What if the patient came back tomorrow?")),
    (41.0, 42.85, "Mitra", _seen("mitra", "What if one chat could build your ServiceNow app?")),
    (43.0, 44.85, "Illuminaite", _seen("illuminaite", "What if you could just ask, and IT got it done?")),
    (45.0, 46.85, "HomeSense", _seen("homesense", "How do you trust a sensor you can't see?")),
    (47.0, 50.2, "TeamOne", _seen("team-roster", "Who's free, and from when?")),
    (52.0, 55.2, "After work, table tennis.", "Yes, also every day."),
    (55.6, 64.2, "Your turn.", "Move the bat to hit it back. One miss and the day goes on.", "Drag the bat to hit it back. One miss and the day goes on."),
    (66.0, 69.6, "Back home. My free time.", "These are for some days, not every day."),
    (70.1, 74.2, "Some days, the piano.", ""),
    (76.8, 80.3, "Some days, chess.", "White wins in one move. Try it, or just watch."),
    (80.9, 82.4, "Checkmate.", ""),
    (82.8, 85.2, "Rio agrees.", ""),
    (86.7, 88.9, "And some days, I paint.", ""),
    (89.2, 90.9, "You know this window.", ""),
    (91.1, 93.2, "That's my day. Come in.", ""),
]
DAY_PARTS = ["Gym", "Yoga", "Work", "Table tennis", "Home"]


def about():
    """A day with me: a small film in 3D that the browser draws itself. Every scene has a file in assets/about, he and the cats come from art/about.
    Until it is ready, and for people who asked for less motion or whose browser can't draw it, there is a still picture."""
    pics = "".join(f'<source media="{m}" srcset="/assets/about/{n}.webp">' for m, n in [
        ("(prefers-reduced-motion: reduce) and (max-aspect-ratio: 1/1)", "wave-tall"), ("(prefers-reduced-motion: reduce)", "wave"), ("(max-aspect-ratio: 1/1)", "start-tall")])
    sub = lambda l: ("<span" + (f' data-score data-touch="{l[4]}"' if len(l) > 4 else "") + f">{l[3]}</span>") if l[3] else ""
    lines = "".join(f'<p class="day__line" data-from="{l[0]}" data-to="{l[1]}"><b>{l[2]}</b>{sub(l)}</p>' for l in DAY_LINES)
    parts = "".join(f'<button type="button" aria-label="Go to: {p}">{p}</button>' for p in DAY_PARTS)
    return head("About me, a day with Srikanth Gowda", "A day in Bangalore with Srikanth Gowda, senior product designer: gym, yoga, work, table tennis, piano, chess and painting.", path="/about", style="about/about.css", about=True) + f"""
<section class="day" id="day" aria-label="A day with me">
  <h1 class="sr">About me: a day with Srikanth</h1>
  <picture class="day__still">{pics}<img src="/assets/about/start.webp" width="1600" height="900" alt="A cartoon Srikanth in a black jacket, with an orange gym bag, on a Bangalore street at sunrise. Bougainvillea hangs over the garden wall and a pink trumpet tree is in flower." fetchpriority="high"></picture>
  <canvas class="day__view" aria-hidden="true"></canvas>
  <div class="day__wall" aria-hidden="true"></div>
  <div class="day__clock" aria-hidden="true"><svg viewBox="0 0 96 38"><path d="M8 34A40 26 0 0 1 88 34"/><g><circle class="sun" r="6"/><path class="moon" d="M2.2 -7A7.2 7.2 0 1 0 6.9 3.4A6 6 0 0 1 2.2 -7Z"/></g></svg><b>6:04 am</b></div>
  <div class="day__lines">{lines}</div><noscript><style>.about .day__line:first-child{{opacity:1;transform:none}}</style></noscript>
  <div class="day__acts"><span class="day__hint">Scroll to go faster, or back</span><button class="day__again" type="button" hidden>Play again</button><button class="day__sound" type="button" hidden>Sound on</button><button class="day__stop" type="button" hidden>Pause</button></div>
  <nav class="day__parts" aria-label="Parts of the day">{parts}</nav>
  <p class="day__by">Cats made from <a href="https://sketchfab.com/3d-models/3d-modelling-my-cat-fripouille-0ab14bf98e754f8d90fe1bf1c84ca66c" target="_blank" rel="noopener">Fripouille</a> by Guillaume Bolis, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, changed by me</p>
</section>
<div class="day-paint" aria-hidden="true"></div>
</main>
<script type="module" src="/assets/about/about.js"></script>
</body>
</html>
"""


def main():
    import re

    def typo(h):
        # Curly quotes and apostrophes in visible text only; attributes untouched.
        parts = re.split(r'(<[^>]+>)', h)
        for i, s in enumerate(parts):
            if s and not s.startswith('<'):
                s = re.sub(r'"([^"]*)"', '“\\1”', s)
                parts[i] = s.replace("'", '’')
        return ''.join(parts)

    def ext_tabs(h):
        # Every link that leaves the site opens in a new tab, safely.
        def fix(m):
            tag = m.group(0)
            if 'target=' not in tag:
                tag = tag[:-1] + ' target="_blank">'
            if 'rel=' not in tag:
                tag = tag[:-1] + ' rel="noopener noreferrer">'
            else:
                tag = re.sub(r'rel="([^"]*)"', lambda r: 'rel="' + ' '.join(dict.fromkeys(r.group(1).split() + ['noopener', 'noreferrer'])) + '"', tag)
            return tag
        return re.sub(r'<a\b[^>]*href="https?://[^"]*"[^>]*>', fix, h)

    (OUT / "work").mkdir(parents=True, exist_ok=True)
    (OUT / "index.html").write_text(ext_tabs(typo(home())), encoding="utf-8")
    (OUT / "about.html").write_text(typo(about()).replace("/assets/about/", ABOUT), encoding="utf-8")
    for c in CASES:
        (OUT / "work" / f"{c['slug']}.html").write_text(ext_tabs(typo(case_page(c))), encoding="utf-8")
    (OUT / "vercel.json").write_text(VERCEL, encoding="utf-8")
    (OUT / "unavailable.html").write_text(UNAVAILABLE, encoding="utf-8")
    (OUT / "admin.html").write_text(typo(ADMIN).replace("NIGHT", room_gate(False)), encoding="utf-8")
    pages = ["/", "/about"] + [f"/work/{x}" for x in STORY_ORDER]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + "".join(f"  <url><loc>{SITE}{x}</loc></url>\n" for x in pages) + "</urlset>\n", encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    print("built", [p.name for p in OUT.rglob("*.html")])


main()
