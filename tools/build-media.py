import os
import sys
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image

sys.path.insert(0, r"D:\OutSoure\youtube\out\documentary\norwegen\pdf-tools")
import pymupdf

ROOT = r"D:\OutSoure\portfolio_lb_hoang"
VID_DIR = os.path.join(ROOT, "assets", "videos")
POSTER_DIR = os.path.join(ROOT, "assets", "posters")
IMG_DIR = os.path.join(ROOT, "assets", "images")
THUMB_DIR = os.path.join(ROOT, "assets", "thumbs")

for d in (VID_DIR, POSTER_DIR, IMG_DIR, THUMB_DIR):
    os.makedirs(d, exist_ok=True)

# (slug, src_path, orientation, poster_sec, crf, max_dim, trim_start, trim_dur)
VIDEOS = [
    ("mf159-v4", r"D:\OutSoure\youtube\out\mf159v4\tinh-chinh\mf159-v4_landscape.mp4", "landscape", 35, 25, 1280, None, None),
    ("xlink-launch", r"D:\OutSoure\youtube out\xlink-launch_landscape.mp4", "landscape", 50, 26, 1280, None, None),
    ("kinetic-editorial", r"D:\OutSoure\youtube\out\kinetic-editorial\demo-data_landscape.mp4", "landscape", 9, 23, 1280, None, None),
    ("fast-food", r"D:\OutSoure\youtube\out\fast-food\fast-food-demo_landscape.mp4", "landscape", 10, 24, 1280, None, None),
    ("sfinance-hue", r"D:\OutSoure\youtube\out\sfinance-hue-v2\sfinance-hue_shorts.mp4", "portrait", 2, 25, 1080, None, None),
    ("iceland-highlight", r"D:\OutSoure\youtube\out\documentary\iceland-45-fakten-v2\final\iceland-45-fakten-v2_landscape.mp4", "landscape", 26, 26, 1280, 5, 48),
    ("gcans-tokio", r"D:\OutSoure\youtube\out\documentary\gcans-tokio\final-v2\gcans-tokio_portrait.mp4", "portrait", 4, 26, 1080, None, None),
    ("kolmannskuppe", r"D:\OutSoure\youtube\out\documentary\kolmannskuppe-namibia\final\kolmannskuppe-namibia_portrait.mp4", "portrait", 4, 26, 1080, None, None),
    ("akiya-japan", r"D:\OutSoure\youtube\out\documentary\akiya-japan\final\akiya-japan_portrait.mp4", "portrait", 32, 26, 1080, None, None),
    ("capybara", r"D:\OutSoure\youtube\out\wilde-typen\capybara\capybara_portrait.mp4", "portrait", 28, 26, 1080, None, None),
    ("kraehe", r"D:\OutSoure\youtube\out\wilde-typen\kraehe\kraehe_portrait.mp4", "portrait", 4, 27, 1080, None, None),
    ("honigdachs", r"D:\OutSoure\youtube\out\wilde-typen\honigdachs\honigdachs_portrait.mp4", "portrait", 40, 27, 1080, None, None),
]

PDFS = [
    ("pho-spice-01", r"D:\OutSoure\Pho&Spice\Decal 1mx0.6m.pdf"),
    ("pho-spice-02", r"D:\OutSoure\Pho&Spice\Decal 1mx1.2m (1).pdf"),
    ("pho-spice-03", r"D:\OutSoure\Pho&Spice\Decal 1mx1.2m (2).pdf"),
]

IMAGES = [
    # Brochure & Print
    ("print-primera-01", r"D:\OutSoure\demo design\brochure 1.jpg"),
    ("print-primera-02", r"D:\OutSoure\demo design\brochure 2.jpg"),
    ("print-tesco-trifold", r"D:\OutSoure\demo design\gập 3.jpg"),
    # Halu Health Care
    ("halu-01", r"D:\OutSoure\demo design\1.png"),
    ("halu-02", r"D:\OutSoure\demo design\2.png"),
    ("halu-03", r"D:\OutSoure\demo design\3.png"),
    ("halu-04", r"D:\OutSoure\demo design\4.png"),
    ("halu-05", r"D:\OutSoure\demo design\5.png"),
    # ARI Orihiro Vitamin C
    ("orihiro-01", r"D:\OutSoure\Demo gửi khách\layout 1.png"),
    ("orihiro-02", r"D:\OutSoure\Demo gửi khách\layout 2.png"),
    ("orihiro-03", r"D:\OutSoure\Demo gửi khách\layout 3.png"),
    ("orihiro-04", r"D:\OutSoure\Demo gửi khách\layout 4.png"),
    # Social Systems (MasterPro & Beauty/Spa)
    ("social-masterpro", r"D:\OutSoure\demo design\master pro.jpg"),
    ("social-beauty-grid", r"D:\OutSoure\demo design\beauty.png"),
    ("social-spa-lenguyen", r"D:\OutSoure\Demo gửi khách\spa lê nguyên.png"),
    # Key Visual & Social Ads Collection
    ("kv-nike-joyride", r"D:\OutSoure\demo design\070a98f52bd1aa8ff3c04.jpg"),
    ("kv-poongsan", r"D:\OutSoure\demo design\0.png"),
    ("kv-vinfast-2010", r"D:\OutSoure\demo design\b13d33c580e101bf58f02.jpg"),
    ("kv-vespa-0803", r"D:\OutSoure\demo design\3e0f59f1ead56b8b32c43.jpg"),
    ("kv-limousine-cover", r"D:\OutSoure\demo design\banner.png"),
    ("kv-amthuc-3mien", r"D:\OutSoure\demo design\72b0d9248665247.69f70b2ace592.webp"),
    ("kv-xiamen-travel", r"D:\OutSoure\Demo gửi khách\travel.png"),
]


def process_video(item):
    slug, src, orient, poster_sec, crf, max_dim, t_start, t_dur = item
    out_mp4 = os.path.join(VID_DIR, f"{slug}.mp4")
    out_poster = os.path.join(POSTER_DIR, f"{slug}.webp")

    if orient == "landscape":
        vf = f"scale='min({max_dim},iw)':-2"
    else:
        vf = f"scale=-2:'min({max_dim},ih)'"

    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    if t_start is not None:
        cmd += ["-ss", str(t_start)]
    cmd += ["-i", src]
    if t_dur is not None:
        cmd += ["-t", str(t_dur)]
    cmd += [
        "-vf", vf,
        "-r", "30",
        "-c:v", "libx264",
        "-preset", "medium",
        "-profile:v", "main",
        "-pix_fmt", "yuv420p",
        "-crf", str(crf),
        "-maxrate", "2200k",
        "-bufsize", "4400k",
        "-c:a", "aac",
        "-b:a", "112k",
        "-ac", "2",
        "-movflags", "+faststart",
        out_mp4,
    ]
    subprocess.run(cmd, check=True)

    # Extract poster from the encoded web mp4 (or original at poster_sec)
    poster_t = poster_sec if t_start is None else max(1, poster_sec - t_start)
    tmp_jpg = os.path.join(POSTER_DIR, f"{slug}.tmp.jpg")
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", str(poster_t), "-i", out_mp4, "-frames:v", "1", "-q:v", "2", tmp_jpg],
        check=True,
    )
    im = Image.open(tmp_jpg).convert("RGB")
    im.save(out_poster, "WEBP", quality=86, method=6)
    os.remove(tmp_jpg)

    mb = os.path.getsize(out_mp4) / (1024 * 1024)
    return f"VIDEO {slug}: {mb:.2f} MB"


def save_webp_pair(im, slug):
    im = im.convert("RGB")
    # Full version (max 1920px)
    full = im.copy()
    full.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    out_full = os.path.join(IMG_DIR, f"{slug}.webp")
    full.save(out_full, "WEBP", quality=86, method=6)

    # Thumb version (max 900px)
    thumb = im.copy()
    thumb.thumbnail((900, 900), Image.Resampling.LANCZOS)
    out_thumb = os.path.join(THUMB_DIR, f"{slug}.webp")
    thumb.save(out_thumb, "WEBP", quality=82, method=6)
    kb_f = os.path.getsize(out_full) / 1024
    kb_t = os.path.getsize(out_thumb) / 1024
    return f"IMG {slug}: full={kb_f:.0f}KB, thumb={kb_t:.0f}KB ({full.width}x{full.height})"


def process_pdf(slug, src):
    doc = pymupdf.open(src)
    page = doc[0]
    rect = page.rect
    scale = 2000 / max(rect.width, rect.height)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
    im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    return save_webp_pair(im, slug)


def process_image(slug, src):
    im = Image.open(src)
    return save_webp_pair(im, slug)


if __name__ == "__main__":
    print("=== Rendering PDFs ===")
    for slug, src in PDFS:
        print(process_pdf(slug, src))

    print("=== Optimizing Images ===")
    for slug, src in IMAGES:
        print(process_image(slug, src))

    print("=== Compressing Videos (parallel x3) ===")
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs = [ex.submit(process_video, v) for v in VIDEOS]
        for f in as_completed(futs):
            print(f.result())

    total = 0
    for root, _, files in os.walk(os.path.join(ROOT, "assets")):
        for fn in files:
            total += os.path.getsize(os.path.join(root, fn))
    print(f"=== TOTAL ASSETS SIZE: {total / (1024*1024):.2f} MB ===")
