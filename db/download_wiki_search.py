"""
Kalan 11 resim icin dogrudan Wikimedia API resim aramasi yapar ve ilk mantikli sonucu indirir.
"""
import os, json, time, urllib.request, urllib.parse, ssl
from pathlib import Path

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"

def search_wikimedia_image(query_text):
    q = urllib.parse.quote(query_text)
    # Search for files in the Image namespace (namespace 6)
    url = f"https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=filetype:bitmap|drawing%20{q}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&format=json"
    req = urllib.request.Request(url, headers={'User-Agent': 'TekelBayiApp/1.0 (admin@example.com)'})
    try:
        with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
            data = json.loads(resp.read())
            pages = data.get('query', {}).get('pages', {})
            for page_id, page in pages.items():
                if page_id != "-1" and 'imageinfo' in page:
                    return page['imageinfo'][0]['url']
    except Exception as e:
        print(f"    API Hatasi ({query_text}): {e}")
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
        print(f"    Indirme Hatasi: {e}")
        return False

QUERIES = {
    "yeni_raki": "yeni raki",
    "efe_yasum": "efe raki",
    "kayra": "wine bottle red",
    "su": "plastic water bottle",
    "red_bull": "red bull energy drink can",
    "cerezza": "corn snack",
    "kurabiye": "chocolate chip cookies",
    "sigara_kagidi": "rolling paper pack",
    "bardak": "plastic cup stack",
    "kent": "kent cigarettes",
    "lucky_strike": "lucky strike pack",
}

def main():
    success = 0
    failed = []
    
    for key, q_text in QUERIES.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        
        if fp.exists() and fp.stat().st_size < 400000 and fp.stat().st_size > 1000:
            print(f"[SKIP] {key} zaten var ({fp.stat().st_size//1024}KB)")
            success += 1
            continue
            
        print(f"[>] Araştırılıyor: {key} ('{q_text}')")
        url = search_wikimedia_image(q_text)
        
        if url:
            print(f"    Bulundu: {url[:70]}...")
            if download(url, fp):
                print(f"    [OK] Indirildi! ({fp.stat().st_size//1024}KB)")
                success += 1
            else:
                failed.append(key)
        else:
            print(f"    [MISS] URL bulunamadi")
            failed.append(key)
        
        time.sleep(1.5)
        
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(QUERIES)} resim basariyla indirildi.")
    if failed:
        print(f"[MISS] {', '.join(failed)}")

if __name__ == "__main__":
    main()
