import datetime
import re
from fastapi import APIRouter, Depends
from app.schemas.assistant import AssistantChatRequest, AssistantChatResponse
from app.auth.jwt import get_current_user
from app.models.user import User

router = APIRouter(prefix="/assistant", tags=["AI Farmer Assistant"])

KNOWLEDGE_BASE = {
    "blight": {
        "en": "Blight in crops (such as Tomato and Potato) is caused by fungal pathogens (Phytophthora infestans or Alternaria solani). To treat:\n1. Destroy infected plant debris.\n2. Apply Copper Oxychloride (2.5g/L) or Mancozeb.\n3. Avoid overhead irrigation to keep foliage dry.",
        "ta": "தக்காளி மற்றும் உருளைக்கிழங்கில் இலை கருகல் நோய் பூஞ்சாணத்தால் ஏற்படுகிறது. சிகிச்சை:\n1. பாதிக்கப்பட்ட இலைகளை உடனடியாக அகற்றி எரிக்கவும்.\n2. தாமிர ஆக்ஸிகுளோரைடு (2.5 கிராம்/லிட்டர்) அல்லது மேங்கோசெப் மருந்தை தெளிக்கவும்.\n3. இலைகள் மீது நீர் தேங்காமல் சொட்டு நீர் பாசனம் அமைக்கவும்."
    },
    "rust": {
        "en": "Rust appears as reddish-brown or golden powdery pustules on leaves (common in Corn/Maize and Cereals).\n1. Apply Propiconazole 25% EC (1ml per liter of water).\n2. Plant rust-tolerant hybrid seeds.\n3. Avoid excessive nitrogen fertilizers.",
        "ta": "மக்காச்சோளத்தில் துரு நோய் இலைகளில் பழுப்பு நிற துகள்களாக தோன்றும்.\n1. புரோபிகோனசோல் 25% EC (1 மி.லி/லிட்டர்) தெளிக்கவும்.\n2. துரு நோயை எதிர்க்கும் ரகங்களை பயிரிடவும்.\n3. அதிகப்படியான யூரியா உரமிடுவதை தவிர்க்கவும்."
    },
    "scab": {
        "en": "Apple Scab produces olive-green velvety spots turning dark and corky.\n1. Spray Captan 50% WP or Mancozeb at green-tip stage.\n2. Rake and destroy fallen leaves in autumn.\n3. Ensure proper orchard canopy pruning.",
        "ta": "ஆப்பிள் சொறி நோய் (Apple Scab) இலைகளில் கரும்பச்சை புள்ளிகளை உருவாக்கும்.\n1. காப்டன் 50% WP அல்லது மேங்கோசெப் மருந்தை மொட்டு விடும் பருவத்தில் தெளிக்கவும்.\n2. உதிர்ந்த இலைகளை அப்புறப்படுத்தி எரிக்கவும்.\n3. மரங்களின் கிளைகளை கவாத்து செய்து காற்றோட்டத்தை அதிகரிக்கவும்."
    },
    "whitefly": {
        "en": "Whiteflies transmit viral diseases like Tomato Yellow Leaf Curl Virus.\n1. Install yellow sticky traps (15 per acre).\n2. Spray 5% Neem Seed Kernel Extract (NSKE) or Neem oil (3ml/L).\n3. In severe infestation, spray Acetamiprid 20% SP (0.5g/L).",
        "ta": "வெள்ளை ஈக்கள் தக்காளி இலை சுருட்டு வைரஸ் நோயை பரப்புகின்றன.\n1. ஏக்கருக்கு 15 மஞ்சள் ஒட்டும் பொறிகளை அமைக்கவும்.\n2. 5% வேப்பங்கொட்டை சாறு அல்லது வேப்பெண்ணெய் (3 மி.லி/லிட்டர்) தெளிக்கவும்.\n3. அதிக தாக்குதலுக்கு அசிடமிப்ரிட் (0.5 கிராம்/லிட்டர்) தெளிக்கவும்."
    },
    "fertilizer": {
        "en": "Balanced fertilization is key to crop disease resistance:\n1. Ensure adequate Potassium (K) to thicken plant cell walls against fungal penetration.\n2. Avoid excess Nitrogen (N) which causes succulent foliage prone to blast and blight.\n3. Apply organic compost and bio-fertilizers (Azospirillum & Phosphobacteria).",
        "ta": "பயிர் நோய் எதிர்ப்பு சக்திக்கு சமச்சீர் உரமிடுதல் அவசியம்:\n1. பொட்டாஷ் (K) உரம் பயிரின் செல் சுவர்களை வலுப்படுத்தி பூஞ்சை தொற்றுக்களை தடுக்கும்.\n2. அதிகப்படியான தழைச்சத்து (N) இலைகளை மென்மையாக்கி நோய்களை ஈர்க்கும், எனவே அளவோடு இடவும்.\n3. அசோஸ்பைரில்லம் மற்றும் பாஸ்போபாக்டீரியா போன்ற உயிர் உரங்களை பயன்படுத்தவும்."
    },
    "organic": {
        "en": "Organic disease management strategies:\n1. Panchagavya spray (3% concentration) as an immunity booster.\n2. Trichoderma viride and Pseudomonas fluorescens for soil-borne pathogens.\n3. Neem leaf extract or Ginger-Garlic-Chili extract for pest deterrent.",
        "ta": "இயற்கை வழி நோய் மேலாண்மை:\n1. பயிர் நோய் எதிர்ப்பிற்கு 3% பஞ்சகாவ்யா தெளிக்கவும்.\n2. வேரழுகல் மற்றும் மண் வழி நோய்களுக்கு டிரைக்கோடெர்மா விரிடி மற்றும் சூடோமோனாஸ் பயன்படுத்தவும்.\n3. பூச்சி விரட்டியாக இஞ்சி, பூண்டு, பச்சை மிளகாய் கரைசல் அல்லது வேப்பிலை கரைசல் தெளிக்கவும்."
    }
}

@router.post("/chat", response_model=AssistantChatResponse)
def chat_with_assistant(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Intelligent AI Agronomist Assistant providing tailored pathology and crop protection guidance
    in both English and Tamil.
    """
    msg = payload.message.lower()
    lang = payload.language if payload.language in ["en", "ta"] else "en"

    # Detect topics
    matched_key = None
    if any(k in msg for k in ["blight", "கருகல்", "early blight", "late blight", "tomato", "potato"]):
        matched_key = "blight"
    elif any(k in msg for k in ["rust", "துரு", "corn", "maize", "pustule"]):
        matched_key = "rust"
    elif any(k in msg for k in ["scab", "சொறி", "apple"]):
        matched_key = "scab"
    elif any(k in msg for k in ["whitefly", "வெள்ளை ஈ", "leaf curl", "சுருட்டு", "virus"]):
        matched_key = "whitefly"
    elif any(k in msg for k in ["fertilizer", "உரம்", "npk", "nitrogen", "potash", "urea"]):
        matched_key = "fertilizer"
    elif any(k in msg for k in ["organic", "இயற்கை", "panchagavya", "neem", "வேம்பு", "bio"]):
        matched_key = "organic"

    if matched_key and matched_key in KNOWLEDGE_BASE:
        reply = KNOWLEDGE_BASE[matched_key][lang]
    else:
        if lang == "ta":
            reply = f"வணக்கம் {current_user.name}! உங்கள் பயிர் தொடர்பான கேள்விக்கு:\n1. பயிரின் இலை புகைப்படத்தை 'AI பரிசோதனை' (Disease Detection) பக்கத்தில் பதிவேற்றி துல்லியமான நோயறிதலைப் பெறுங்கள்.\n2. நீர் தேங்காமல் பார்த்துக்கொள்ளவும், நோய் தாக்கிய பகுதிகளை உடனே அகற்றவும்.\n3. பூஞ்சை நோய்களுக்கு தாமிர மருந்தும், பூச்சிகளுக்கு வேப்பெண்ணெயும் பயன்படுத்தலாம்."
        else:
            reply = f"Hello {current_user.name}! Regarding your query about crop care:\n1. Upload a clear leaf photo in the 'Disease Detection' section for instant AI diagnosis with 95%+ precision.\n2. Ensure proper field drainage and prompt removal of diseased plant parts.\n3. For fungal infections consider copper-based fungicides, and for insect pests utilize Neem oil spray."

    suggested_actions = [
        "Upload Leaf Scan for AI Diagnosis",
        "View Treatment Recommendations",
        "Explore Crop Encyclopedia",
        "Check Weather / Spray Timings"
    ]
    if lang == "ta":
        suggested_actions = [
            "இலை புகைப்படத்தை பதிவேற்றி AI பரிசோதிக்கவும்",
            "சிகிச்சை முறைகளை பார்க்கவும்",
            "பயிர் விவரங்களை அறியவும்",
            "மருந்து தெளிக்கும் நேரத்தை திட்டமிடவும்"
        ]

    return {
        "reply": reply,
        "language": lang,
        "suggested_actions": suggested_actions,
        "related_crops": ["Tomato", "Potato", "Corn (Maize)", "Rice (Paddy)", "Pepper"],
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
