"""
Sadece buyuk boyutlu (kategori fallback) resimleri silip
Open Food Facts'ten gercek urun resimleri indirir.
Kucuk boyutlu (gercek) resimlere dokunmaz.
"""
import os, json, time, urllib.request, urllib.parse, ssl, shutil
from pathlib import Path

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

def download(url, path):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'TekelBayiPOS/1.0 (stok-takip)'})
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            data = resp.read()
            if len(data) < 500:
                return False
            with open(path, 'wb') as f:
                f.write(data)
            return True
    except Exception as e:
        print(f"    HATA: {e}")
        return False

def search_off(query):
    try:
        q = urllib.parse.quote(query)
        url = f"https://world.openfoodfacts.org/cgi/search.pl?search_terms={q}&search_simple=1&action=process&json=1&page_size=5"
        req = urllib.request.Request(url, headers={'User-Agent': 'TekelBayiPOS/1.0'})
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            data = json.loads(resp.read())
            for p in data.get('products', []):
                img = p.get('image_front_url') or p.get('image_url')
                if img and 'openfoodfacts' in img:
                    return img
    except Exception as e:
        print(f"    OFF: {e}")
    return None

# Sadece hala gercek resmi OLMAYAN urunler
NEEDS_REAL = {
    "smirnoff":      ["Smirnoff vodka", "Smirnoff Red Label vodka"],
    "binboa":        ["Binboa vodka Turkey", "Binboa votka"],
    "yeni_raki":     ["Yeni Raki anise Turkish", "Yeni Rakı"],
    "efe_yasum":     ["Efe raki grape", "Efe yaş üzüm rakı anise spirit"],
    "kavaklidere":   ["Kavaklidere wine Turkey", "Kavaklıdere Angora"],
    "doluca":        ["Doluca wine Turkey", "Doluca Özel Kav red wine"],
    "kayra":         ["Kayra wine", "Kayra Vintage red wine Turkey"],
    "su":            ["Erikli water bottle Turkey", "Damla su pet şişe 500ml"],
    "red_bull":      ["Red Bull energy drink can", "Red Bull 250ml"],
    "ayran":         ["Sutas Ayran Turkish drink", "Ayran yogurt drink"],
    "ruffles":       ["Ruffles Original potato chips", "Ruffles cips"],
    "lays":          ["Lays Classic chips", "Lays potato chips crisps"],
    "eti_browni":    ["Eti Browni cake", "Eti Browni chocolate"],
    "gofret":        ["Ulker chocolate wafer", "Eti Hosbes chocolate"],
    "kuruyemis":     ["mixed nuts snack pack", "roasted mixed nuts"],
    "cerezza":       ["Ulker Cerezza", "Cerezza corn chips snack"],
    "cekirdek":      ["Tadim sunflower seeds", "sunflower seed snack roasted"],
    "kurabiye":      ["Eti Cin cookies", "Ulker cookies biscuit"],
    "cakmak":        ["BIC lighter disposable", "Bic lighter classic"],
    "sigara_kagidi": ["OCB rolling papers", "Rizla rolling paper"],
    "bardak":        ["disposable plastic cups", "Solo plastic cup"],
    "kent":          ["Kent cigarettes pack", "Kent D-Range Blue"],
    "lucky_strike":  ["Lucky Strike cigarettes", "Lucky Strike Blue pack"],
}

def main():
    # Once buyuk fallback dosyalarini sil (100KB ustu = fallback)
    for key in NEEDS_REAL:
        fp = IMAGES_DIR / f"{key}.jpg"
        if fp.exists() and fp.stat().st_size > 100000:
            fp.unlink()
            print(f"[DEL] {key} fallback silindi")

    success = 0
    still_missing = []
    
    for key, searches in NEEDS_REAL.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        if fp.exists() and fp.stat().st_size > 500:
            print(f"[OK] {key} zaten gercek resim var")
            success += 1
            continue
        
        found = False
        for query in searches:
            print(f"[>] {key}: '{query}'...")
            img_url = search_off(query)
            if img_url:
                print(f"    Bulundu! Indiriliyor...")
                if download(img_url, fp):
                    print(f"    [OK] {key} indirildi!")
                    success += 1
                    found = True
                    break
            time.sleep(1)  # rate limit icin bekle
        
        if not found:
            still_missing.append(key)
            print(f"    [MISS] {key} bulunamadi")
        
        time.sleep(0.5)
    
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(NEEDS_REAL)} urun gercek resim indirildi")
    if still_missing:
        print(f"[MISS] Eksik: {', '.join(still_missing)}")

if __name__ == "__main__":
    main()
