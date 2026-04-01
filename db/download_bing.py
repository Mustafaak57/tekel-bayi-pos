"""
Kalan 7 gercek urun resmi icin Bing Images uzerinden indirme saglar.
"""
import os, time, shutil
from pathlib import Path
from bing_image_downloader import downloader

IMAGES_DIR = Path(__file__).resolve().parent.parent / "tekel-bayi-ui" / "public" / "images" / "products"
TEMP_DIR = Path(__file__).resolve().parent / "bing_temp"

QUERIES = {
    "su": "erikli su sisesi 500ml",
    "red_bull": "red bull energy drink can 250ml",
    "cerezza": "ulker cerezza cips",
    "kurabiye": "eti cin kurabiye",
    "sigara_kagidi": "ocb rolling paper",
    "bardak": "plastik bardak paketi",
    "lucky_strike": "lucky strike blue cigarette pack",
}

def main():
    success = 0
    failed = []
    
    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR)
        
    for key, q_text in QUERIES.items():
        fp = IMAGES_DIR / f"{key}.jpg"
        
        if fp.exists() and fp.stat().st_size < 400000 and fp.stat().st_size > 1000:
            print(f"[SKIP] {key} zaten var")
            success += 1
            continue
            
        print(f"[>] Araştırılıyor: {key} ('{q_text}')")
        
        try:
            downloader.download(q_text, limit=1, output_dir=str(TEMP_DIR), adult_filter_off=False, force_replace=False, timeout=10, verbose=False)
            
            # Bulunan resmi bul
            dl_dir = TEMP_DIR / q_text
            if dl_dir.exists():
                images = list(dl_dir.glob("*.[jJ][pP][gG]")) + list(dl_dir.glob("*.[pP][nN][gG]"))
                if images:
                    img_file = images[0]
                    # public klasorune tasi
                    shutil.copy(img_file, fp)
                    print(f"    [OK] Indirildi! ({fp.stat().st_size//1024}KB)")
                    success += 1
                else:
                    failed.append(key)
                    print("    [MISS] Klasorde resim bulunamadi")
            else:
                failed.append(key)
                print("    [MISS] Bing downloader indiremedi")
                
        except Exception as e:
            print(f"    HATA ({key}): {e}")
            failed.append(key)
            
        time.sleep(1.5)
        
    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR)
        
    print(f"\n{'='*50}")
    print(f"[SONUC] {success}/{len(QUERIES)} resim basariyla indirildi.")
    if failed:
        print(f"[MISS] {', '.join(failed)}")

if __name__ == "__main__":
    main()
