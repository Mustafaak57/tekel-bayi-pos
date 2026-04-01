"""
Urun resimlerini internetten indirir ve public/images/ altina kaydeder.
Her urun icin oncelikle Open Food Facts'ten, bulamazsa alternatif kaynaklardan ceker.
"""
import os, json, time, urllib.request, urllib.parse, ssl
from pathlib import Path

# SSL sertifika sorunlarini atla
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"
IMAGES_DIR.mkdir(parents=True, exist_ok=True)

def download(url, path):
    """URL den dosya indir"""
    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'TekelBayiPOS/1.0 (tekel-bayi-stok-takip)'
        })
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            data = resp.read()
            if len(data) < 500:  # cok kucuk = hata sayfasi
                return False
            with open(path, 'wb') as f:
                f.write(data)
            return True
    except Exception as e:
        print(f"  [HATA] {e}")
        return False

def search_openfoodfacts(query):
    """Open Food Facts'te urun ara, resim URL dondur"""
    try:
        q = urllib.parse.quote(query)
        url = f"https://world.openfoodfacts.org/cgi/search.pl?search_terms={q}&search_simple=1&action=process&json=1&page_size=3"
        req = urllib.request.Request(url, headers={'User-Agent': 'TekelBayiPOS/1.0'})
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            data = json.loads(resp.read())
            for p in data.get('products', []):
                img = p.get('image_front_url') or p.get('image_url')
                if img and len(img) > 10:
                    return img
    except Exception as e:
        print(f"  [OFF hata] {e}")
    return None

# Her urun icin arama termleri - daha spesifik arama icin
PRODUCTS = {
    # BIRA
    "efes_pilsen":       {"search": "Efes Pilsen beer", "alt_search": "Efes Pilsen bira"},
    "tuborg_gold":       {"search": "Tuborg Gold beer", "alt_search": "Tuborg Gold bira"},
    "bomonti":           {"search": "Bomonti beer", "alt_search": "Bomonti Filtresiz bira"},
    "carlsberg":         {"search": "Carlsberg beer bottle", "alt_search": "Carlsberg bira"},
    "miller":            {"search": "Miller beer", "alt_search": "Miller bira"},
    "becks":             {"search": "Becks beer", "alt_search": "Beck's bira"},
    # SIGARA
    "marlboro_red":      {"search": "Marlboro Red cigarettes", "alt_search": "Marlboro Red sigara"},
    "marlboro_blue":     {"search": "Marlboro Touch Blue", "alt_search": "Marlboro Touch"},
    "parliament":        {"search": "Parliament Night Blue cigarettes", "alt_search": "Parliament sigara"},
    "winston":           {"search": "Winston Blue cigarettes", "alt_search": "Winston sigara"},
    "camel":             {"search": "Camel cigarettes", "alt_search": "Camel sigara"},
    "kent":              {"search": "Kent cigarettes", "alt_search": "Kent sigara"},
    "lucky_strike":      {"search": "Lucky Strike Blue cigarettes", "alt_search": "Lucky Strike"},
    # VISKI
    "chivas":            {"search": "Chivas Regal 12 whisky", "alt_search": "Chivas Regal"},
    "jack_daniels":      {"search": "Jack Daniels whiskey", "alt_search": "Jack Daniel's"},
    "johnnie_walker":    {"search": "Johnnie Walker Black Label", "alt_search": "Johnnie Walker"},
    "ballantines":       {"search": "Ballantines whisky", "alt_search": "Ballantine's Finest"},
    # VOTKA
    "absolut":           {"search": "Absolut Vodka", "alt_search": "Absolut vodka bottle"},
    "smirnoff":          {"search": "Smirnoff Red vodka", "alt_search": "Smirnoff vodka"},
    "gilbeys":           {"search": "Gilbey's vodka", "alt_search": "Gilbey's gin"},
    "binboa":            {"search": "Binboa vodka", "alt_search": "Binboa votka"},
    # RAKI
    "yeni_raki":         {"search": "Yeni Raki Turkish", "alt_search": "Yeni Rakı"},
    "tekirdag":          {"search": "Tekirdag Raki", "alt_search": "Tekirdağ Rakı"},
    "efe_yasum":         {"search": "Efe Yas Uzum Raki", "alt_search": "Efe Yaş Üzüm"},
    # SARAP
    "kavaklidere":       {"search": "Kavaklidere Angora wine", "alt_search": "Kavaklıdere şarap"},
    "doluca":            {"search": "Doluca wine", "alt_search": "Doluca Özel Kav"},
    "kayra":             {"search": "Kayra wine Turkey", "alt_search": "Kayra vintage"},
    # ALKOLSUZ
    "su":                {"search": "Erikli water bottle", "alt_search": "water bottle"},
    "coca_cola":         {"search": "Coca Cola 330ml can", "alt_search": "Coca Cola"},
    "fanta":             {"search": "Fanta orange 330ml", "alt_search": "Fanta portakal"},
    "sprite":            {"search": "Sprite 330ml", "alt_search": "Sprite lemon"},
    "red_bull":          {"search": "Red Bull energy drink", "alt_search": "Red Bull"},
    "monster":           {"search": "Monster Energy drink", "alt_search": "Monster Energy"},
    "beypazari":         {"search": "Beypazari mineral water", "alt_search": "Beypazarı maden suyu"},
    "ayran":             {"search": "Ayran Turkish yogurt drink", "alt_search": "Ayran Sutas"},
    "ice_tea":           {"search": "Lipton Ice Tea peach", "alt_search": "Ice Tea şeftali"},
    # ATISTIRMALIK
    "ruffles":           {"search": "Ruffles Original chips", "alt_search": "Ruffles cips"},
    "doritos":           {"search": "Doritos Taco chips", "alt_search": "Doritos cips"},
    "lays":              {"search": "Lays chips", "alt_search": "Lays cips fırından"},
    "eti_browni":        {"search": "Eti Browni chocolate cake", "alt_search": "Eti Browni"},
    "albeni":            {"search": "Ulker Albeni chocolate", "alt_search": "Albeni"},
    "gofret":            {"search": "Eti Gong chocolate wafer", "alt_search": "çikolatalı gofret"},
    "kuruyemis":         {"search": "mixed nuts", "alt_search": "karışık kuruyemiş"},
    "cerezza":           {"search": "Ulker Cerezza chips", "alt_search": "Cerezza"},
    "cekirdek":          {"search": "sunflower seeds snack", "alt_search": "çekirdek"},
    "kurabiye":          {"search": "Eti Cin cookies", "alt_search": "kurabiye"},
    # AKSESUAR
    "cakmak":            {"search": "BIC lighter", "alt_search": "çakmak"},
    "sigara_kagidi":     {"search": "Rizla rolling papers", "alt_search": "sigara kağıdı"},
    "buz":               {"search": "ice cubes bag", "alt_search": "buz küpü"},
    "bardak":            {"search": "plastic cups disposable", "alt_search": "plastik bardak"},
}

def main():
    print(f"[*] {len(PRODUCTS)} urun icin resim indiriliyor...")
    print(f"[*] Hedef klasor: {IMAGES_DIR}")
    
    success = 0
    failed = []
    
    for key, info in PRODUCTS.items():
        filepath = IMAGES_DIR / f"{key}.jpg"
        
        if filepath.exists() and filepath.stat().st_size > 1000:
            print(f"[OK] {key} - zaten var, atlaniyor")
            success += 1
            continue
        
        print(f"[>] {key} araniyor: '{info['search']}'...")
        
        # 1. Open Food Facts'te ara
        img_url = search_openfoodfacts(info['search'])
        if not img_url:
            img_url = search_openfoodfacts(info.get('alt_search', info['search']))
        
        if img_url:
            print(f"  [OFF] Bulundu: {img_url[:60]}...")
            if download(img_url, filepath):
                print(f"  [OK] Indirildi!")
                success += 1
                time.sleep(0.5)
                continue
        
        failed.append(key)
        print(f"  [!] Bulunamadi - kategori resmi kullanilacak")
        time.sleep(0.3)
    
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(PRODUCTS)} urun resmi indirildi")
    if failed:
        print(f"[!] Bulunamayanlar: {', '.join(failed)}")
    
    # Bulunamayan urunler icin kategori resimlerini kopyala
    cat_map = {
        "efes_pilsen": "bira", "tuborg_gold": "bira", "bomonti": "bira", "carlsberg": "bira",
        "miller": "bira", "becks": "bira",
        "marlboro_red": "sigara", "marlboro_blue": "sigara", "parliament": "sigara",
        "winston": "sigara", "camel": "sigara", "kent": "sigara", "lucky_strike": "sigara",
        "chivas": "viski", "jack_daniels": "viski", "johnnie_walker": "viski", "ballantines": "viski",
        "absolut": "votka", "smirnoff": "votka", "gilbeys": "votka", "binboa": "votka",
        "yeni_raki": "raki", "tekirdag": "raki", "efe_yasum": "raki",
        "kavaklidere": "sarap", "doluca": "sarap", "kayra": "sarap",
        "su": "alkolsuz", "coca_cola": "alkolsuz", "fanta": "alkolsuz", "sprite": "alkolsuz",
        "red_bull": "alkolsuz", "monster": "alkolsuz", "beypazari": "alkolsuz",
        "ayran": "alkolsuz", "ice_tea": "alkolsuz",
        "ruffles": "atistirmalik", "doritos": "atistirmalik", "lays": "atistirmalik",
        "eti_browni": "atistirmalik", "albeni": "atistirmalik", "gofret": "atistirmalik",
        "kuruyemis": "atistirmalik", "cerezza": "atistirmalik", "cekirdek": "atistirmalik",
        "kurabiye": "atistirmalik",
        "cakmak": "aksesuar", "sigara_kagidi": "aksesuar", "buz": "aksesuar", "bardak": "aksesuar",
    }
    
    parent_images = IMAGES_DIR.parent
    for key in failed:
        cat = cat_map.get(key)
        if cat:
            cat_img = parent_images / f"{cat}.png"
            target = IMAGES_DIR / f"{key}.jpg"
            if cat_img.exists() and not target.exists():
                import shutil
                shutil.copy2(cat_img, target)
                print(f"  [FALLBACK] {key} -> {cat}.png kopyalandi")

if __name__ == "__main__":
    main()
