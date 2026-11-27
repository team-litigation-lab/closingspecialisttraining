"""Rationale diagrams for the standard decks: for a slide about one of the course's core ideas, a three- or four-step
picture of why it works the way it does (who pays whom, and why). topic_of() also picks the slide's topic picture."""
import re

# (pattern on the slide's kicker + title, topic) - the first match wins
TOPICS = [
    (r"medicare|cms|bcrc|conditional payment|medicaid|chip\b", "medicare"),
    (r"tricare|veteran|\bva\b|champva|military|indian health|ihs\b", "military"),
    (r"erisa|tpa|aso\b|self-funded|employer|plan sponsor|fehbp", "erisa"),
    (r"hipaa|letter of representation|\blor\b|authoriz", "hipaa"),
    (r"reduction|reduce", "reduction"),
    (r"negotiat", "negotiation"),
    (r"verif|balance|ledger|tracker|process flow|chartswap|cms\b", "verification"),
    (r"settlement|disburse|net sheet|closing", "settlement"),
    (r"subrogation|subro|health insurance|insurer|insurances", "subrogation"),
    (r"provider|hospital|medical bill|treatment|ambulance", "provider"),
    (r"accident|pip\b|um\b|uim|auto|collateral source|case work|intake", "accident"),
    (r"lien", "lien"),
]

# the rationale of each core idea: (icon, label) nodes, and the joiner between them
DIAGRAMS = {
    "subrogation": ("→", [("shield-check", "The health plan pays the accident bills"), ("car-crash", "The client settles with the at-fault party"), ("cash", "The plan is repaid from the settlement")]),
    "reduction": ("→", [("receipt", "The bill or lien as asserted"), ("heart-handshake", "A reduction is negotiated, with reasons and the math"), ("user", "The client keeps more of the settlement")]),
    "lien": ("→", [("file-dollar", "A third party is owed for the injury"), ("scale", "Its lien attaches to the settlement"), ("cash", "It is paid before the client receives the rest")]),
    "settlement": ("−", [("cash", "Gross settlement"), ("scale", "Attorney fees and costs"), ("file-dollar", "Liens and medical bills"), ("user", "= The client's net")]),
    "verification": ("→", [("mail-forward", "Request the balance in writing"), ("zoom-check", "The lienholder confirms it"), ("database", "Record it in the CMS and tracker")]),
    "medicare": ("→", [("phone-call", "Report the claim to the BCRC"), ("file-text", "Review the Conditional Payment Letter"), ("receipt", "Pay the final demand; get it closed")]),
    "erisa": ("→", [("building", "The employer pays the claims"), ("files", "The plan documents set the rights"), ("scale", "Federal ERISA rules govern the lien")]),
    "negotiation": ("→", [("files", "Gather the bills, records and hardship"), ("heart-handshake", "Ask, with a reason and the math"), ("signature", "Get the agreed amount in writing")]),
}


def topic_of(*texts):
    t = " ".join(str(x) for x in texts if x).lower()
    for pat, name in TOPICS:
        if re.search(pat, t):
            return name
    return None
