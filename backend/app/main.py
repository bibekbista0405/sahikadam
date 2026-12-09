import os
from typing import Literal
import re
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, HttpUrl

APP_VERSION = "0.5.0"

app = FastAPI(
    title="SahiKadam API",
    description="Bilingual government application preparation assistant for Nepal.",
    version=APP_VERSION,
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "SAHIKADAM_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class LocalizedText(BaseModel):
    en: str
    ne: str


class Service(BaseModel):
    id: str
    category: str
    title: LocalizedText
    description: LocalizedText
    status: Literal["pilot", "planned"]
    source: HttpUrl
    verification_status: Literal["verified", "needs_verification"]


class ValidationRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    language: Literal["en", "ne"] = "en"


class ValidationIssue(BaseModel):
    field: str
    code: str
    message_en: str
    message_ne: str
    severity: Literal["error", "warning"]




class FormFieldInput(BaseModel):
    id: int = Field(ge=0, le=500)
    label: str = Field(default="", max_length=180)
    kind: str = Field(default="text", max_length=40)
    required: bool = False
    disabled: bool = False
    options: list[str] = Field(default_factory=list, max_length=100)


class FormUnderstandRequest(BaseModel):
    language: Literal["en", "ne"] = "en"
    page_title: str = Field(default="", max_length=180)
    category: str = Field(default="general", max_length=40)
    fields: list[FormFieldInput] = Field(max_length=100)


class UnderstoodField(BaseModel):
    id: int
    label: str
    kind: str
    required: bool
    disabled: bool
    group_id: str
    group_title_en: str
    group_title_ne: str
    explanation_en: str
    explanation_ne: str
    suggested_checks_en: list[str]
    suggested_checks_ne: list[str]
    confidence: Literal["high", "medium", "low"]


class FormUnderstanding(BaseModel):
    category: str
    field_count: int
    groups: list[dict]
    fields: list[UnderstoodField]
    limitations: list[str]


def _understand_field(field: FormFieldInput):
    label = field.label.strip()
    text = label.lower()
    # Conservative bilingual keyword matching. Unknown labels remain generic.
    rules = [
        ("identity", r"citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय|परिचयपत्र"),
        ("contact", r"phone|mobile|email|address|contact|सम्पर्क|फोन|मोबाइल|इमेल|ठेगाना"),
        ("date", r"date|dob|birth|मिति|जन्म"),
        ("document", r"upload|document|photo|attachment|कागजात|फोटो|अपलोड"),
        ("name", r"name|नाम|थर"),
        ("location", r"district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा"),
        ("service", r"service|purpose| आवेदन|सेवा|प्रयोजन"),
    ]
    group = next((key for key, pattern in rules if re.search(pattern, text, re.I)), "other")
    metadata = {
        "identity": ("Identity details", "परिचय विवरण", "Check the spelling against your official identity document.", "आधिकारिक परिचयपत्रसँग हिज्जे मिलाउनुहोस्।"),
        "contact": ("Contact details", "सम्पर्क विवरण", "Use a contact detail you can currently access.", "हाल प्रयोग गर्न सक्ने सम्पर्क विवरण राख्नुहोस्।"),
        "date": ("Dates", "मिति", "Follow the date format shown by the government website.", "सरकारी वेबसाइटले देखाएको मिति ढाँचा पालना गर्नुहोस्।"),
        "document": ("Supporting documents", "सहायक कागजात", "Check the accepted file type and size before selecting a document.", "कागजात छान्नुअघि स्वीकार्य फाइल प्रकार र आकार जाँच्नुहोस्।"),
        "name": ("Name details", "नामसम्बन्धी विवरण", "Match the name exactly with your supporting document.", "सहायक कागजातमा भएको नामसँग ठ्याक्कै मिलाउनुहोस्।"),
        "location": ("Location", "ठेगाना", "Choose the correct province, district and local level where requested.", "मागिएको ठाउँमा सही प्रदेश, जिल्ला र स्थानीय तह छान्नुहोस्।"),
        "service": ("Application purpose", "आवेदनको प्रयोजन", "Read the available choices and select the one that matches your request.", "उपलब्ध विकल्प पढेर आफ्नो अनुरोधसँग मिल्ने विकल्प छान्नुहोस्।"),
        "other": ("Other information", "अन्य विवरण", "Read the nearby instruction before entering information.", "विवरण भर्नुअघि नजिकैको निर्देशन पढ्नुहोस्।"),
    }
    en_title, ne_title, en_help, ne_help = metadata[group]
    kind = field.kind.lower()
    if kind in ("dropdown", "select", "combobox"):
        en_help += " Review the available choices before selecting one."
        ne_help += " विकल्प छान्नुअघि उपलब्ध सूची हेर्नुहोस्।"
    elif kind in ("date", "date-local"):
        en_help = metadata["date"][2]
        ne_help = metadata["date"][3]
        group, en_title, ne_title = "date", *metadata["date"][:2]
    confidence = "high" if group != "other" and label else ("medium" if label else "low")
    return group, en_title, ne_title, en_help, ne_help, confidence


@app.post("/api/v1/forms/understand", response_model=FormUnderstanding)
def understand_form(payload: FormUnderstandRequest):
    grouped = {}
    understood = []
    for field in payload.fields:
        group, en_title, ne_title, en_help, ne_help, confidence = _understand_field(field)
        grouped.setdefault(group, {"id": group, "title_en": en_title, "title_ne": ne_title, "field_ids": []})
        grouped[group]["field_ids"].append(field.id)
        understood.append(UnderstoodField(
            id=field.id, label=field.label, kind=field.kind, required=field.required,
            disabled=field.disabled, group_id=group, group_title_en=en_title,
            group_title_ne=ne_title, explanation_en=en_help, explanation_ne=ne_help,
            suggested_checks_en=["Check the website's instruction", "Review before continuing"],
            suggested_checks_ne=["वेबसाइटको निर्देशन जाँच्नुहोस्", "अगाडि बढ्नुअघि पुनरावलोकन गर्नुहोस्"],
            confidence=confidence,
        ))
    return FormUnderstanding(
        category=payload.category, field_count=len(understood), groups=list(grouped.values()),
        fields=understood,
        limitations=["Explanations are heuristic, not official instructions.",
                     "Conditional visibility and multi-page flow are not inferred in this release.",
                     "No entered field values are accepted or stored by this endpoint."]
    )


class GuidanceField(BaseModel):
    id: int = Field(ge=0, le=500)
    label: str = Field(default="", max_length=180)
    kind: str = Field(default="text", max_length=40)
    required: bool = False
    options: list[str] = Field(default_factory=list, max_length=30)


class GuidanceRequest(BaseModel):
    language: Literal["en", "ne"] = "en"
    category: str = Field(default="general", max_length=40)
    fields: list[GuidanceField] = Field(max_length=100)


class FieldGuidance(BaseModel):
    id: int
    title_en: str
    title_ne: str
    what_it_means_en: str
    what_it_means_ne: str
    before_you_continue_en: str
    before_you_continue_ne: str
    required: bool
    confidence: Literal["high", "medium", "low"]


class GuidanceResponse(BaseModel):
    category: str
    total_fields: int
    guidance: list[FieldGuidance]
    next_step_en: str
    next_step_ne: str
    limitations: list[str]


def _field_guidance(field: GuidanceField) -> FieldGuidance:
    label = field.label.strip()
    text = label.lower()
    rules = [
        (r"email|इमेल", "Email address", "इमेल ठेगाना", "This field asks for an email address.", "यो फाँटले इमेल ठेगाना माग्छ।", "Use an inbox you can access and check the spelling.", "तपाईंले खोल्न सक्ने इमेल प्रयोग गरी हिज्जे जाँच्नुहोस्।"),
        (r"phone|mobile|सम्पर्क|फोन|मोबाइल", "Phone number", "फोन नम्बर", "This field asks for a contact number.", "यो फाँटले सम्पर्क नम्बर माग्छ।", "Use a number you currently control and follow the displayed country-code format.", "हाल तपाईंको पहुँचमा रहेको नम्बर प्रयोग गरी देखाइएको देश कोड पालना गर्नुहोस्।"),
        (r"date|birth|मिति|जन्म", "Date", "मिति", "This field asks for a date.", "यो फाँटले मिति माग्छ।", "Check whether the site expects Bikram Sambat or Gregorian dates and follow its format.", "वेबसाइटले विक्रम संवत् वा इस्वी संवत् कुन मिति मागेको छ जाँचेर ढाँचा पालना गर्नुहोस्।"),
        (r"name|नाम|थर", "Name", "नाम", "This field asks for a name.", "यो फाँटले नाम माग्छ।", "Match the spelling on the identity document requested by the service.", "सेवाले मागेको परिचयपत्रमा भएको हिज्जेसँग मिलाउनुहोस्।"),
        (r"district|province|municipality|ward|जिल्ला|प्रदेश|पालिका|वडा", "Location", "स्थान", "This field asks you to identify a location.", "यो फाँटले स्थान पहिचान गर्न माग्छ।", "Choose the location that matches the address or document requested on this page.", "यस पृष्ठले मागेको ठेगाना वा कागजातसँग मिल्ने स्थान छान्नुहोस्।"),
        (r"citizenship|national id|identity|नागरिकता|राष्ट्रिय परिचय", "Identity details", "परिचय विवरण", "This field relates to an identity document.", "यो फाँट परिचयपत्रसँग सम्बन्धित छ।", "Keep the relevant document nearby and match its number and spelling exactly.", "सम्बन्धित कागजात नजिकै राखेर नम्बर र हिज्जे ठ्याक्कै मिलाउनुहोस्।"),
        (r"upload|photo|document|कागजात|फोटो|अपलोड", "Supporting document", "सहायक कागजात", "This field asks for a supporting file.", "यो फाँटले सहायक फाइल माग्छ।", "Check the official page for accepted file types, size limits and photo requirements.", "स्वीकार्य फाइल प्रकार, आकार सीमा र फोटोसम्बन्धी सर्त आधिकारिक पृष्ठमा जाँच्नुहोस्।"),
    ]
    match = next((r for r in rules if re.search(r[0], text, re.I)), None)
    if match:
        _, title_en, title_ne, meaning_en, meaning_ne, before_en, before_ne = match
        confidence = "high"
    elif field.kind.lower() in {"select", "dropdown", "combobox"}:
        title_en, title_ne = "Choose an option", "विकल्प छान्नुहोस्"
        meaning_en, meaning_ne = "This field asks you to choose from a list.", "यो फाँटले सूचीबाट विकल्प छान्न लगाउँछ।"
        before_en, before_ne = "Read all choices and select only the one that accurately matches your situation.", "सबै विकल्प पढेर आफ्नो अवस्थासँग ठ्याक्कै मिल्ने विकल्प मात्र छान्नुहोस्।"
        confidence = "medium" if label else "low"
    else:
        title_en, title_ne = "Other information", "अन्य विवरण"
        meaning_en, meaning_ne = "This field requests information defined by the official form.", "यो फाँटले आधिकारिक फारामले तोकेको विवरण माग्छ।"
        before_en, before_ne = "Read the nearby official instruction and enter only the information requested.", "नजिकैको आधिकारिक निर्देशन पढेर मागिएको विवरण मात्र भर्नुहोस्।"
        confidence = "medium" if label else "low"
    if field.required:
        before_en += " It is marked as required."
        before_ne += " यो अनिवार्य फाँटका रूपमा चिन्हित छ।"
    return FieldGuidance(id=field.id, title_en=title_en, title_ne=title_ne,
        what_it_means_en=meaning_en, what_it_means_ne=meaning_ne,
        before_you_continue_en=before_en, before_you_continue_ne=before_ne,
        required=field.required, confidence=confidence)


@app.post("/api/v1/guidance/next", response_model=GuidanceResponse)
def next_guidance(payload: GuidanceRequest):
    guidance = [_field_guidance(field) for field in payload.fields]
    return GuidanceResponse(
        category=payload.category, total_fields=len(guidance), guidance=guidance,
        next_step_en="Complete the current section, review the official instructions, then continue to the next section.",
        next_step_ne="हालको भाग पूरा गरी आधिकारिक निर्देशन पुनरावलोकन गरेपछि अर्को भागमा जानुहोस्।",
        limitations=["Guidance is general assistance, not an official instruction or approval.",
                     "Only field labels, types, required flags and visible option labels are accepted; entered answers are not accepted.",
                     "The engine does not infer every conditional rule or multi-page dependency."])


class Portal(BaseModel):
    id: str
    name: str
    domain: str
    service_category: str
    verification_status: Literal["verified", "needs_verification"]
    official_source: HttpUrl


# Seed portal records remain unverified until an administrator reviews their ownership.
PORTALS = [
    Portal(id="passport", name="Department of Passports", domain="nepalpassport.gov.np",
           service_category="passport", verification_status="needs_verification",
           official_source="https://nepalpassport.gov.np/"),
    Portal(id="national-id", name="Department of National ID and Civil Registration",
           domain="donidcr.gov.np", service_category="identity",
           verification_status="needs_verification", official_source="https://donidcr.gov.np/"),
    Portal(id="driving", name="Department of Transport Management",
           domain="applydlnew.dotm.gov.np", service_category="licence",
           verification_status="needs_verification", official_source="https://applydlnew.dotm.gov.np/"),
]


# This catalogue is seed data for Phase 1. It will move to PostgreSQL in the next data layer step.
SERVICES = [
    Service(
        id="passport",
        category="Identity & travel",
        title=LocalizedText(en="Nepal e-Passport", ne="विद्युतीय राहदानी"),
        description=LocalizedText(
            en="Understand the application process and prepare your documents before using the official service.",
            ne="आधिकारिक सेवा प्रयोग गर्नुअघि आवेदन प्रक्रिया बुझ्नुहोस् र कागजात तयार गर्नुहोस्।",
        ),
        status="pilot",
        source="https://nepalpassport.gov.np/",
        verification_status="needs_verification",
    ),
    Service(
        id="national-id",
        category="Identity",
        title=LocalizedText(en="National Identity Card", ne="राष्ट्रिय परिचयपत्र"),
        description=LocalizedText(
            en="Guidance for understanding National Identity Card services.",
            ne="राष्ट्रिय परिचयपत्र सेवासम्बन्धी मार्गदर्शन।",
        ),
        status="planned",
        source="https://donidcr.gov.np/",
        verification_status="needs_verification",
    ),
    Service(
        id="driving",
        category="Transport",
        title=LocalizedText(en="Driving Licence", ne="सवारी चालक अनुमतिपत्र"),
        description=LocalizedText(
            en="A preparation guide for driving licence services.",
            ne="सवारी चालक अनुमतिपत्र सेवाका लागि तयारी मार्गदर्शन।",
        ),
        status="planned",
        source="https://applydlnew.dotm.gov.np/",
        verification_status="needs_verification",
    ),
]


@app.get("/health")
def health():
    return {"status": "ok", "service": "SahiKadam API", "version": APP_VERSION}


@app.get("/api/v1/services", response_model=list[Service])
def list_services():
    return SERVICES


@app.get("/api/v1/services/{service_id}", response_model=Service)
def get_service(service_id: str):
    for service in SERVICES:
        if service.id == service_id:
            return service
    raise HTTPException(status_code=404, detail="Service not found")


@app.post("/api/v1/validate/name", response_model=list[ValidationIssue])
def validate_name(payload: ValidationRequest):
    name = payload.full_name.strip()
    issues: list[ValidationIssue] = []
    if len(name) < 2:
        issues.append(ValidationIssue(
            field="full_name",
            code="NAME_TOO_SHORT",
            message_en="Enter at least two characters.",
            message_ne="कम्तीमा दुई अक्षर लेख्नुहोस्।",
            severity="error",
        ))
    if any(ch.isdigit() for ch in name):
        issues.append(ValidationIssue(
            field="full_name",
            code="NAME_CONTAINS_NUMBER",
            message_en="A name usually should not contain digits. Please check the entry.",
            message_ne="नाममा अङ्क देखियो। कृपया विवरण जाँच गर्नुहोस्।",
            severity="warning",
        ))
    return issues


@app.get("/api/v1/portals", response_model=list[Portal])
def list_portals():
    return PORTALS


@app.get("/api/v1/portals/resolve", response_model=Portal)
def resolve_portal(host: str):
    normalized = host.strip().lower().rstrip(".")
    for portal in PORTALS:
        if normalized == portal.domain or normalized.endswith("." + portal.domain):
            return portal
    raise HTTPException(status_code=404, detail="Portal is not in the SahiKadam registry")
