from pathlib import Path
import sqlite3, random
from datetime import datetime, timedelta

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "tekel.db"
SCHEMA_PATH = BASE_DIR / "schema.sql"

def init_db():
    if DB_PATH.exists():
        DB_PATH.unlink()
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    with sqlite3.connect(DB_PATH) as conn:
        conn.executescript(schema_sql)
        conn.commit()

def seed_data():
    # Her urunun kendine ozel resmi (Open Food Facts + AI fallback)
    I = "/images/products"
    products = [
        # BIRA
        ("Efes Pilsen 50cl",       "8690000010001", 45.0,  200, "Bira",   f"{I}/efes_pilsen.jpg"),
        ("Tuborg Gold 50cl",       "8690000010002", 48.0,  150, "Bira",   f"{I}/tuborg_gold.jpg"),
        ("Bomonti Filtresiz 50cl", "8690000010003", 52.0,  120, "Bira",   f"{I}/bomonti.jpg"),
        ("Carlsberg 50cl",         "8690000010004", 55.0,   80, "Bira",   f"{I}/carlsberg.jpg"),
        ("Miller 33cl",            "8690000010005", 50.0,   60, "Bira",   f"{I}/miller.jpg"),
        ("Beck's 50cl",            "8690000010006", 58.0,   40, "Bira",   f"{I}/becks.jpg"),
        # SIGARA
        ("Marlboro Red",           "8690000020001", 65.0,  400, "Sigara", f"{I}/marlboro_red.jpg"),
        ("Marlboro Touch Blue",    "8690000020002", 65.0,  350, "Sigara", f"{I}/marlboro_blue.jpg"),
        ("Parliament Night Blue",  "8690000020003", 70.0,  300, "Sigara", f"{I}/parliament.jpg"),
        ("Winston Blue",           "8690000020004", 60.0,  250, "Sigara", f"{I}/winston.jpg"),
        ("Camel Soft",             "8690000020005", 58.0,  200, "Sigara", f"{I}/camel.jpg"),
        ("Kent D-Range",           "8690000020006", 55.0,  180, "Sigara", f"{I}/kent.jpg"),
        ("Lucky Strike Blue",      "8690000020007", 52.0,  150, "Sigara", f"{I}/lucky_strike.jpg"),
        # VISKI
        ("Chivas Regal 12 70cl",   "8690000030001", 850.0,  20, "Viski",  f"{I}/chivas.jpg"),
        ("Jack Daniels 70cl",      "8690000030002", 750.0,  15, "Viski",  f"{I}/jack_daniels.jpg"),
        ("Johnnie Walker Black",   "8690000030003", 900.0,  10, "Viski",  f"{I}/johnnie_walker.jpg"),
        ("Ballantines 70cl",       "8690000030004", 600.0,  18, "Viski",  f"{I}/ballantines.jpg"),
        # VOTKA
        ("Absolut Votka 70cl",     "8690000040001", 550.0,  25, "Votka",  f"{I}/absolut.jpg"),
        ("Smirnoff Red 70cl",      "8690000040002", 500.0,  30, "Votka",  f"{I}/smirnoff.jpg"),
        ("Gilbeys 70cl",           "8690000040003", 400.0,  20, "Votka",  f"{I}/gilbeys.jpg"),
        ("Binboa 70cl",            "8690000040004", 350.0,  22, "Votka",  f"{I}/binboa.jpg"),
        # RAKI
        ("Yeni Raki 70cl",         "8690000050001", 450.0,  35, "Raki",   f"{I}/yeni_raki.jpg"),
        ("Tekirdag Raki 70cl",     "8690000050002", 500.0,  25, "Raki",   f"{I}/tekirdag.jpg"),
        ("Efe Yas Uzum 70cl",      "8690000050003", 480.0,  20, "Raki",   f"{I}/efe_yasum.jpg"),
        # SARAP
        ("Kavaklidere Angora",     "8690000060001", 180.0,  30, "Sarap",  f"{I}/kavaklidere.jpg"),
        ("Doluca Ozel Kav",        "8690000060002", 220.0,  25, "Sarap",  f"{I}/doluca.jpg"),
        ("Kayra Vintage",          "8690000060003", 280.0,  15, "Sarap",  f"{I}/kayra.jpg"),
        # ALKOLSUZ
        ("Su 50cl",                "8690000070001", 5.0,   500, "Alkolsuz", f"{I}/su.jpg"),
        ("Coca Cola 33cl",         "8690000070002", 25.0,  300, "Alkolsuz", f"{I}/coca_cola.jpg"),
        ("Fanta 33cl",             "8690000070003", 25.0,  200, "Alkolsuz", f"{I}/fanta.jpg"),
        ("Sprite 33cl",            "8690000070004", 25.0,  200, "Alkolsuz", f"{I}/sprite.jpg"),
        ("Red Bull 25cl",          "8690000070005", 40.0,  150, "Alkolsuz", f"{I}/red_bull.jpg"),
        ("Monster 50cl",           "8690000070006", 35.0,  100, "Alkolsuz", f"{I}/monster.jpg"),
        ("Beypazari Maden Suyu",   "8690000070007", 8.0,   400, "Alkolsuz", f"{I}/beypazari.jpg"),
        ("Ayran 20cl",             "8690000070008", 10.0,  250, "Alkolsuz", f"{I}/ayran.jpg"),
        ("Ice Tea Seftali",        "8690000070009", 15.0,  180, "Alkolsuz", f"{I}/ice_tea.jpg"),
        # ATISTIRMALIK
        ("Ruffles Originals",      "8690000080001", 35.0,   80, "Atistirmalik", f"{I}/ruffles.jpg"),
        ("Doritos Taco",           "8690000080002", 35.0,   70, "Atistirmalik", f"{I}/doritos.jpg"),
        ("Lays Firindan",          "8690000080003", 30.0,   60, "Atistirmalik", f"{I}/lays.jpg"),
        ("Eti Browni",             "8690000080004", 12.0,  120, "Atistirmalik", f"{I}/eti_browni.jpg"),
        ("Albeni",                 "8690000080005", 10.0,  150, "Atistirmalik", f"{I}/albeni.jpg"),
        ("Cikolatali Gofret",      "8690000080006", 8.0,   200, "Atistirmalik", f"{I}/gofret.jpg"),
        ("Karisik Kuruyemis",      "8690000080007", 60.0,   40, "Atistirmalik", f"{I}/kuruyemis.jpg"),
        ("Cerezza",                "8690000080008", 15.0,   90, "Atistirmalik", f"{I}/cerezza.jpg"),
        ("Cekirdek",               "8690000080009", 12.0,  100, "Atistirmalik", f"{I}/cekirdek.jpg"),
        ("Kurabiye",               "8690000080010", 20.0,   50, "Atistirmalik", f"{I}/kurabiye.jpg"),
        # AKSESUAR
        ("Cakmak",                 "8690000090001", 15.0,  300, "Aksesuar", f"{I}/cakmak.jpg"),
        ("Sigara Kagidi",          "8690000090002", 10.0,  200, "Aksesuar", f"{I}/sigara_kagidi.jpg"),
        ("Buz",                    "8690000090003", 5.0,   100, "Aksesuar", f"{I}/buz.jpg"),
        ("Plastik Bardak 10lu",    "8690000090004", 8.0,   150, "Aksesuar", f"{I}/bardak.jpg"),
    ]

    customers = [
        ("Ahmet Yilmaz",   "05551234567"),
        ("Mehmet Kaya",    "05329876543"),
        ("Ayse Demir",     "05334445566"),
        ("Taksici Ali",    "05051112233"),
        ("Emre Ozcan",     "05421119988"),
        ("Fatma Sahin",    "05367773344"),
        ("Huseyin Celik",  "05449998877"),
        ("Zeynep Arslan",  "05501237890"),
    ]

    expense_categories = ["Kira", "Elektrik", "Su", "Tedarikci", "Personel", "Diger"]

    with sqlite3.connect(DB_PATH) as conn:
        cur = conn.cursor()
        for c in customers:
            cur.execute("INSERT INTO musteriler (ad_soyad, telefon) VALUES (?, ?)", c)
        cur.executemany(
            "INSERT INTO urunler (ad, barkod, fiyat, stok_adet, kategori, resim_url, aktif) VALUES (?, ?, ?, ?, ?, ?, 1)",
            products
        )
        all_products = cur.execute("SELECT id, fiyat, ad FROM urunler").fetchall()
        all_customers = cur.execute("SELECT id FROM musteriler").fetchall()
        fis_counter = 1000
        for day_offset in range(30, -1, -1):
            day = datetime.now() - timedelta(days=day_offset)
            for _ in range(random.randint(30, 80)):
                p = random.choice(all_products)
                adet = random.randint(1, 3)
                toplam = adet * p[1]
                sale_time = day.replace(hour=random.randint(8, 23), minute=random.randint(0, 59), second=random.randint(0, 59))
                rand = random.random()
                if rand > 0.92:
                    odeme = "Veresiye"
                    m_id = random.choice(all_customers)[0]
                    cur.execute("UPDATE musteriler SET aktif_borc = aktif_borc + ? WHERE id = ?", (toplam, m_id))
                elif rand > 0.55:
                    odeme = "Kredi Karti"
                    m_id = None
                else:
                    odeme = "Nakit"
                    m_id = None
                fis_counter += 1
                cur.execute(
                    "INSERT INTO satislar (fis_no, urun_id, adet, birim_fiyat, toplam_tutar, odeme_tipi, musteri_id, created_at) VALUES (?,?,?,?,?,?,?,?)",
                    (f"FIS-{fis_counter}", p[0], adet, p[1], toplam, odeme, m_id, sale_time.strftime("%Y-%m-%d %H:%M:%S"))
                )
                cur.execute(
                    "INSERT INTO islem_loglari (islem_tipi, aciklama, detay, created_at) VALUES (?,?,?,?)",
                    ("Satis", f"{p[2]} x{adet} ({odeme})", f"{toplam:.2f} TL", sale_time.strftime("%Y-%m-%d %H:%M:%S"))
                )
        for day_offset in range(30, -1, -1):
            day = datetime.now() - timedelta(days=day_offset)
            if random.random() > 0.4:
                cat = random.choice(expense_categories)
                tutar_map = {"Kira": 15000 if day.day == 1 else 0, "Tedarikci": random.randint(2000, 8000), "Personel": 12000 if day.day == 15 else 0}
                tutar = tutar_map.get(cat, random.randint(100, 1500))
                if tutar > 0:
                    cur.execute(
                        "INSERT INTO giderler (baslik, tutar, kategori, aciklama, created_at) VALUES (?,?,?,?,?)",
                        (f"{cat} Odemesi", tutar, cat, "", day.strftime("%Y-%m-%d %H:%M:%S"))
                    )
        conn.commit()
        print("[OK] Veritabani olusturuldu! Her urune ozel resim.")

if __name__ == "__main__":
    init_db()
    seed_data()
    print(f"OK: {DB_PATH}")
