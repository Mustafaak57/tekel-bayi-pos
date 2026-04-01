"""
Eksik son 17 urun resmini DuckDuckGo Image Search uzerinden indir.
Cok gercekci ve tam eslesen gorselleri bulmak icin kullanilir.
"""
import os, time, urllib.request, ssl
from pathlib import Path
from duckduckgo_search import DDGS

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

def download(url, path):
    try:
        user_agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        req = urllib.request.Request(url, headers={'User-Agent': user_agent})
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            data = resp.read()
            if len(data) < 2000:  # En az 2KB olsun
                return False
            with open(path, 'wb') as f:
                f.write(data)
            return True
    except Exception as e:
        print(f"    HATA ({url[:30]}...): {e}")
        return False

# Tam neticelere ulasmak icin kesin arama terimleri
SEARCH_QUERIES = {
    "smirnoff":      "smirnoff red label vodka bottle 70cl isolated white background",
    "binboa":        "binboa vodka bottle turkey isolated white background",
    "yeni_raki":     "yeni raki 70cl sisesi",
    "efe_yasum":     "efe yas uzum raki 70cl bottle",
    "kavaklidere":   "kavaklidere angora red wine bottle Turkey",
    "doluca":        "doluca ozel kav red wine bottle",
    "kayra":         "kayra vintage wine bottle",
    "su":            "erikli su sisesi 500ml",
    "red_bull":      "red bull energy drink can 250ml isolated",
    "ayran":         "sutas ayran 200ml",
    "cerezza":       "ulker cerezza peynirli cips",
    "kurabiye":      "eti cin kurabiye",
    "cakmak":        "bic red lighter isolated white background",
    "sigara_kagidi": "ocb rolling papers premium",
    "bardak":        "plastik bardak paketi",
    "kent":          "kent d-range blue sigara paketi",
    "lucky_strike":  "lucky strike blue cigarette pack",
}

def main():
    success = 0
    failed = []
    
    with DDGS() as ddgs:
        for key, query in SEARCH_QUERIES.items():
            fp = IMAGES_DIR / f"{key}.jpg"
            
            # Sadece gercekten resim yoksa VEYA fallback kalmissa(dosya boyutu >=400KB ise)
            if fp.exists() and fp.stat().st_size < 400000 and fp.stat().st_size > 1000:
                print(f"[SKIP] {key} zaten gercek resim: {fp.stat().st_size//1024}KB")
                success += 1
                continue
            
            print(f"[>] Araştırılıyor ({key}): '{query}'")
            
            try:
                # Maksimum 5 sonuc cekip en iyisini dener
                results = list(ddgs.images(query, max_results=5))
                found = False
                
                for res in results:
                    img_url = res.get("image")
                    if not img_url:
                        continue
                    print(f"    Indiriliyor: {img_url[:60]}...")
                    if download(img_url, fp):
                        print(f"    [OK] {key} basariyla indirildi! ({fp.stat().st_size//1024}KB)")
                        success += 1
                        found = True
                        break
                
                if not found:
                    failed.append(key)
                    print(f"    [MISS] {key} icin uygun resim bulunamadi/indirilemedi.")
                
            except Exception as e:
                print(f"    ARAMA HATASI: {e}")
                failed.append(key)
                
            time.sleep(2)  # Rate limit
            
    print(f"\n{'='*50}")
    total_needed = len(SEARCH_QUERIES)
    print(f"[SONUC] {success}/{total_needed} resim indirildi.")
    if failed:
        print(f"[MISS] {', '.join(failed)}")

if __name__ == "__main__":
    main()
