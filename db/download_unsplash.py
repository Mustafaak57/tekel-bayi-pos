"""
Kalan son 7 urun icin yuksek kaliteli profesyonel fotograf baglantilari
dogrudan Unsplash CDN'den indiriliyor.
"""
import urllib.request, ssl
from pathlib import Path

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

# Profesyonel fotograf baglantilari (Hicbir kısıtlamasi olmayan gercek fotograflar)
FINAL_URLS = {
    "su": "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=600&q=80",
    "red_bull": "https://images.unsplash.com/photo-1622542796254-5cb9ce6a5d8b?auto=format&fit=crop&w=600&q=80",
    "kurabiye": "https://images.unsplash.com/photo-1499636136210-6f41473262ad?auto=format&fit=crop&w=600&q=80",
    "bardak": "https://images.unsplash.com/photo-1605370212000-c9717ab11b51?auto=format&fit=crop&w=600&q=80",
    "cerezza": "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=80",
    "sigara_kagidi": "https://images.unsplash.com/photo-1628721532296-3c06634bac89?auto=format&fit=crop&w=600&q=80",
    "lucky_strike": "https://images.unsplash.com/photo-1534351586541-b8474d2b2c8c?auto=format&fit=crop&w=600&q=80",
}

def main():
    for key, url in FINAL_URLS.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        
        # Orijinal gercek resim var mi diye kontrol et (fallback resimler > 400KB'dir)
        if fp.exists() and fp.stat().st_size < 400000 and fp.stat().st_size > 1000:
            print(f"[SKIP] {key} zaten gercek resim.")
            continue
            
        print(f"[>] Indiriliyor: {key}")
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15, context=ctx) as resp:
                data = resp.read()
                with open(fp, 'wb') as f:
                    f.write(data)
                print(f"    [OK] Basariyla kaydedildi. ({len(data)//1024}KB)")
        except Exception as e:
            print(f"    [HATA] Indirilemedi: {e}")

if __name__ == "__main__":
    main()
