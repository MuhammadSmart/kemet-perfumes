# Makes the web copies of each perfume's own photo.
#   python scripts/perfume_photos.py ["private/photos/<folder>"]
# Source (default: the realistic shoot):
#   private/photos/عطور كيميت - تصوير واقعي/<tier folder>/"NN - <Arabic name> - <LATIN>.jpg"
# (2880x3840 originals, kept out of git). Each file is matched to a perfume by its
# Arabic name, as written in src/catalog.js, and written to assets/perfumes/:
#   <id>-360.webp  cards (about 20 KB)
#   <id>-640.webp  product page (about 45 KB)
#   <id>.jpg       fallback for browsers without WebP
# It also writes a tiny blurred preview of each photo into PHOTO_PREVIEW in
# src/catalog.js, shown at once while the real photo downloads.
import base64, glob, io, json, os, re, subprocess, sys
from PIL import Image, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else "private/photos/عطور كيميت - تصوير واقعي"
OUT = "assets/perfumes"
CATALOG = "src/catalog.js"

js = ("const vm=require('vm'),fs=require('fs');const b={window:{location:{hash:''}}};vm.createContext(b);"
      "vm.runInContext(fs.readFileSync('src/catalog.js','utf8')+';globalThis.__p=products.filter(p=>p.sized).map(p=>[p.id,p.name]);',b);"
      "process.stdout.write(JSON.stringify(b.__p));")
perfumes = json.loads(subprocess.run(["node", "-e", js], capture_output=True, check=True).stdout.decode("utf-8"))
norm = lambda s: re.sub(r"[ًٌٍَُِّْـ]", "", s).replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي").strip()
by_name = {norm(name): pid for pid, name in perfumes}

def width(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

os.makedirs(OUT, exist_ok=True)
for old in glob.glob(os.path.join(OUT, "*-320.webp")):
    os.remove(old)
previews = {}
for f in sorted(glob.glob(os.path.join(SRC, "*", "*.jpg"))):
    m = re.match(r"\d+\s*-\s*(.+?)\s*-\s*[A-Z ]+\.jpg$", os.path.basename(f))
    pid = m and by_name.get(norm(m.group(1)))
    if not pid:
        sys.exit(f"no perfume named like {os.path.basename(f)!r}")
    im = Image.open(f).convert("RGB")
    width(im, 360).save(f"{OUT}/{pid}-360.webp", quality=76, method=6)
    width(im, 640).save(f"{OUT}/{pid}-640.webp", quality=74, method=6)
    width(im, 640).save(f"{OUT}/{pid}.jpg", quality=80, optimize=True, progressive=True)
    buf = io.BytesIO()
    width(im, 18).filter(ImageFilter.GaussianBlur(0.6)).save(buf, "WEBP", quality=40)
    previews[pid] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
missing = [name for pid, name in perfumes if pid not in previews]
if missing:
    sys.exit("no photo for: " + ", ".join(missing))

cat = open(CATALOG, encoding="utf-8").read()
block = "var PHOTO_PREVIEW = {\n" + ",\n".join(f'  "{k}": "{v}"' for k, v in sorted(previews.items())) + "\n};"
cat, n = re.subn(r"var PHOTO_PREVIEW = \{.*?\n\};", lambda _: block, cat, flags=re.S)
if n != 1:
    sys.exit("src/catalog.js needs a `var PHOTO_PREVIEW = {...};` block")
open(CATALOG, "w", encoding="utf-8").write(cat)

size = lambda suf: sum(os.path.getsize(os.path.join(OUT, x)) for x in os.listdir(OUT) if x.endswith(suf)) // 1024
print(f"{len(previews)} perfumes: cards {size('-360.webp')} KB, pages {size('-640.webp')} KB, previews {sum(map(len, previews.values())) // 1024} KB")
