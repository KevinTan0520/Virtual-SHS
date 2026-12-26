"""Assemble and verify an offline delivery without temporary source photos or node_modules."""
import hashlib
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / 'Virtual-SHS.zip'
PATTERNS = [
    '.gitignore', 'LICENSE', 'README.md', 'CHANGELOG.md', 'index.html', 'package.json', 'package-lock.json',
    'model/Virtual-SHS.glb', 'model/Virtual-SHS.blend', 'model/Student.glb', 'model/Rider.glb',
    'src/*.html', 'src/*.js', 'src/*.css', 'data/*.json', 'docs/*.md', 'docs/*.svg',
    'docs/*.txt', 'docs/views/*.jpg', 'tools/*.mjs', 'tools/*.py', 'tools/*.ps1',
]


def main():
    files = []
    for pattern in PATTERNS:
        matches = sorted(ROOT.glob(pattern))
        if not matches:
            raise FileNotFoundError(pattern)
        for p in matches:
            if p.is_symlink() or not p.is_file() or not p.resolve().is_relative_to(ROOT):
                raise ValueError(p)
            files.append(p)
    temp = ARCHIVE.with_suffix('.zip.tmp')
    with ZipFile(temp, 'w', ZIP_DEFLATED, compresslevel=7) as z:
        for p in files:
            z.write(p, 'Virtual-SHS/' + p.relative_to(ROOT).as_posix())
    with ZipFile(temp, 'r') as z:
        assert z.testzip() is None
        assert len(z.namelist()) == len(files) == len(set(z.namelist()))
        for p in files:
            key = 'Virtual-SHS/' + p.relative_to(ROOT).as_posix()
            assert z.read(key) == p.read_bytes(), key
    temp.replace(ARCHIVE)
    digest = hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()
    print('Archive verified:', len(files), 'files,', ARCHIVE.stat().st_size, 'bytes')
    print('SHA-256', digest)


if __name__ == '__main__':
    main()
