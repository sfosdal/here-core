import importlib.util
import pathlib
import shutil
import sys

CORE = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('sync', CORE / 'tools' / 'sync.py')
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


def assemble(city, out):
    cdir = CORE / 'cities' / city
    if not cdir.is_dir():
        sys.exit(f'no city {city}')
    out = pathlib.Path(out)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    hues = (cdir / 'hues.css').read_text() if (cdir / 'hues.css').exists() else None
    for rel in (cdir / 'core.txt').read_text().split():
        text = (CORE / rel).read_bytes()
        if rel == 'site/styles.css' and hues is not None:
            text = sync.with_city_hues(text.decode(), hues).encode()
        (out / rel).parent.mkdir(parents=True, exist_ok=True)
        (out / rel).write_bytes(text)
    for f in cdir.rglob('*'):
        rel = f.relative_to(cdir)
        if f.is_dir() or str(rel) in ('core.txt', 'hues.css'):
            continue
        (out / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, out / rel)
    print(f'{city} assembled in {out}')


if __name__ == '__main__':
    assemble(sys.argv[1], sys.argv[2])
