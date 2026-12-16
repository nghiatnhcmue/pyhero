import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "mascots")
os.makedirs(OUT_DIR, exist_ok=True)

# 1. Migrate the 9 studio-rendered transparent PNGs into public/mascots/
PNG_MIGRATIONS = [
    (os.path.join(ROOT, "public", "mascot", "bibi-happy.png"), os.path.join(OUT_DIR, "bibi.png")),
    (os.path.join(ROOT, "public", "zodiac", "tuat.png"), os.path.join(OUT_DIR, "bop.png")),
    (os.path.join(ROOT, "public", "zodiac", "dan.png"), os.path.join(OUT_DIR, "tiga.png")),
    (os.path.join(ROOT, "public", "zodiac", "ty.png"), os.path.join(OUT_DIR, "milo.png")),
    (os.path.join(ROOT, "public", "zodiac", "thin.png"), os.path.join(OUT_DIR, "longvu.png")),
    (os.path.join(ROOT, "public", "zodiac", "suu.png"), os.path.join(OUT_DIR, "thietnguu.png")),
    (os.path.join(ROOT, "public", "zodiac", "dau.png"), os.path.join(OUT_DIR, "kimke.png")),
    (os.path.join(ROOT, "public", "zodiac", "ngo.png"), os.path.join(OUT_DIR, "phivan.png")),
    (os.path.join(ROOT, "public", "zodiac", "mui.png"), os.path.join(OUT_DIR, "tuyetson.png")),
]

for src, dst in PNG_MIGRATIONS:
    if os.path.exists(src):
        shutil.copy2(src, dst)
    elif not os.path.exists(dst):
        raise FileNotFoundError(f"Missing studio PNG source: {src}")

STROKE = "#3A2820"


def svg_wrap(mid: str, defs: str, back: str, body: str, head: str, front: str = "") -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">
  <defs>
    <radialGradient id="shadow-{mid}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1E293B" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#1E293B" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="armor-{mid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F8FAFC"/>
      <stop offset="55%" stop-color="#CBD5E1"/>
      <stop offset="100%" stop-color="#94A3B8"/>
    </linearGradient>
    <linearGradient id="cape-{mid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3B82F6"/>
      <stop offset="100%" stop-color="#1D4ED8"/>
    </linearGradient>
    <linearGradient id="shield-{mid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
    {defs}
  </defs>
  <ellipse cx="120" cy="216" rx="58" ry="12" fill="url(#shadow-{mid})"/>
  {back}
  {body}
  {head}
  {front}
</svg>
'''


def knight_body(mid: str, cape_c1: str = "#3B82F6", cape_c2: str = "#1D4ED8", belly_fill: str = "#E2E8F0", gem: str = "#FACC15", shield: bool = True) -> str:
    shield_svg = f'''
    <g transform="translate(152 146) rotate(-8)">
      <path d="M0 6 L28 0 L32 22 C32 36 16 46 14 48 C12 46 -4 36 -4 22 Z" fill="url(#shield-{mid})" stroke="#FBBF24" stroke-width="4" stroke-linejoin="round"/>
      <path d="M14 9 L14 39 M4 22 L24 22" stroke="#FEF08A" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
    </g>''' if shield else ""
    return f'''
  <g>
    <!-- Flowing knight cape -->
    <path d="M74 146 C54 166 50 194 64 202 C82 210 158 210 176 202 C190 194 186 166 166 146 Z" fill="{cape_c1}" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M78 156 C66 176 68 194 82 200" stroke="{cape_c2}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
    <!-- Chibi armor torso -->
    <rect x="82" y="142" width="76" height="58" rx="28" fill="url(#armor-{mid})" stroke="{STROKE}" stroke-width="4.5"/>
    <path d="M96 150 H144 C150 150 152 174 144 186 H96 C88 174 90 150 96 150 Z" fill="{belly_fill}" opacity="0.72"/>
    <!-- Chest gem emblem -->
    <circle cx="120" cy="166" r="10" fill="{gem}" stroke="{STROKE}" stroke-width="3"/>
    <circle cx="117" cy="163" r="3" fill="#FFFFFF" opacity="0.85"/>
    <!-- Cute stubby paws & feet -->
    <ellipse cx="86" cy="164" rx="13" ry="10" transform="rotate(-18 86 164)" fill="url(#armor-{mid})" stroke="{STROKE}" stroke-width="4"/>
    <ellipse cx="154" cy="164" rx="13" ry="10" transform="rotate(18 154 164)" fill="url(#armor-{mid})" stroke="{STROKE}" stroke-width="4"/>
    <ellipse cx="98" cy="202" rx="15" ry="11" fill="#F8FAFC" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="142" cy="202" rx="15" ry="11" fill="#F8FAFC" stroke="{STROKE}" stroke-width="4.5"/>
    {shield_svg}
  </g>'''


def cute_eyes(lx: float = 98, rx: float = 142, y: float = 104, r: float = 11.5, iris: str = "#2A1B14", blush_y: float = 118) -> str:
    return f'''
  <g>
    <ellipse cx="{lx - 13}" cy="{blush_y}" rx="9" ry="5" fill="#FDA4AF" opacity="0.75"/>
    <ellipse cx="{rx + 13}" cy="{blush_y}" rx="9" ry="5" fill="#FDA4AF" opacity="0.75"/>
    <circle cx="{lx}" cy="{y}" r="{r}" fill="{iris}"/>
    <circle cx="{rx}" cy="{y}" r="{r}" fill="{iris}"/>
    <circle cx="{lx - r*0.32:.1f}" cy="{y - r*0.34:.1f}" r="{r*0.36:.1f}" fill="#FFFFFF"/>
    <circle cx="{rx - r*0.32:.1f}" cy="{y - r*0.34:.1f}" r="{r*0.36:.1f}" fill="#FFFFFF"/>
    <circle cx="{lx + r*0.28:.1f}" cy="{y + r*0.28:.1f}" r="{r*0.18:.1f}" fill="#FFFFFF" opacity="0.9"/>
    <circle cx="{rx + r*0.28:.1f}" cy="{y + r*0.28:.1f}" r="{r*0.18:.1f}" fill="#FFFFFF" opacity="0.9"/>
  </g>'''


def cat_mouth(cx: float = 120, y: float = 116) -> str:
    return f'''
  <ellipse cx="{cx}" cy="{y - 4}" rx="5" ry="3.5" fill="#FB7185"/>
  <path d="M{cx - 9} {y + 1} Q{cx - 4.5} {y + 7} {cx} {y + 1} Q{cx + 4.5} {y + 7} {cx + 9} {y + 1}" stroke="{STROKE}" stroke-width="3.2" stroke-linecap="round" fill="none"/>'''


def smile_mouth(cx: float = 120, y: float = 118, w: float = 11) -> str:
    return f'''<path d="M{cx - w} {y} Q{cx} {y + 10} {cx + w} {y}" stroke="{STROKE}" stroke-width="3.5" stroke-linecap="round" fill="none"/>'''


def happy_open_mouth(cx: float = 120, y: float = 115) -> str:
    return f'''
  <path d="M{cx - 10} {y} Q{cx} {y + 16} {cx + 10} {y} Z" fill="#EF4444" stroke="{STROKE}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="{cx}" cy="{y + 6}" rx="5" ry="3" fill="#FDA4AF"/>'''


def round_head(mid: str, fill_top: str, fill_bot: str, rx: float = 54, ry: float = 48, cy: float = 100) -> tuple[str, str]:
    defs = f'''<linearGradient id="head-{mid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{fill_top}"/>
      <stop offset="100%" stop-color="{fill_bot}"/>
    </linearGradient>'''
    shape = f'''
    <ellipse cx="120" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#head-{mid})" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="{120 - rx*0.32:.1f}" cy="{cy - ry*0.58:.1f}" rx="{rx*0.32:.1f}" ry="{ry*0.18:.1f}" transform="rotate(-18 {120 - rx*0.32:.1f} {cy - ry*0.58:.1f})" fill="#FFFFFF" opacity="0.28"/>'''
    return defs, shape


SPECS: dict[str, str] = {}

# --- FOREST ---
# 1. mochi: Calico Cat
h_def, h_shp = round_head("mochi", "#FFFBEB", "#FDE68A")
SPECS["mochi"] = svg_wrap(
    "mochi",
    h_def,
    '''<path d="M74 150 Q42 132 48 106 Q58 108 66 130" fill="#FB923C" stroke="#3A2820" stroke-width="4.5" stroke-linecap="round"/>''',
    knight_body("mochi", "#F97316", "#C2410C", "#FFF7ED", "#FACC15"),
    f'''
    <!-- Cat ears -->
    <path d="M72 72 L64 34 L100 56 Z" fill="#FB923C" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M74 64 L70 43 L92 56 Z" fill="#FDA4AF"/>
    <path d="M168 72 L176 34 L140 56 Z" fill="#451A03" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M166 64 L170 43 L148 56 Z" fill="#FDA4AF"/>
    {h_shp}
    <!-- Calico spots -->
    <path d="M68 88 C74 62 102 54 114 68 C104 82 88 92 68 88 Z" fill="#FB923C" opacity="0.9"/>
    <path d="M172 86 C168 62 146 56 134 68 C144 82 158 88 172 86 Z" fill="#451A03" opacity="0.82"/>
    {cute_eyes(98, 142, 102, 11.5)}
    {cat_mouth(120, 115)}
    <path d="M74 106 L54 102 M74 114 L54 118 M166 106 L186 102 M166 114 L186 118" stroke="{STROKE}" stroke-width="3" stroke-linecap="round"/>
    ''',
)

# 2. capu: Capybara + Yuzu Orange on head
h_def, h_shp = round_head("capu", "#D99B66", "#B4723D", rx=56, ry=46, cy=104)
SPECS["capu"] = svg_wrap(
    "capu",
    h_def,
    "",
    knight_body("capu", "#16A34A", "#15803D", "#FEF3C7", "#F59E0B"),
    f'''
    <ellipse cx="80" cy="64" rx="12" ry="14" transform="rotate(-24 80 64)" fill="#B4723D" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="160" cy="64" rx="12" ry="14" transform="rotate(24 160 64)" fill="#B4723D" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Capybara chunky muzzle -->
    <ellipse cx="120" cy="116" rx="28" ry="20" fill="#8D5524" stroke="{STROKE}" stroke-width="3.5"/>
    <!-- Zen calm eyes -->
    <path d="M88 98 Q98 92 108 98" stroke="{STROKE}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M132 98 Q142 92 152 98" stroke="{STROKE}" stroke-width="4.5" stroke-linecap="round"/>
    <ellipse cx="80" cy="110" rx="9" ry="5" fill="#FDA4AF" opacity="0.7"/>
    <ellipse cx="160" cy="110" rx="9" ry="5" fill="#FDA4AF" opacity="0.7"/>
    <path d="M114 110 L120 116 L126 110 M120 116 V125 M112 126 Q120 132 128 126" stroke="#FDE68A" stroke-width="3" stroke-linecap="round" fill="none"/>
    <!-- Tiny mandarin yuzu on top -->
    <circle cx="120" cy="50" r="14" fill="#FB923C" stroke="{STROKE}" stroke-width="4"/>
    <path d="M120 36 Q130 28 134 36 Q126 42 120 36 Z" fill="#22C55E" stroke="{STROKE}" stroke-width="2.5"/>
    ''',
)

# 3. bambo: Panda + Bamboo
h_def, h_shp = round_head("bambo", "#FFFFFF", "#F1F5F9", rx=56, ry=48)
SPECS["bambo"] = svg_wrap(
    "bambo",
    h_def,
    "",
    knight_body("bambo", "#22C55E", "#15803D", "#ECFDF5", "#4ADE80"),
    f'''
    <circle cx="76" cy="60" r="16" fill="#1E293B" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="164" cy="60" r="16" fill="#1E293B" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Panda eye patches -->
    <ellipse cx="95" cy="100" rx="17" ry="20" transform="rotate(-18 95 100)" fill="#1E293B"/>
    <ellipse cx="145" cy="100" rx="17" ry="20" transform="rotate(18 145 100)" fill="#1E293B"/>
    <circle cx="96" cy="98" r="8" fill="#FFFFFF"/>
    <circle cx="144" cy="98" r="8" fill="#FFFFFF"/>
    <circle cx="96" cy="98" r="4.5" fill="#1E293B"/>
    <circle cx="144" cy="98" r="4.5" fill="#1E293B"/>
    <circle cx="94" cy="96" r="2.2" fill="#FFFFFF"/>
    <circle cx="142" cy="96" r="2.2" fill="#FFFFFF"/>
    <ellipse cx="76" cy="116" rx="9" ry="5" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="164" cy="116" rx="9" ry="5" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="120" cy="112" rx="7" ry="5" fill="#1E293B"/>
    {smile_mouth(120, 121, 9)}
    <!-- Cute green bamboo -->
    <rect x="46" y="128" width="12" height="58" rx="5" transform="rotate(-14 52 157)" fill="#4ADE80" stroke="{STROKE}" stroke-width="3.5"/>
    <path d="M40 132 Q24 120 34 110 Q48 118 46 132 Z" fill="#22C55E" stroke="{STROKE}" stroke-width="3"/>
    ''',
)

# 4. aki: Red Fox
h_def, h_shp = round_head("aki", "#FB923C", "#EA580C", rx=54, ry=46)
SPECS["aki"] = svg_wrap(
    "aki",
    h_def,
    '''<path d="M62 178 C30 170 28 122 52 114 C68 110 72 138 78 164 Z" fill="#EA580C" stroke="#3A2820" stroke-width="4.5"/>
       <path d="M42 126 C40 116 54 112 62 118 C58 130 50 134 42 126 Z" fill="#FFF7ED"/>''',
    knight_body("aki", "#EA580C", "#9A3412", "#FFF7ED", "#FACC15"),
    f'''
    <path d="M70 74 L58 26 L104 54 Z" fill="#EA580C" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M74 66 L66 38 L94 56 Z" fill="#FFF7ED"/>
    <path d="M170 74 L182 26 L136 54 Z" fill="#EA580C" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M166 66 L174 38 L146 56 Z" fill="#FFF7ED"/>
    {h_shp}
    <!-- Fox cream cheek mask -->
    <path d="M68 104 Q94 94 120 116 Q146 94 172 104 C168 136 144 146 120 146 C96 146 72 136 68 104 Z" fill="#FFF7ED"/>
    {cute_eyes(96, 144, 100, 11)}
    <circle cx="120" cy="118" r="5" fill="#3A2820"/>
    {smile_mouth(120, 126, 8)}
    <!-- Autumn leaf hairpin -->
    <path d="M148 56 Q168 42 176 58 Q162 72 148 56 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="3"/>
    ''',
)

# 5. loc: Sika Deer
h_def, h_shp = round_head("loc", "#FDBA74", "#D97706", rx=50, ry=46, cy=104)
SPECS["loc"] = svg_wrap(
    "loc",
    h_def,
    "",
    knight_body("loc", "#059669", "#047857", "#ECFDF5", "#FBBF24"),
    f'''
    <!-- Golden antlers -->
    <path d="M92 62 C84 42 74 30 68 20 M84 44 L98 34 M80 34 L64 38" stroke="#F59E0B" stroke-width="7" stroke-linecap="round"/>
    <path d="M148 62 C156 42 166 30 172 20 M156 44 L142 34 M160 34 L176 38" stroke="#F59E0B" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="64" cy="84" rx="18" ry="9" transform="rotate(-20 64 84)" fill="#D97706" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="176" cy="84" rx="18" ry="9" transform="rotate(20 176 84)" fill="#D97706" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <ellipse cx="120" cy="122" rx="22" ry="16" fill="#FEF3C7"/>
    <circle cx="98" cy="74" r="4" fill="#FEF3C7" opacity="0.85"/>
    <circle cx="110" cy="68" r="3" fill="#FEF3C7" opacity="0.85"/>
    <circle cx="142" cy="74" r="4" fill="#FEF3C7" opacity="0.85"/>
    {cute_eyes(98, 142, 102, 11)}
    <ellipse cx="120" cy="116" rx="6" ry="4.5" fill="#3A2820"/>
    {smile_mouth(120, 124, 8)}
    ''',
)

# 6. koko: Koala
h_def, h_shp = round_head("koko", "#CBD5E1", "#94A3B8", rx=50, ry=44, cy=104)
SPECS["koko"] = svg_wrap(
    "koko",
    h_def,
    "",
    knight_body("koko", "#6366F1", "#4338CA", "#EEF2FF", "#A5B4FC"),
    f'''
    <circle cx="64" cy="88" r="24" fill="#94A3B8" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="66" cy="90" r="14" fill="#F8FAFC"/>
    <circle cx="176" cy="88" r="24" fill="#94A3B8" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="174" cy="90" r="14" fill="#F8FAFC"/>
    {h_shp}
    {cute_eyes(94, 146, 100, 10)}
    <!-- Big koala dark nose -->
    <ellipse cx="120" cy="110" rx="12" ry="15" fill="#334155" stroke="{STROKE}" stroke-width="3.5"/>
    <ellipse cx="116" cy="105" rx="3" ry="4" fill="#94A3B8" opacity="0.6"/>
    {smile_mouth(120, 130, 8)}
    <!-- Eucalyptus leaf -->
    <path d="M150 56 Q168 38 178 52 Q168 68 150 56 Z" fill="#4ADE80" stroke="{STROKE}" stroke-width="3"/>
    ''',
)

# --- MYTHIC ---
# 7. kitsu: Nine-Tailed Fox
h_def, h_shp = round_head("kitsu", "#FFF1F2", "#FECDD3", rx=52, ry=46)
SPECS["kitsu"] = svg_wrap(
    "kitsu",
    h_def,
    '''<!-- Nine-tail fan -->
    <g stroke="#3A2820" stroke-width="3.5">
      <ellipse cx="54" cy="146" rx="16" ry="34" transform="rotate(-48 54 146)" fill="#F9A8D4"/>
      <ellipse cx="66" cy="126" rx="16" ry="38" transform="rotate(-28 66 126)" fill="#FBCFE8"/>
      <ellipse cx="186" cy="146" rx="16" ry="34" transform="rotate(48 186 146)" fill="#F9A8D4"/>
      <ellipse cx="174" cy="126" rx="16" ry="38" transform="rotate(28 174 126)" fill="#FBCFE8"/>
    </g>''',
    knight_body("kitsu", "#EC4899", "#BE185D", "#FDF2F8", "#F472B6"),
    f'''
    <path d="M72 74 L58 24 L104 54 Z" fill="#FBCFE8" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M74 66 L66 36 L94 56 Z" fill="#F43F5E"/>
    <path d="M168 74 L182 24 L136 54 Z" fill="#FBCFE8" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M166 66 L174 36 L146 56 Z" fill="#F43F5E"/>
    {h_shp}
    <!-- Mystical forehead mark -->
    <path d="M120 64 Q126 76 120 82 Q114 76 120 64 Z" fill="#EC4899"/>
    <path d="M84 94 Q92 86 106 94 M156 94 Q148 86 134 94" stroke="#EC4899" stroke-width="3.5" stroke-linecap="round"/>
    {cute_eyes(96, 144, 102, 11.5, "#831843")}
    {cat_mouth(120, 116)}
    ''',
)

# 8. lumi: Rainbow Unicorn
h_def, h_shp = round_head("lumi", "#FFFFFF", "#F3E8FF", rx=52, ry=46, cy=104)
SPECS["lumi"] = svg_wrap(
    "lumi",
    h_def,
    "",
    knight_body("lumi", "#A855F7", "#7E22CE", "#FAF5FF", "#FDE047"),
    f'''
    <path d="M78 72 L68 38 L100 58 Z" fill="#F3E8FF" stroke="{STROKE}" stroke-width="4.5"/>
    <path d="M162 72 L172 38 L140 58 Z" fill="#F3E8FF" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Pastel rainbow mane -->
    <path d="M86 64 C96 46 126 44 146 62 C132 76 104 78 86 64 Z" fill="#F472B6" stroke="{STROKE}" stroke-width="3.5"/>
    <path d="M98 58 C110 46 138 48 154 68 C138 78 114 74 98 58 Z" fill="#38BDF8" stroke="{STROKE}" stroke-width="3.5"/>
    <!-- Golden spiral horn -->
    <path d="M111 58 L120 16 L129 58 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M114 48 L126 42 M116 36 L124 32" stroke="#F97316" stroke-width="2.5" stroke-linecap="round"/>
    {cute_eyes(96, 144, 104, 11.5, "#581C87")}
    <ellipse cx="120" cy="124" rx="22" ry="13" fill="#FCE7F3"/>
    {smile_mouth(120, 124, 9)}
    ''',
)

# 9. hoalong: Fire Dragon
h_def, h_shp = round_head("hoalong", "#F87171", "#DC2626", rx=54, ry=46, cy=102)
SPECS["hoalong"] = svg_wrap(
    "hoalong",
    h_def,
    '''<path d="M68 144 L36 120 L48 164 Z" fill="#F97316" stroke="#3A2820" stroke-width="4" stroke-linejoin="round"/>
       <path d="M172 144 L204 120 L192 164 Z" fill="#F97316" stroke="#3A2820" stroke-width="4" stroke-linejoin="round"/>''',
    knight_body("hoalong", "#DC2626", "#991B1B", "#FEF2F2", "#FACC15"),
    f'''
    <!-- Flame horns -->
    <path d="M84 64 C74 36 86 20 96 28 C98 40 96 54 96 60 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4"/>
    <path d="M156 64 C166 36 154 20 144 28 C142 40 144 54 144 60 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4"/>
    <path d="M110 56 L120 34 L130 56 Z" fill="#FB923C" stroke="{STROKE}" stroke-width="3.5"/>
    {h_shp}
    <ellipse cx="120" cy="124" rx="28" ry="17" fill="#FEF08A" stroke="{STROKE}" stroke-width="3"/>
    {cute_eyes(96, 144, 98, 11.5, "#450A0A")}
    <circle cx="112" cy="118" r="2.5" fill="{STROKE}"/><circle cx="128" cy="118" r="2.5" fill="{STROKE}"/>
    {happy_open_mouth(120, 122)}
    ''',
)

# 10. kuro: Shadow Dragon
h_def, h_shp = round_head("kuro", "#334155", "#0F172A", rx=54, ry=46, cy=102)
SPECS["kuro"] = svg_wrap(
    "kuro",
    h_def,
    '''<path d="M68 148 L30 112 L44 166 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
       <path d="M172 148 L210 112 L196 166 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>''',
    knight_body("kuro", "#1E40AF", "#1E3A8A", "#CBD5E1", "#38BDF8"),
    f'''
    <path d="M82 64 L54 26 L98 54 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
    <path d="M158 64 L186 26 L142 54 Z" fill="#1E293B" stroke="#0F172A" stroke-width="4"/>
    {h_shp}
    <!-- Glowing cyan eyes -->
    <ellipse cx="96" cy="100" rx="12" ry="13" fill="#0EA5E9"/>
    <ellipse cx="144" cy="100" rx="12" ry="13" fill="#0EA5E9"/>
    <ellipse cx="96" cy="100" rx="5" ry="9" fill="#E0F2FE"/>
    <ellipse cx="144" cy="100" rx="5" ry="9" fill="#E0F2FE"/>
    <path d="M108 122 L120 128 L132 122" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round"/>
    ''',
)

# 11. wukong: Monkey King
h_def, h_shp = round_head("wukong", "#D97706", "#B45309", rx=52, ry=46, cy=104)
SPECS["wukong"] = svg_wrap(
    "wukong",
    h_def,
    '''<line x1="46" y1="60" x2="46" y2="210" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
       <line x1="46" y1="54" x2="46" y2="74" stroke="#FACC15" stroke-width="10" stroke-linecap="round"/>
       <line x1="46" y1="192" x2="46" y2="212" stroke="#FACC15" stroke-width="10" stroke-linecap="round"/>''',
    knight_body("wukong", "#DC2626", "#991B1B", "#FEF3C7", "#FACC15"),
    f'''
    <circle cx="66" cy="100" r="15" fill="#FDBA74" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="174" cy="100" r="15" fill="#FDBA74" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Peach monkey face -->
    <path d="M78 100 C78 78 106 76 120 92 C134 76 162 78 162 100 C162 128 144 142 120 142 C96 142 78 128 78 100 Z" fill="#FED7AA"/>
    <!-- Golden circlet -->
    <path d="M74 74 Q120 62 166 74" stroke="#FACC15" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="120" cy="66" r="6" fill="#EF4444" stroke="{STROKE}" stroke-width="2.5"/>
    {cute_eyes(98, 142, 102, 10.5)}
    {happy_open_mouth(120, 120)}
    ''',
)

# 12. gryph: Royal Griffin
h_def, h_shp = round_head("gryph", "#FEF3C7", "#FDE68A", rx=50, ry=46, cy=100)
SPECS["gryph"] = svg_wrap(
    "gryph",
    h_def,
    '''<path d="M70 146 L28 106 L52 164 Z" fill="#F59E0B" stroke="#3A2820" stroke-width="4"/>
       <path d="M170 146 L212 106 L188 164 Z" fill="#F59E0B" stroke="#3A2820" stroke-width="4"/>''',
    knight_body("gryph", "#D97706", "#92400E", "#FFFBEB", "#38BDF8"),
    f'''
    <path d="M74 70 L62 28 L100 54 Z" fill="#F59E0B" stroke="{STROKE}" stroke-width="4.5"/>
    <path d="M166 70 L178 28 L140 54 Z" fill="#F59E0B" stroke="{STROKE}" stroke-width="4.5"/>
    <!-- Lion mane collar -->
    <circle cx="120" cy="122" r="44" fill="#D97706" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    {cute_eyes(96, 144, 98, 11)}
    <!-- Hooked eagle beak -->
    <path d="M110 108 L130 108 L120 128 Z" fill="#F59E0B" stroke="{STROKE}" stroke-width="3.5" stroke-linejoin="round"/>
    ''',
)

# 13. pudding: Crystal Slime
SPECS["pudding"] = svg_wrap(
    "pudding",
    '''<linearGradient id="slime-pudding" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#67E8F9"/>
      <stop offset="60%" stop-color="#22D3EE"/>
      <stop offset="100%" stop-color="#0891B2"/>
    </linearGradient>''',
    "",
    knight_body("pudding", "#06B6D4", "#0E7490", "#ECFEFF", "#67E8F9", shield=False),
    f'''
    <!-- Bouncy dome slime body-head -->
    <path d="M62 118 C62 66 90 48 120 48 C150 48 178 66 178 118 C178 144 152 152 120 152 C88 152 62 144 62 118 Z" fill="url(#slime-pudding)" stroke="{STROKE}" stroke-width="4.5"/>
    <!-- Golden floating star inside slime -->
    <polygon points="120,62 124,72 135,72 126,78 129,88 120,82 111,88 114,78 105,72 116,72" fill="#FDE047" opacity="0.85"/>
    <ellipse cx="90" cy="76" rx="14" ry="8" transform="rotate(-24 90 76)" fill="#FFFFFF" opacity="0.55"/>
    {cute_eyes(96, 144, 110, 11, "#164E63", 124)}
    {cat_mouth(120, 122)}
    ''',
)

# 14. chop: Moon Rabbit
h_def, h_shp = round_head("chop", "#FFFFFF", "#E0E7FF", rx=50, ry=44, cy=110)
SPECS["chop"] = svg_wrap(
    "chop",
    h_def,
    "",
    knight_body("chop", "#6366F1", "#4338CA", "#EEF2FF", "#FDE047"),
    f'''
    <!-- Tall bunny ears -->
    <ellipse cx="94" cy="48" rx="14" ry="34" transform="rotate(-10 94 48)" fill="#FFFFFF" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="94" cy="48" rx="7" ry="22" transform="rotate(-10 94 48)" fill="#C7D2FE"/>
    <ellipse cx="146" cy="48" rx="14" ry="34" transform="rotate(10 146 48)" fill="#FFFFFF" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="146" cy="48" rx="7" ry="22" transform="rotate(10 146 48)" fill="#C7D2FE"/>
    {h_shp}
    <!-- Crescent moon forehead emblem -->
    <path d="M124 78 A9 9 0 1 0 124 94 A7 7 0 1 1 124 78 Z" fill="#FACC15"/>
    {cute_eyes(98, 142, 110, 11, "#312E81", 124)}
    {cat_mouth(120, 122)}
    ''',
)

# --- OCEAN ---
# 15. axo: Pink Axolotl
h_def, h_shp = round_head("axo", "#FBCFE8", "#F472B6", rx=54, ry=44, cy=104)
SPECS["axo"] = svg_wrap(
    "axo",
    h_def,
    "",
    knight_body("axo", "#EC4899", "#BE185D", "#FDF2F8", "#FDE047"),
    f'''
    <!-- Iconic axolotl gill fronds -->
    <g fill="#DB2777" stroke="{STROKE}" stroke-width="4" stroke-linecap="round">
      <ellipse cx="60" cy="80" rx="18" ry="8" transform="rotate(24 60 80)"/>
      <ellipse cx="52" cy="100" rx="18" ry="8"/>
      <ellipse cx="60" cy="120" rx="18" ry="8" transform="rotate(-24 60 120)"/>
      <ellipse cx="180" cy="80" rx="18" ry="8" transform="rotate(-24 180 80)"/>
      <ellipse cx="188" cy="100" rx="18" ry="8"/>
      <ellipse cx="180" cy="120" rx="18" ry="8" transform="rotate(24 180 120)"/>
    </g>
    {h_shp}
    {cute_eyes(96, 144, 102, 10.5, "#500724", 116)}
    {smile_mouth(120, 114, 15)}
    ''',
)

# 16. pingu: Penguin Captain
h_def, h_shp = round_head("pingu", "#334155", "#1E293B", rx=52, ry=46, cy=104)
SPECS["pingu"] = svg_wrap(
    "pingu",
    h_def,
    "",
    knight_body("pingu", "#0284C7", "#0369A1", "#F0F9FF", "#FACC15"),
    f'''
    {h_shp}
    <!-- White penguin face heart mask -->
    <path d="M80 106 C80 82 104 80 120 96 C136 80 160 82 160 106 C160 132 142 146 120 146 C98 146 80 132 80 106 Z" fill="#FFFFFF"/>
    {cute_eyes(98, 142, 104, 10.5)}
    <polygon points="110,114 130,114 120,126" fill="#F97316" stroke="{STROKE}" stroke-width="3" stroke-linejoin="round"/>
    <!-- Sailor captain hat -->
    <path d="M88 64 L152 64 L144 40 L96 40 Z" fill="#FFFFFF" stroke="{STROKE}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="86" y="60" width="68" height="10" rx="5" fill="#0284C7" stroke="{STROKE}" stroke-width="3.5"/>
    <circle cx="120" cy="52" r="5" fill="#FACC15"/>
    ''',
)

# 17. camapbo: Chubby Shark
h_def, h_shp = round_head("camapbo", "#60A5FA", "#2563EB", rx=56, ry=46, cy=104)
SPECS["camapbo"] = svg_wrap(
    "camapbo",
    h_def,
    "",
    knight_body("camapbo", "#2563EB", "#1D4ED8", "#EFF6FF", "#38BDF8"),
    f'''
    <!-- Shark dorsal top fin -->
    <path d="M110 60 C112 34 126 22 138 24 C132 42 134 52 136 62 Z" fill="#2563EB" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    {h_shp}
    <path d="M74 114 Q120 102 166 114 C164 138 144 148 120 148 C96 148 76 138 74 114 Z" fill="#FFFFFF"/>
    {cute_eyes(94, 146, 98, 10.5)}
    <!-- Cute zig-zag teeth grin -->
    <path d="M98 122 L106 130 L114 122 L122 130 L130 122 L138 130 L144 122" stroke="{STROKE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    ''',
)

# 18. tako: Red Octopus
h_def, h_shp = round_head("tako", "#FB7185", "#E11D48", rx=54, ry=48, cy=96)
SPECS["tako"] = svg_wrap(
    "tako",
    h_def,
    "",
    knight_body("tako", "#E11D48", "#9F1239", "#FFF1F2", "#FDE047", shield=False),
    f'''
    {h_shp}
    <!-- Octopus golden headband -->
    <path d="M70 76 Q120 66 170 76" stroke="#FACC15" stroke-width="8" stroke-linecap="round" fill="none"/>
    {cute_eyes(96, 144, 102, 11.5)}
    <circle cx="120" cy="122" r="7" fill="#9F1239" stroke="{STROKE}" stroke-width="3"/>
    <!-- Curled side tentacles -->
    <path d="M68 158 C42 158 34 184 54 186 C64 186 68 176 74 172" fill="#E11D48" stroke="{STROKE}" stroke-width="4" stroke-linecap="round"/>
    <path d="M172 158 C198 158 206 184 186 186 C176 186 172 176 166 172" fill="#E11D48" stroke="{STROKE}" stroke-width="4" stroke-linecap="round"/>
    ''',
)

# 19. sua: Glowing Jellyfish
SPECS["sua"] = svg_wrap(
    "sua",
    '''<linearGradient id="head-sua" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7DD3FC"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>''',
    "",
    knight_body("sua", "#0EA5E9", "#0369A1", "#E0F2FE", "#A5F3FC", shield=False),
    f'''
    <path d="M60 112 C60 58 90 42 120 42 C150 42 180 58 180 112 C164 126 142 118 120 126 C98 118 76 126 60 112 Z" fill="url(#head-sua)" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="90" cy="68" r="7" fill="#E0F2FE" opacity="0.7"/>
    <circle cx="152" cy="72" r="5" fill="#E0F2FE" opacity="0.7"/>
    <circle cx="136" cy="58" r="4" fill="#E0F2FE" opacity="0.7"/>
    {cute_eyes(96, 144, 96, 10.5, "#0C4A6E", 108)}
    {smile_mouth(120, 108, 8)}
    ''',
)

# 20. bong: Clownfish
h_def, h_shp = round_head("bong", "#FB923C", "#EA580C", rx=56, ry=46, cy=102)
SPECS["bong"] = svg_wrap(
    "bong",
    h_def,
    '''<path d="M58 100 L34 80 L40 120 Z" fill="#FB923C" stroke="#3A2820" stroke-width="4" stroke-linejoin="round"/>
       <path d="M182 100 L206 80 L200 120 Z" fill="#FB923C" stroke="#3A2820" stroke-width="4" stroke-linejoin="round"/>''',
    knight_body("bong", "#F97316", "#C2410C", "#FFF7ED", "#38BDF8"),
    f'''
    <path d="M104 58 C108 38 134 36 142 58 Z" fill="#FB923C" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    <!-- Bold white clownfish stripes -->
    <path d="M78 72 Q90 102 78 132" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
    <path d="M162 72 Q150 102 162 132" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
    {cute_eyes(100, 140, 100, 10.5)}
    {happy_open_mouth(120, 116)}
    ''',
)

# 21. ruangoc: Wise Sea Turtle
h_def, h_shp = round_head("ruangoc", "#34D399", "#059669", rx=52, ry=46, cy=102)
SPECS["ruangoc"] = svg_wrap(
    "ruangoc",
    h_def,
    '''<ellipse cx="120" cy="166" rx="52" ry="40" fill="#065F46" stroke="#3A2820" stroke-width="4.5"/>''',
    knight_body("ruangoc", "#0D9488", "#115E59", "#CCFBF1", "#FACC15"),
    f'''
    {h_shp}
    {cute_eyes(96, 144, 100, 10)}
    <!-- Scholarly glasses -->
    <circle cx="96" cy="100" r="16" stroke="#FACC15" stroke-width="4" fill="#FFFFFF" fill-opacity="0.18"/>
    <circle cx="144" cy="100" r="16" stroke="#FACC15" stroke-width="4" fill="#FFFFFF" fill-opacity="0.18"/>
    <line x1="112" y1="100" x2="128" y2="100" stroke="#FACC15" stroke-width="4"/>
    {smile_mouth(120, 122, 10)}
    ''',
)

# 22. naru: Narwhal
h_def, h_shp = round_head("naru", "#7DD3FC", "#0284C7", rx=54, ry=44, cy=104)
SPECS["naru"] = svg_wrap(
    "naru",
    h_def,
    "",
    knight_body("naru", "#0284C7", "#0369A1", "#E0F2FE", "#FACC15"),
    f'''
    {h_shp}
    <ellipse cx="120" cy="134" rx="34" ry="12" fill="#E0F2FE"/>
    <!-- Spiral Narwhal tusk -->
    <path d="M112 66 L120 14 L128 66 Z" fill="#FDE047" stroke="{STROKE}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M114 54 L126 48 M116 38 L124 34" stroke="#D97706" stroke-width="2.8" stroke-linecap="round"/>
    {cute_eyes(94, 146, 104, 10.5)}
    {smile_mouth(120, 118, 9)}
    ''',
)

# 23. baccuc: Polar Bear
h_def, h_shp = round_head("baccuc", "#FFFFFF", "#E2E8F0", rx=54, ry=46, cy=100)
SPECS["baccuc"] = svg_wrap(
    "baccuc",
    h_def,
    "",
    knight_body("baccuc", "#0369A1", "#075985", "#F0F9FF", "#38BDF8"),
    f'''
    <circle cx="76" cy="64" r="14" fill="#FFFFFF" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="76" cy="64" r="6" fill="#CBD5E1"/>
    <circle cx="164" cy="64" r="14" fill="#FFFFFF" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="164" cy="64" r="6" fill="#CBD5E1"/>
    {h_shp}
    {cute_eyes(96, 144, 98, 10.5)}
    <ellipse cx="120" cy="112" rx="8" ry="6" fill="#0F172A"/>
    {smile_mouth(120, 122, 9)}
    <!-- Warm red knit scarf -->
    <rect x="74" y="136" width="92" height="18" rx="9" fill="#EF4444" stroke="{STROKE}" stroke-width="4"/>
    <rect x="132" y="146" width="18" height="28" rx="6" fill="#DC2626" stroke="{STROKE}" stroke-width="3.5"/>
    ''',
)

# 24. com: Green Frog
h_def, h_shp = round_head("com", "#86EFAC", "#22C55E", rx=54, ry=40, cy=110)
SPECS["com"] = svg_wrap(
    "com",
    h_def,
    "",
    knight_body("com", "#16A34A", "#15803D", "#DCFCE7", "#FDE047"),
    f'''
    <!-- Perched frog eyes -->
    <circle cx="92" cy="70" r="18" fill="#4ADE80" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="148" cy="70" r="18" fill="#4ADE80" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <circle cx="92" cy="70" r="11" fill="#FFFFFF"/>
    <circle cx="148" cy="70" r="11" fill="#FFFFFF"/>
    <circle cx="92" cy="70" r="6" fill="#1E293B"/>
    <circle cx="148" cy="70" r="6" fill="#1E293B"/>
    <circle cx="90" cy="67" r="2.5" fill="#FFFFFF"/>
    <circle cx="146" cy="67" r="2.5" fill="#FFFFFF"/>
    <ellipse cx="78" cy="114" rx="10" ry="6" fill="#FDA4AF" opacity="0.8"/>
    <ellipse cx="162" cy="114" rx="10" ry="6" fill="#FDA4AF" opacity="0.8"/>
    {smile_mouth(120, 114, 18)}
    ''',
)

# --- SKY ---
# 25. owl: Scholar Owl
h_def, h_shp = round_head("owl", "#B45309", "#78350F", rx=54, ry=46, cy=102)
SPECS["owl"] = svg_wrap(
    "owl",
    h_def,
    '''<path d="M68 144 L42 178 L72 178 Z" fill="#92400E" stroke="#3A2820" stroke-width="4"/>
       <path d="M172 144 L198 178 L168 178 Z" fill="#92400E" stroke="#3A2820" stroke-width="4"/>''',
    knight_body("owl", "#92400E", "#78350F", "#FEF3C7", "#FBBF24"),
    f'''
    <path d="M74 66 L62 42 L94 56 Z" fill="#78350F" stroke="{STROKE}" stroke-width="4"/>
    <path d="M166 66 L178 42 L146 56 Z" fill="#78350F" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    <!-- Cream spectacle facial disc -->
    <circle cx="96" cy="100" r="22" fill="#FEF3C7" stroke="{STROKE}" stroke-width="3.5"/>
    <circle cx="144" cy="100" r="22" fill="#FEF3C7" stroke="{STROKE}" stroke-width="3.5"/>
    {cute_eyes(96, 144, 100, 10.5, "#1E293B", 120)}
    <polygon points="112,110 128,110 120,124" fill="#F59E0B" stroke="{STROKE}" stroke-width="3"/>
    ''',
)

# 26. phuongvu: Fire Phoenix
h_def, h_shp = round_head("phuongvu", "#FB7185", "#E11D48", rx=50, ry=44, cy=104)
SPECS["phuongvu"] = svg_wrap(
    "phuongvu",
    h_def,
    '''<path d="M68 142 C24 106 24 164 68 174 Z" fill="#F97316" stroke="#3A2820" stroke-width="4"/>
       <path d="M172 142 C216 106 216 164 172 174 Z" fill="#F97316" stroke="#3A2820" stroke-width="4"/>''',
    knight_body("phuongvu", "#DC2626", "#991B1B", "#FEF08A", "#FACC15"),
    f'''
    <!-- Golden phoenix crest plumes -->
    <path d="M104 62 L106 26 L120 46 L132 22 L136 62 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4" stroke-linejoin="round"/>
    {h_shp}
    <path d="M78 88 L104 94 M162 88 L136 94" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>
    {cute_eyes(96, 144, 102, 11, "#7F1D1D")}
    <polygon points="110,110 130,110 120,124" fill="#FACC15" stroke="{STROKE}" stroke-width="3.5"/>
    ''',
)

# 27. phongvu: Storm Eagle
h_def, h_shp = round_head("phongvu", "#92400E", "#78350F", rx=52, ry=44, cy=104)
SPECS["phongvu"] = svg_wrap(
    "phongvu",
    h_def,
    '''<path d="M68 144 L28 118 L52 168 Z" fill="#78350F" stroke="#3A2820" stroke-width="4"/>
       <path d="M172 144 L212 118 L188 168 Z" fill="#78350F" stroke="#3A2820" stroke-width="4"/>''',
    knight_body("phongvu", "#D97706", "#B45309", "#FEF3C7", "#38BDF8"),
    f'''
    <path d="M108 60 L120 34 L132 60 Z" fill="#FEF3C7" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    <path d="M78 92 C92 78 148 78 162 92 C156 130 140 144 120 144 C100 144 84 130 78 92 Z" fill="#FFFFFF"/>
    {cute_eyes(96, 144, 102, 10.5)}
    <polygon points="108,110 132,110 120,128" fill="#F59E0B" stroke="{STROKE}" stroke-width="3.5"/>
    ''',
)

# 28. may: Cloud Sheep
SPECS["may"] = svg_wrap(
    "may",
    '''<linearGradient id="head-may" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FEF3C7"/>
      <stop offset="100%" stop-color="#FDE68A"/>
    </linearGradient>''',
    "",
    knight_body("may", "#38BDF8", "#0284C7", "#FFFFFF", "#F472B6"),
    f'''
    <ellipse cx="62" cy="102" rx="16" ry="9" transform="rotate(-24 62 102)" fill="#FBCFE8" stroke="{STROKE}" stroke-width="4"/>
    <ellipse cx="178" cy="102" rx="16" ry="9" transform="rotate(24 178 102)" fill="#FBCFE8" stroke="{STROKE}" stroke-width="4"/>
    <!-- Fluffy cloud wool framing -->
    <g fill="#FFFFFF" stroke="{STROKE}" stroke-width="4">
      <circle cx="86" cy="70" r="20"/><circle cx="120" cy="60" r="22"/><circle cx="154" cy="70" r="20"/>
      <circle cx="72" cy="102" r="20"/><circle cx="168" cy="102" r="20"/>
      <circle cx="88" cy="132" r="18"/><circle cx="152" cy="132" r="18"/>
    </g>
    <ellipse cx="120" cy="104" rx="40" ry="34" fill="url(#head-may)"/>
    <circle cx="102" cy="64" r="16" fill="#FFFFFF"/><circle cx="120" cy="58" r="18" fill="#FFFFFF"/><circle cx="138" cy="64" r="16" fill="#FFFFFF"/>
    {cute_eyes(98, 142, 102, 10.5)}
    {smile_mouth(120, 118, 9)}
    ''',
)

# 29. vitvang: Rubber Duck
h_def, h_shp = round_head("vitvang", "#FEF08A", "#FACC15", rx=52, ry=46, cy=102)
SPECS["vitvang"] = svg_wrap(
    "vitvang",
    h_def,
    "",
    knight_body("vitvang", "#2563EB", "#1D4ED8", "#FEF9C3", "#F97316"),
    f'''
    <path d="M112 58 Q122 36 134 46 Q128 56 122 60 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    {cute_eyes(96, 144, 98, 11)}
    <!-- Plump orange duck bill -->
    <ellipse cx="120" cy="116" rx="22" ry="12" fill="#F97316" stroke="{STROKE}" stroke-width="4"/>
    <path d="M104 116 Q120 124 136 116" stroke="{STROKE}" stroke-width="3" fill="none"/>
    ''',
)

# 30. matong: Honey Bee
h_def, h_shp = round_head("matong", "#FDE047", "#EAB308", rx=52, ry=44, cy=104)
SPECS["matong"] = svg_wrap(
    "matong",
    h_def,
    '''<ellipse cx="64" cy="132" rx="24" ry="14" transform="rotate(-24 64 132)" fill="#E0F2FE" fill-opacity="0.85" stroke="#3A2820" stroke-width="3.5"/>
       <ellipse cx="176" cy="132" rx="24" ry="14" transform="rotate(24 176 132)" fill="#E0F2FE" fill-opacity="0.85" stroke="#3A2820" stroke-width="3.5"/>''',
    knight_body("matong", "#D97706", "#92400E", "#FEF08A", "#F59E0B"),
    f'''
    <path d="M98 62 Q86 38 78 36" stroke="{STROKE}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="76" cy="34" r="6" fill="#FACC15" stroke="{STROKE}" stroke-width="3"/>
    <path d="M142 62 Q154 38 162 36" stroke="{STROKE}" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="164" cy="34" r="6" fill="#FACC15" stroke="{STROKE}" stroke-width="3"/>
    {h_shp}
    <path d="M74 80 Q120 68 166 80" stroke="#3A2820" stroke-width="9" stroke-linecap="round" fill="none"/>
    {cute_eyes(96, 144, 104, 10.5)}
    {smile_mouth(120, 120, 9)}
    ''',
)

# 31. rio: Rainbow Parrot
h_def, h_shp = round_head("rio", "#FB7185", "#E11D48", rx=52, ry=46, cy=102)
SPECS["rio"] = svg_wrap(
    "rio",
    h_def,
    '''<path d="M66 144 L36 122 L52 170 Z" fill="#FACC15" stroke="#3A2820" stroke-width="4"/>
       <path d="M174 144 L204 122 L188 170 Z" fill="#38BDF8" stroke="#3A2820" stroke-width="4"/>''',
    knight_body("rio", "#E11D48", "#9F1239", "#FEF08A", "#22C55E"),
    f'''
    <path d="M108 58 C108 32 132 24 140 44 C132 52 128 58 126 62 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="4"/>
    {h_shp}
    <ellipse cx="94" cy="100" rx="18" ry="16" fill="#FFFFFF"/>
    <ellipse cx="146" cy="100" rx="18" ry="16" fill="#FFFFFF"/>
    {cute_eyes(96, 144, 100, 10)}
    <!-- Colorful parrot beak -->
    <path d="M108 110 C108 100 132 100 132 110 C132 124 120 132 120 132 C120 132 108 124 108 110 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="3.5"/>
    ''',
)

# --- CYBER ---
# 32. byte: LED Bot
SPECS["byte"] = svg_wrap(
    "byte",
    '''<linearGradient id="head-byte" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#99F6E4"/>
      <stop offset="100%" stop-color="#0D9488"/>
    </linearGradient>''',
    "",
    knight_body("byte", "#0F766E", "#115E59", "#CCFBF1", "#2DD4BF"),
    f'''
    <line x1="120" y1="54" x2="120" y2="28" stroke="{STROKE}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="120" cy="24" r="8" fill="#2DD4BF" stroke="{STROKE}" stroke-width="3.5"/>
    <rect x="64" y="54" width="112" height="86" rx="28" fill="url(#head-byte)" stroke="{STROKE}" stroke-width="4.5"/>
    <!-- Side headphones -->
    <rect x="52" y="82" width="14" height="32" rx="7" fill="#FACC15" stroke="{STROKE}" stroke-width="3.5"/>
    <rect x="174" y="82" width="14" height="32" rx="7" fill="#FACC15" stroke="{STROKE}" stroke-width="3.5"/>
    <!-- Dark LED visor screen -->
    <rect x="78" y="68" width="84" height="58" rx="18" fill="#0F172A" stroke="#14B8A6" stroke-width="3"/>
    <!-- Happy cyan LED eyes ^ ‿ ^ -->
    <path d="M90 96 Q98 84 106 96" stroke="#2DD4BF" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M134 96 Q142 84 150 96" stroke="#2DD4BF" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M110 110 Q120 118 130 110" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" fill="none"/>
    ''',
)

# 33. nova: Cosmic Star
SPECS["nova"] = svg_wrap(
    "nova",
    '''<linearGradient id="star-nova" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="100%" stop-color="#EAB308"/>
    </linearGradient>''',
    "",
    knight_body("nova", "#4F46E5", "#3730A3", "#FEF9C3", "#FACC15"),
    f'''
    <!-- Chubby rounded 5-point cosmic star head -->
    <path d="M120 32 L139 68 L178 74 L150 102 L157 142 L120 124 L83 142 L90 102 L62 74 L101 68 Z" fill="url(#star-nova)" stroke="{STROKE}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M120 32 L139 68 L178 74 L150 102 L157 142 L120 124 L83 142 L90 102 L62 74 L101 68 Z" fill="url(#star-nova)"/>
    {cute_eyes(104, 136, 94, 9.5, "#1E293B", 106)}
    {smile_mouth(120, 106, 7)}
    <circle cx="54" cy="48" r="5" fill="#38BDF8"/>
    <circle cx="186" cy="52" r="4" fill="#F472B6"/>
    ''',
)

# 34. daudau: Chubby Hamster
h_def, h_shp = round_head("daudau", "#FED7AA", "#FB923C", rx=56, ry=46, cy=102)
SPECS["daudau"] = svg_wrap(
    "daudau",
    h_def,
    "",
    knight_body("daudau", "#EA580C", "#C2410C", "#FFF7ED", "#FACC15"),
    f'''
    <circle cx="76" cy="64" r="13" fill="#FB923C" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="76" cy="64" r="6" fill="#FDE68A"/>
    <circle cx="164" cy="64" r="13" fill="#FB923C" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="164" cy="64" r="6" fill="#FDE68A"/>
    {h_shp}
    <!-- Fluffy puffy cream hamster cheeks -->
    <ellipse cx="92" cy="116" rx="28" ry="24" fill="#FFFBEB"/>
    <ellipse cx="148" cy="116" rx="28" ry="24" fill="#FFFBEB"/>
    {cute_eyes(96, 144, 98, 10.5)}
    <ellipse cx="120" cy="108" rx="5" ry="3.5" fill="#FB7185"/>
    {cat_mouth(120, 114)}
    ''',
)

# 35. hatde: Tech Squirrel
h_def, h_shp = round_head("hatde", "#D97706", "#B45309", rx=50, ry=44, cy=104)
SPECS["hatde"] = svg_wrap(
    "hatde",
    h_def,
    '''<path d="M72 162 C24 146 22 68 58 64 C78 62 76 102 68 124" fill="#B45309" stroke="#3A2820" stroke-width="4.5" stroke-linecap="round"/>''',
    knight_body("hatde", "#059669", "#047857", "#FEF3C7", "#FBBF24"),
    f'''
    <path d="M76 70 L70 34 L100 58 Z" fill="#B45309" stroke="{STROKE}" stroke-width="4.5"/>
    <path d="M164 70 L170 34 L140 58 Z" fill="#B45309" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <ellipse cx="120" cy="122" rx="34" ry="20" fill="#FEF3C7"/>
    {cute_eyes(96, 144, 100, 10.5)}
    <ellipse cx="120" cy="112" rx="5.5" ry="4" fill="#3A2820"/>
    <!-- Cute buck tooth grin -->
    <rect x="115" y="120" width="10" height="8" rx="2" fill="#FFFFFF" stroke="{STROKE}" stroke-width="2.5"/>
    ''',
)

# 36. tia: Electric Hedgehog
h_def, h_shp = round_head("tia", "#FEF3C7", "#FDE68A", rx=46, ry=42, cy=106)
SPECS["tia"] = svg_wrap(
    "tia",
    h_def,
    "",
    knight_body("tia", "#2563EB", "#1E40AF", "#EFF6FF", "#FACC15"),
    f'''
    <!-- Electric blue star quills -->
    <path d="M56 106 L34 86 L62 74 L48 44 L86 56 L104 26 L120 48 L136 26 L154 56 L192 44 L178 74 L206 86 L184 106 Z" fill="#3B82F6" stroke="{STROKE}" stroke-width="4.5" stroke-linejoin="round"/>
    {h_shp}
    {cute_eyes(98, 142, 104, 10.5)}
    <circle cx="120" cy="116" r="5" fill="#1E293B"/>
    {smile_mouth(120, 124, 8)}
    <!-- Lightning cheek bolt -->
    <polygon points="80,114 72,122 78,122 74,130 86,120 80,120" fill="#FACC15"/>
    <polygon points="160,114 152,122 158,122 154,130 166,120 160,120" fill="#FACC15"/>
    ''',
)

# 37. pixel: Aviator Bear
h_def, h_shp = round_head("pixel", "#B45309", "#78350F", rx=54, ry=46, cy=104)
SPECS["pixel"] = svg_wrap(
    "pixel",
    h_def,
    "",
    knight_body("pixel", "#0F766E", "#115E59", "#FEF3C7", "#38BDF8"),
    f'''
    <circle cx="74" cy="68" r="14" fill="#92400E" stroke="{STROKE}" stroke-width="4.5"/>
    <circle cx="166" cy="68" r="14" fill="#92400E" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Aviator brass goggles on forehead -->
    <rect x="74" y="64" width="38" height="22" rx="10" fill="#38BDF8" stroke="#F59E0B" stroke-width="4.5"/>
    <rect x="128" y="64" width="38" height="22" rx="10" fill="#38BDF8" stroke="#F59E0B" stroke-width="4.5"/>
    <line x1="112" y1="75" x2="128" y2="75" stroke="#F59E0B" stroke-width="4.5"/>
    <ellipse cx="120" cy="122" rx="22" ry="15" fill="#FEF3C7"/>
    {cute_eyes(96, 144, 106, 10)}
    <ellipse cx="120" cy="116" rx="7" ry="5" fill="#3A2820"/>
    {smile_mouth(120, 124, 8)}
    ''',
)

# 38. rocky: Raccoon Hacker
h_def, h_shp = round_head("rocky", "#CBD5E1", "#94A3B8", rx=54, ry=46, cy=104)
SPECS["rocky"] = svg_wrap(
    "rocky",
    h_def,
    '''<path d="M68 158 C34 150 28 112 46 100 C60 92 66 124 72 146 Z" fill="#64748B" stroke="#3A2820" stroke-width="4.5"/>''',
    knight_body("rocky", "#334155", "#1E293B", "#F1F5F9", "#22D3EE"),
    f'''
    <path d="M74 70 L66 36 L102 58 Z" fill="#94A3B8" stroke="{STROKE}" stroke-width="4.5"/>
    <path d="M166 70 L174 36 L138 58 Z" fill="#94A3B8" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Iconic raccoon eye mask -->
    <ellipse cx="94" cy="102" rx="20" ry="16" transform="rotate(-14 94 102)" fill="#1E293B"/>
    <ellipse cx="146" cy="102" rx="20" ry="16" transform="rotate(14 146 102)" fill="#1E293B"/>
    <circle cx="96" cy="102" r="8" fill="#FFFFFF"/><circle cx="96" cy="102" r="4.5" fill="#1E293B"/>
    <circle cx="144" cy="102" r="8" fill="#FFFFFF"/><circle cx="144" cy="102" r="4.5" fill="#1E293B"/>
    <ellipse cx="120" cy="122" rx="20" ry="14" fill="#FFFFFF"/>
    <ellipse cx="120" cy="116" rx="6" ry="4" fill="#1E293B"/>
    {smile_mouth(120, 124, 7)}
    ''',
)

# 39. leo: Golden Lion
h_def, h_shp = round_head("leo", "#FDE68A", "#F59E0B", rx=46, ry=42, cy=104)
SPECS["leo"] = svg_wrap(
    "leo",
    h_def,
    "",
    knight_body("leo", "#DC2626", "#991B1B", "#FEF3C7", "#FACC15"),
    f'''
    <!-- Scalloped sunny lion mane -->
    <g fill="#D97706" stroke="{STROKE}" stroke-width="4">
      <circle cx="120" cy="54" r="22"/><circle cx="84" cy="68" r="20"/><circle cx="156" cy="68" r="20"/>
      <circle cx="68" cy="102" r="20"/><circle cx="172" cy="102" r="20"/>
      <circle cx="86" cy="134" r="20"/><circle cx="154" cy="134" r="20"/><circle cx="120" cy="142" r="20"/>
    </g>
    <circle cx="86" cy="68" r="10" fill="#FDE68A"/><circle cx="154" cy="68" r="10" fill="#FDE68A"/>
    {h_shp}
    {cute_eyes(98, 142, 102, 10.5)}
    <polygon points="113,110 127,110 120,118" fill="#78350F"/>
    {cat_mouth(120, 120)}
    ''',
)

# 40. mummim: Crowned Piggy
h_def, h_shp = round_head("mummim", "#FBCFE8", "#F9A8D4", rx=54, ry=46, cy=104)
SPECS["mummim"] = svg_wrap(
    "mummim",
    h_def,
    "",
    knight_body("mummim", "#DB2777", "#9D174D", "#FDF2F8", "#FACC15"),
    f'''
    <ellipse cx="76" cy="70" rx="14" ry="18" transform="rotate(-32 76 70)" fill="#F472B6" stroke="{STROKE}" stroke-width="4.5"/>
    <ellipse cx="164" cy="70" rx="14" ry="18" transform="rotate(32 164 70)" fill="#F472B6" stroke="{STROKE}" stroke-width="4.5"/>
    {h_shp}
    <!-- Little golden crown -->
    <path d="M102 58 L104 38 L114 48 L120 34 L126 48 L136 38 L138 58 Z" fill="#FACC15" stroke="{STROKE}" stroke-width="3.5" stroke-linejoin="round"/>
    {cute_eyes(92, 148, 102, 10)}
    <!-- Pig snout -->
    <ellipse cx="120" cy="116" rx="18" ry="12" fill="#F472B6" stroke="{STROKE}" stroke-width="3.5"/>
    <ellipse cx="114" cy="116" rx="3.2" ry="4.5" fill="#831843"/>
    <ellipse cx="126" cy="116" rx="3.2" ry="4.5" fill="#831843"/>
    {smile_mouth(120, 131, 8)}
    ''',
)

# 41. zorbi: Space Alien
h_def, h_shp = round_head("zorbi", "#86EFAC", "#22C55E", rx=54, ry=44, cy=104)
SPECS["zorbi"] = svg_wrap(
    "zorbi",
    h_def,
    "",
    knight_body("zorbi", "#7C3AED", "#5B21B6", "#EDE9FE", "#4ADE80"),
    f'''
    <line x1="120" y1="60" x2="120" y2="30" stroke="{STROKE}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="120" cy="24" r="9" fill="#FDE047" stroke="{STROKE}" stroke-width="3.5"/>
    {h_shp}
    <!-- Cute alien 3-eye / cosmic pair + spacesuit rim -->
    <circle cx="120" cy="80" r="8" fill="#1E293B"/>
    <circle cx="118" cy="78" r="3" fill="#FFFFFF"/>
    {cute_eyes(94, 146, 106, 10.5, "#1E293B", 120)}
    {happy_open_mouth(120, 120)}
    ''',
)

for mid, content in SPECS.items():
    out_path = os.path.join(OUT_DIR, f"{mid}.svg")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(content)

print(f"Generated {len(SPECS)} SVG mascots and migrated {len(PNG_MIGRATIONS)} studio PNGs into {OUT_DIR}")
print("Total assets in public/mascots:", len(os.listdir(OUT_DIR)))
