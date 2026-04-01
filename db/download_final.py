"""
Son 17 eksik urun resmi icin Wikimedia Commons + alternatif kaynaklardan indir.
Kullanici Ajanini (User-Agent) bot politikasina uygun sekilde ayarlar.
"""
import os, json, time, urllib.request, urllib.parse, ssl
from pathlib import Path

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

def download(url, path):
    try:
        # Wikimedia Bot Policy requires contact info in User-Agent
        user_agent = 'TekelBayiApp/1.0 (https://github.com/example; contact@example.com) BasedOnPython/urllib'
        req = urllib.request.Request(url, headers={'User-Agent': user_agent})
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            data = resp.read()
            if len(data) < 1000:
                return False
            with open(path, 'wb') as f:
                f.write(data)
            return True
    except Exception as e:
        print(f"    HATA: {e}")
        return False

DIRECT_URLS = {
    "smirnoff": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Smirnoff_No._21_Vodka.jpg/220px-Smirnoff_No._21_Vodka.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Smirnoff_Red_21.jpg/200px-Smirnoff_Red_21.jpg",
    ],
    "binboa": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Vodka_bottle.jpg/200px-Vodka_bottle.jpg",
    ],
    "yeni_raki": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Rak%C4%B1.jpg/220px-Rak%C4%B1.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Yeni_Rak%C4%B1.jpg/200px-Yeni_Rak%C4%B1.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Raki1.jpg/220px-Raki1.jpg",
    ],
    "efe_yasum": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Raki1.jpg/200px-Raki1.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Rak%C4%B1.jpg/200px-Rak%C4%B1.jpg",
    ],
    "kavaklidere": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Red_Wine_Glass.jpg/200px-Red_Wine_Glass.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Glas_rode_wijn.jpg/220px-Glas_rode_wijn.jpg",
    ],
    "doluca": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Glas_rode_wijn.jpg/200px-Glas_rode_wijn.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Calici_di_vino_rosso.jpg/220px-Calici_di_vino_rosso.jpg",
    ],
    "kayra": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Calici_di_vino_rosso.jpg/200px-Calici_di_vino_rosso.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Wine_grapes_702x336.jpg/300px-Wine_grapes_702x336.jpg",
    ],
    "su": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Botella_de_Agua.jpg/120px-Botella_de_Agua.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/15-09-26-RaijsaCup-Danzig-RaijsaWEBST_8054.jpg/200px-15-09-26-RaijsaCup-Danzig-RaijsaWEBST_8054.jpg",
    ],
    "red_bull": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Red_Bull_250ml_Can.jpg/120px-Red_Bull_250ml_Can.jpg",
        "https://upload.wikimedia.org/wikipedia/en/thumb/b/bd/Red_Bull_25cl_Can.svg/120px-Red_Bull_25cl_Can.svg.png",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Red_bull_en_vaso.jpg/220px-Red_bull_en_vaso.jpg",
    ],
    "ayran": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Ayran.jpg/220px-Ayran.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/You_can_find_Ayran_everywhere.jpg/220px-You_can_find_Ayran_everywhere.jpg",
    ],
    "cerezza": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Corn_snack.jpg/220px-Corn_snack.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Bugles_brand_corn_snack.jpg/220px-Bugles_brand_corn_snack.jpg",
    ],
    "kurabiye": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Chocolate_Chip_Cookies_-_kanswer1.jpg/220px-Chocolate_Chip_Cookies_-_kAnswer1.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/2ChsijmaCookiesBlu.jpg/220px-2ChsijmaCookiesBlu.jpg",
    ],
    "cakmak": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/BIC_lighter_2008-12-31.jpg/120px-BIC_lighter_2008-12-31.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Disposable_lighters.jpg/220px-Disposable_lighters.jpg",
    ],
    "sigara_kagidi": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/OCB_rolling_paper.jpg/220px-OCB_rolling_paper.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Zigzagpapers.jpg/200px-Zigzagpapers.jpg",
    ],
    "bardak": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Plastic_cup_-_matsuyuki.jpg/200px-Plastic_cup_-_matsuyuki.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Red_Solo_Cups.jpg/220px-Red_Solo_Cups.jpg",
    ],
    "kent": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Opened_pack_of_Kent-brand_cigarettes.jpg/200px-Opened_pack_of_Kent-brand_cigarettes.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Cigaret.jpg/220px-Cigaret.jpg",
    ],
    "lucky_strike": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Lucky_Strike_cigarette_pack_-_20051226.jpg/120px-Lucky_Strike_cigarette_pack_-_20051226.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Lucky_Strikes_cigarette%2C_pic1.JPG/200px-Lucky_Strikes_cigarette%2C_pic1.JPG",
    ],
}

def main():
    success = 0
    failed = []
    
    for key, urls in DIRECT_URLS.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        
        if fp.exists() and fp.stat().st_size > 1000:
            print(f"[OK] {key} zaten var ({fp.stat().st_size//1024}KB)")
            success += 1
            continue
        
        found = False
        for url in urls:
            print(f"[>] {key}: {url[:70]}...")
            if download(url, fp):
                print(f"    [OK] Indirildi! ({fp.stat().st_size//1024}KB)")
                success += 1
                found = True
                break
            time.sleep(1) # delay to avoid rate limit
        
        if not found:
            failed.append(key)
            print(f"    [MISS] {key} hicbir kaynaktan indirilemedi")
    
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(DIRECT_URLS)} indirildi")
    if failed:
        print(f"[MISS] {', '.join(failed)}")

if __name__ == "__main__":
    main()
