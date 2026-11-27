"""Icons for the standard decks: Tabler Icons (MIT, decks/canva/icons/LICENSE), drawn inline so Canva imports them
as editable graphics. icon_for(text) picks one by the words in a slide's title, a list item or a paragraph."""
import re
from pathlib import Path

DIR = Path(__file__).resolve().parent / "icons"

# the first rule whose words appear wins; order matters (specific before general)
RULES = [
    (r"child support", "baby-carriage"),
    (r"workers.? comp", "briefcase"),
    (r"pre-? ?settlement funding|third.party funding|funding compan|lawsuit loan|advance", "coins"),
    (r"prior attorney", "scale"),
    (r"accident|crash|mva|mvc|vehicle", "car-crash"),
    (r"\bmedicare\b|\bcms\b|bcrc|conditional payment", "heart-plus"),
    (r"medicaid|chip\b|low-income", "heartbeat"),
    (r"tricare|military|veteran|\bva\b|champva", "military-rank"),
    (r"erisa|self-funded|plan sponsor|employer", "building"),
    (r"\btpa\b|\baso\b|administrator", "settings"),
    (r"hospital|er physician|emergency", "building-hospital"),
    (r"ambulance|transport", "ambulance"),
    (r"chiro|physical therapy|treatment|medical provider|provider|doctor|physician|clinic", "stethoscope"),
    (r"health insurance|insurer|insurance|coverage|policy|carrier|pip\b|\bum\b|uim", "shield-check"),
    (r"subrogation|subro\b", "arrows-split"),
    (r"lien", "file-dollar"),
    (r"reduction|reduce|discount|lower", "discount"),
    (r"settle|settlement|disburse|net sheet|closing statement|payout|payoff", "cash"),
    (r"attorney|law firm|legal|court|statute|law\b|doctrine|nrs|u\.s\.c", "scale"),
    (r"negotiat", "heart-handshake"),
    (r"hipaa|privacy|protected health|phi\b|authoriz|consent", "lock"),
    (r"letter|lor\b|correspondence|notice", "file-text"),
    (r"email|e-mail|mail\b", "mail"),
    (r"fax", "printer"),
    (r"phone|call\b|calls\b|hotline", "phone-call"),
    (r"sign|signature|signed", "signature"),
    (r"upload|save|saving|store", "upload"),
    (r"download", "download"),
    (r"track|tracker|log\b|ledger|record", "database"),
    (r"verify|verification|confirm|review|check|audit|identify|search", "zoom-check"),
    (r"bill|invoice|charges|balance|amount|\$|paid|payment|pay\b|cost|fee", "receipt"),
    (r"calculat|formula|percent|%", "calculator"),
    (r"document|file\b|files|form\b|forms|packet|portal|template", "files"),
    (r"deadline|days\b|date|timely|time\b|follow up|follow-up", "calendar-event"),
    (r"client|patient|claimant|member|beneficiar|injured", "user"),
    (r"team|role|specialist|assistant|negotiator|staff", "users"),
    (r"warning|risk|mistake|pitfall|never|do not|don't|avoid|denied|denial|penalt", "alert-triangle"),
    (r"tip|remember|note\b|key take|takeaway|important", "bulb"),
    (r"goal|objective|purpose|aim", "target"),
    (r"step|process|workflow|flow|how to|procedure", "route-2"),
    (r"child support", "baby-carriage"),
    (r"workers.? comp", "briefcase"),
    (r"funding|advance|loan", "coins"),
    (r"accident|crash|mva|mvc|vehicle", "car-crash"),
    (r"compare|vs\.?\b|versus|difference", "chart-pie"),
]
FALLBACK = "circle-check"


def icon_for(*texts, default=FALLBACK):
    t = " ".join(str(x) for x in texts if x).lower()
    for pat, name in RULES:
        if re.search(pat, t):
            return name
    return default


def svg(name, size, color="#FFFFFF", width=2):
    p = DIR / f"{name}.svg"
    if not p.exists():
        p = DIR / f"{FALLBACK}.svg"
    body = p.read_text(encoding="utf-8")
    inner = body[body.index(">", body.index("<svg")) + 1: body.rindex("</svg>")]
    inner = inner.replace('<path stroke="none" d="M0 0h24v24H0z" fill="none"/>', "")
    return (f'<svg class="ic" xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="{color}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round">{inner}</svg>')
