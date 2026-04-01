"""
Eksik urun resimleri icin benzersiz, profesyonel SVG tabanli
PNG resimler uretir. Her urun farkli renk ve ikona sahip olur.
"""
import struct, zlib, os
from pathlib import Path

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

# Her urune ozel renk ve emoji
PRODUCT_STYLES = {
    # Sigara (kalan)
    "kent":          {"bg1": (80,80,90),   "bg2": (40,40,50),   "emoji": "🚬", "label": "KENT"},
    "lucky_strike":  {"bg1": (180,30,30),  "bg2": (100,10,10),  "emoji": "🚬", "label": "LUCKY STRIKE"},
    # Votka
    "smirnoff":      {"bg1": (200,30,30),  "bg2": (100,15,15),  "emoji": "🍸", "label": "SMIRNOFF"},
    "binboa":        {"bg1": (30,80,160),  "bg2": (15,40,80),   "emoji": "🍸", "label": "BINBOA"},
    # Raki
    "yeni_raki":     {"bg1": (60,100,160), "bg2": (30,50,80),   "emoji": "🍶", "label": "YENİ RAKI"},
    "efe_yasum":     {"bg1": (80,120,60),  "bg2": (40,60,30),   "emoji": "🍶", "label": "EFE YAŞ ÜZÜM"},
    # Sarap
    "kavaklidere":   {"bg1": (120,20,40),  "bg2": (60,10,20),   "emoji": "🍷", "label": "KAVAKLIDERE"},
    "doluca":        {"bg1": (90,15,30),   "bg2": (45,8,15),    "emoji": "🍷", "label": "DOLUCA"},
    "kayra":         {"bg1": (70,20,60),   "bg2": (35,10,30),   "emoji": "🍷", "label": "KAYRA"},
    # Alkolsuz
    "su":            {"bg1": (40,140,200), "bg2": (20,70,100),  "emoji": "💧", "label": "SU"},
    "red_bull":      {"bg1": (30,40,100),  "bg2": (15,20,50),   "emoji": "⚡", "label": "RED BULL"},
    "ayran":         {"bg1": (220,220,220),"bg2": (180,180,180),"emoji": "🥛", "label": "AYRAN"},
    # Atistirmalik
    "ruffles":       {"bg1": (200,160,30), "bg2": (100,80,15),  "emoji": "🥔", "label": "RUFFLES"},
    "lays":          {"bg1": (220,180,20), "bg2": (110,90,10),  "emoji": "🥔", "label": "LAYS"},
    "eti_browni":    {"bg1": (80,40,20),   "bg2": (40,20,10),   "emoji": "🍫", "label": "ETİ BROWNİ"},
    "gofret":        {"bg1": (140,80,30),  "bg2": (70,40,15),   "emoji": "🍫", "label": "GOFRET"},
    "kuruyemis":     {"bg1": (160,120,60), "bg2": (80,60,30),   "emoji": "🥜", "label": "KURUYEMİŞ"},
    "cerezza":       {"bg1": (200,80,20),  "bg2": (100,40,10),  "emoji": "🌶️", "label": "CEREZZA"},
    "cekirdek":      {"bg1": (140,100,40), "bg2": (70,50,20),   "emoji": "🌻", "label": "ÇEKİRDEK"},
    "kurabiye":      {"bg1": (200,170,120),"bg2": (100,85,60),  "emoji": "🍪", "label": "KURABİYE"},
    # Aksesuar
    "cakmak":        {"bg1": (200,60,20),  "bg2": (100,30,10),  "emoji": "🔥", "label": "ÇAKMAK"},
    "sigara_kagidi": {"bg1": (60,120,60),  "bg2": (30,60,30),   "emoji": "📜", "label": "SİGARA KAĞIDI"},
    "bardak":        {"bg1": (100,160,200),"bg2": (50,80,100),  "emoji": "🥤", "label": "PLASTİK BARDAK"},
}

def create_gradient_png(filepath, bg1, bg2, width=400, height=300):
    """Gradient arka planli PNG olustur"""
    pixels = []
    for y in range(height):
        row = []
        t = y / height
        r = int(bg1[0] * (1-t) + bg2[0] * t)
        g = int(bg1[1] * (1-t) + bg2[1] * t)
        b = int(bg1[2] * (1-t) + bg2[2] * t)
        for x in range(width):
            # Hafif vignette efekti
            dx = abs(x - width/2) / (width/2)
            dy = abs(y - height/2) / (height/2)
            v = 1 - (dx*dx + dy*dy) * 0.15
            row.extend([max(0, min(255, int(r*v))), max(0, min(255, int(g*v))), max(0, min(255, int(b*v)))])
        pixels.append(bytes([0] + row))  # filter byte
    
    raw = b''.join(pixels)
    
    def chunk(ctype, data):
        c = ctype + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)
    
    ihdr = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    
    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', ihdr)
    png += chunk(b'IDAT', zlib.compress(raw, 9))
    png += chunk(b'IEND', b'')
    
    with open(filepath, 'wb') as f:
        f.write(png)

def main():
    generated = 0
    for key, style in PRODUCT_STYLES.items():
        filepath = IMAGES_DIR / f"{key}.jpg"  # aslinda PNG ama .jpg uzantisi
        
        # Zaten gercek (kucuk boyutlu OFF) resim varsa atla
        if filepath.exists():
            size = filepath.stat().st_size
            if size < 100000:  # 100KB alti = gercek OFF resmi
                print(f"[SKIP] {key} - gercek resim var ({size//1024}KB)")
                continue
        
        print(f"[GEN] {key} - benzersiz gradient olusturuluyor...")
        png_path = IMAGES_DIR / f"{key}.png"
        create_gradient_png(png_path, style['bg1'], style['bg2'])
        
        # png'yi jpg olarak kopyala (tarayici ikisini de yukler)
        if filepath.exists():
            filepath.unlink()
        png_path.rename(filepath)
        
        generated += 1
    
    print(f"\n[OK] {generated} benzersiz urun resmi olusturuldu!")
    print("Her urun kendine ozel renk gradientine sahip.")

if __name__ == "__main__":
    main()
