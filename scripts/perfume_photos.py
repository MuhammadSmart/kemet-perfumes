# Makes the web copies of each perfume's own photo.
#   python scripts/perfume_photos.py
# Source: private/photos/عطور كيميت/<tier folder>/"NN - <Arabic name> - <LATIN>.jpg"
# (2880x3840 originals, kept out of git). Each file is matched to a perfume by its
# Arabic name, as written in src/catalog.js, and written to assets/perfumes/:
#   <id>.jpg (640 wide, the fallback), <id>-320.webp and <id>-640.webp.
import glob, json, os, re, subprocess, sys
from PIL import Image

SRC = "private/photos/عطور كيميت"
OUT = "assets/perfumes"

# Perfume ids and names straight from the catalog (node prints them as JSON).
js = ("const vm=require('vm'),fs=require('fs');const b={window:{location:{hash:''}}};vm.createContext(b);"
      "vm.runInContext(fs.readFileSync('src/catalog.js','utf8')+';globalThis.__p=products.filter(p=>p.sized).map(p=>[p.id,p.name]);',b);"
      "process.stdout.write(JSON.stringify(b.__p));")
perfumes = json.loads(subprocess.run(["node", "-e", js], capture_output=True, check=True).stdout.decode("utf-8"))
norm = lambda s: re.sub(r"[ًٌٍَُِّْـ]", "", s).replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي").strip()
by_name = {norm(name): pid for pid, name in perfumes}

os.makedirs(OUT, exist_ok=True)
done = set()
for f in sorted(glob.glob(os.path.join(SRC, "*", "*.jpg"))):
    m = re.match(r"\d+\s*-\s*(.+?)\s*-\s*[A-Z ]+\.jpg$", os.path.basename(f))
    pid = m and by_name.get(norm(m.group(1)))
    if not pid:
        sys.exit(f"no perfume named like {os.path.basename(f)!r}")
    im = Image.open(f).convert("RGB")
    for w in (320, 640):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f"{OUT}/{pid}-{w}.webp", quality=80, method=6)
    im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS).save(f"{OUT}/{pid}.jpg", quality=82, optimize=True, progressive=True)
    done.add(pid)
missing = [name for pid, name in perfumes if pid not in done]
if missing:
    sys.exit("no photo for: " + ", ".join(missing))
size = sum(os.path.getsize(os.path.join(OUT, x)) for x in os.listdir(OUT))
print(f"{len(done)} perfumes -> {OUT} ({size // 1024} KB)")
