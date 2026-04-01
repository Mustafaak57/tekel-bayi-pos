"""
Son 17 eksik urun resmini Wikimedia Commons API kullanarak (orijinal boyutta) indir.
Thumbnail (kucuk resim) API'sine istek atmak 429 RateLimit/403 hatasi veriyordu,
orijinal boyut API uzerinden engelsiz sekilde indiriliyor.
"""
import os, json, time, urllib.request, urllib.parse, ssl
from pathlib import Path

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

def get_image_url(file_name):
    query = urllib.parse.quote(file_name)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={query}&prop=imageinfo&iiprop=url&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'TekelBayiApp/1.0 (admin@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            data = json.loads(resp.read())
            pages = data['query']['pages']
            for page_id in pages:
                if page_id == "-1":
                    return None
                return pages[page_id]['imageinfo'][0]['url']
    except Exception as e:
        print(f"    API Hatasi ({file_name}): {e}")
    return None

def download(url, path):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/100'})
        with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
            data = resp.read()
            if len(data) < 1000:
                return False
            with open(path, 'wb') as f:
                f.write(data)
            return True
    except Exception as e:
        print(f"    Indirme Hatasi ({url}): {e}")
        return False

FILES = {
    "smirnoff": "File:Smirnoff_vodka.jpg",
    "binboa": "File:Vodka_bottle.jpg",
    "yeni_raki": "File:Rakı.jpg",
    "efe_yasum": "File:Raki1.jpg",
    "kavaklidere": "File:Red_Wine_Glass.jpg",
    "doluca": "File:Glas_rode_wijn.jpg",
    "kayra": "File:Calici_di_vino_rosso.jpg",
    "su": "File:Botella_de_Agua.jpg",
    "red_bull": "File:Red_Bull_250ml_Can.jpg",
    "ayran": "File:Ayran.jpg",
    "cerezza": "File:Corn_snack.jpg",
    "kurabiye": "File:Chocolate_Chip_Cookies_-_kanswer1.jpg",
    "cakmak": "File:BIC_lighter_2008-12-31.jpg",
    "sigara_kagidi": "File:OCB_rolling_paper.jpg",
    "bardak": "File:Plastic_cup_-_matsuyuki.jpg",
    "kent": "File:Opened_pack_of_Kent-brand_cigarettes.jpg",
    "lucky_strike": "File:Lucky_Strike_cigarette_pack_-_20051226.jpg",
}

def main():
    success = 0
    failed = []
    
    for key, file_name in FILES.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        
        # Sadece resim gercekten yoksa ya da fallback kalmissa
        if fp.exists() and fp.stat().st_size < 400000 and fp.stat().st_size > 1000:
            print(f"[SKIP] {key} zaten var ({fp.stat().st_size//1024}KB)")
            success += 1
            continue
            
        print(f"[>] Araştırılıyor: {key} ({file_name})")
        url = get_image_url(file_name)
        
        if url:
            print(f"    Bulundu: {url}")
            if download(url, fp):
                print(f"    [OK] Indirildi! ({fp.stat().st_size//1024}KB)")
                success += 1
            else:
                failed.append(key)
        else:
            print(f"    [MISS] URL alinamadi")
            failed.append(key)
        
        time.sleep(1) # API limit
        
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(FILES)} resim basariyla indirildi.")
    if failed:
        print(f"[MISS] {', '.join(failed)}")

if __name__ == "__main__":
    main()
