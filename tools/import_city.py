import filecmp
import importlib.util
import pathlib
import shutil
import subprocess
import sys
import tempfile

CORE = pathlib.Path(__file__).resolve().parent.parent


def load(name):
    spec = importlib.util.spec_from_file_location(name, CORE / 'tools' / f'{name}.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


sync = load('sync')
assemble = load('assemble')
REPO_ONLY = {'.github/workflows/events.yml', '.gitignore', '.env.example', 'README.md'}


def tracked(repo):
    out = subprocess.run(['git', '-C', str(repo), 'ls-files'], capture_output=True, text=True, check=True).stdout
    return sorted(l for l in out.split('\n') if l)


def hues_of(styles):
    lines = styles.split('\n')
    return '\n\n'.join('\n'.join(lines[a:b]) for a, b in sync.hue_runs(lines)) + '\n'


def compare(name, repo, core_wins=()):
    files = [f for f in tracked(repo) if f not in REPO_ONLY and f != '.core-keep']
    with tempfile.TemporaryDirectory() as tmp:
        out = pathlib.Path(tmp) / name
        assemble.assemble(name, out)
        built = sorted(str(p.relative_to(out)) for p in out.rglob('*') if p.is_file())
        missing = sorted(set(files) - set(built))
        extra = sorted(set(built) - set(files))
        differ = [f for f in files if f in built and f not in core_wins and not filecmp.cmp(repo / f, out / f, shallow=False)]
    return missing, extra, differ


def import_city(name, repo, core_wins=()):
    repo = pathlib.Path(repo).resolve()
    cdir = CORE / 'cities' / name
    if cdir.exists():
        sys.exit(f'{name}: cities/{name} already exists')
    plan = dict(sync.plan(repo))
    drift = [rel for rel, text in plan.items() if not (repo / rel).exists() or (repo / rel).read_text() != text]
    drift = [rel for rel in drift if rel not in core_wins]
    if drift:
        sys.exit(f'{name}: shared files differ from core, not imported: {", ".join(drift)}')
    cdir.mkdir(parents=True)
    (cdir / 'core.txt').write_text('\n'.join(sorted(plan)) + '\n')
    if 'site/styles.css' in plan:
        (cdir / 'hues.css').write_text(hues_of((repo / 'site/styles.css').read_text()))
    for rel in tracked(repo):
        if rel in plan or rel in REPO_ONLY:
            continue
        (cdir / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(repo / rel, cdir / rel)
    missing, extra, differ = compare(name, repo, core_wins)
    if missing or extra or differ:
        shutil.rmtree(cdir)
        sys.exit(f'{name}: assembled copy differs from its repo: missing {missing}, extra {extra}, differ {differ}')
    print(f'{name}: {len(plan)} core files, {sum(1 for p in cdir.rglob("*") if p.is_file())} own files, assembled copy identical to its repo')


if __name__ == '__main__':
    import_city(sys.argv[1], sys.argv[2], tuple(sys.argv[3:]))
