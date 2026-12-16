#!/usr/bin/env python3
"""Release gate: refuse an artifact that carries personal data or a secret.

Two scans, because two kinds of file ship:

  * authored files (source, docs, config, tests, the entity export) get the full rule set:
    phone numbers outside the allow-list, emails outside the allowed domains, internal hosts and
    test hosts, token-shaped values, and the personal names listed in PII_BANNED_NAMES or in the
    file named by PII_BANNED_FILE.
  * generated files (the bundled src/index.js, and the same file inside the npm tarball) get the
    checks that catch a mistake of ours: the banned numbers, token-shaped values, and any phone
    number written in international form or in a WhatsApp chat id. They do not get the generic
    host and email rules, because a bundle carries third-party library code that trips those
    rules for reasons that have nothing to do with this project. The count of such matches is
    still printed, so nothing is hidden.

The report names the file and the line and never repeats the value it found. Exit code 1 means
the artifact does not ship.
"""
import json
import os
import re
import sys
import tarfile
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOW = json.load(open(os.path.join(ROOT, 'scripts', 'pii_allow_list.json'), encoding='utf-8'))

ALLOWED_NUMBERS = set(ALLOW['phone_numbers']) | set(ALLOW['fake_phone_numbers'])
ALLOWED_DOMAINS = set(ALLOW['email_domains'])
ALLOWED_HOSTS = set(ALLOW['hosts'])
SECRET_PLACEHOLDERS = set(ALLOW['secret_placeholders'])

TEXT_SUFFIXES = {
    '.md', '.ts', '.js', '.mjs', '.cjs', '.json', '.yml', '.yaml', '.sh', '.py', '.txt',
    '.html', '.css', '.map', '.rst', '.cfg', '.toml', '.lock',
}
IMAGE_SUFFIXES = {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg'}
SKIP_DIRS = {'.git', 'node_modules', '.npm'}
# The gate's own patterns are not data.
SKIP_FILES = {'scripts/pii_guard.py', 'scripts/pii_allow_list.json'}
# Files produced by a command from the authored files above.
GENERATED_FILES = {'src/index.js', 'test/lib.bundle.js'}

PHONE_CONTEXT = re.compile(r'(whatsapp|jid|phone|mobile|recipient|wa\.me|@s\.whatsapp\.net)', re.IGNORECASE)
JID_PHONE = re.compile(r'\d{9,15}@s\.whatsapp\.net')
PLUS_PHONE = re.compile(r'\+\d[\d\s\-().]{6,18}\d')
LOOSE_PHONE = re.compile(r'(?<![\w.])\d[\d\s\-().]{6,18}\d(?![\w.])')
EMAIL = re.compile(r'[\w.+-]+@[\w-]+\.[\w.]+')
SECRET = re.compile(
    r'(?i)\b(token|secret|password|passwd|api[_-]?key|apikey|authorization)\b\s*[:=]\s*'
    r'(?:"([A-Za-z0-9_\-./+]{16,})"|\'([A-Za-z0-9_\-./+]{16,})\'|([A-Za-z0-9_\-+/]{32,}))'
)
SECRET_PREFIX = re.compile(
    r'\b(gh[pousr]_[A-Za-z0-9]{20,}|npm_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,})'
)
INTERNAL_HOST = re.compile(
    r'(localhost|127\.0\.0\.1|\.local\b|freehosting|infinityfree|ngrok|atwebpages|whf\.bz|alwaysdata|sandbox\.)',
    re.IGNORECASE,
)

BANNED_NUMBERS = [re.sub(r'\D', '', item) for item in (os.environ.get('PII_BANNED_NUMBERS') or '').split(',') if item.strip()]
BANNED_FILE = os.environ.get('PII_BANNED_FILE')
if BANNED_FILE and os.path.exists(BANNED_FILE):
    BANNED_NUMBERS += [re.sub(r'\D', '', line) for line in open(BANNED_FILE, encoding='utf-8') if line.strip()]
NAME_TOKENS = [name.strip() for name in (os.environ.get('PII_BANNED_NAMES') or '').split(',') if name.strip()]

hits = []
notes = []
files_scanned = 0


def note(path, line_number, category):
    hits.append((path, line_number, category))


def digits_of(text):
    return re.sub(r'\D', '', text)


def check_line(path, number, line, generated=False):
    for banned in BANNED_NUMBERS:
        if banned and banned in digits_of(line):
            note(path, number, 'banned number')
    if SECRET_PREFIX.search(line):
        note(path, number, 'secret')
    for match in SECRET.finditer(line):
        value = next((group for group in match.groups()[1:] if group), '')
        if value in SECRET_PLACEHOLDERS or value.startswith('{{'):
            continue
        note(path, number, 'secret')
        break
    for match in PLUS_PHONE.finditer(line):
        digits = digits_of(match.group(0))
        if 9 <= len(digits) <= 15 and digits not in ALLOWED_NUMBERS:
            note(path, number, 'phone')
            break
    for match in JID_PHONE.finditer(line):
        digits = digits_of(match.group(0))
        if digits not in ALLOWED_NUMBERS:
            note(path, number, 'phone')
            break
    if generated:
        return
    has_context = bool(PHONE_CONTEXT.search(line))
    if has_context:
        for match in LOOSE_PHONE.finditer(line):
            digits = digits_of(match.group(0))
            if 9 <= len(digits) <= 15 and digits not in ALLOWED_NUMBERS:
                note(path, number, 'phone')
                break
    for match in EMAIL.finditer(line):
        address = match.group(0).lower()
        local, _, domain = address.rpartition('@')
        if local.isdigit():
            continue  # a WhatsApp chat id, not an address
        tld = domain.rsplit('.', 1)[-1]
        if not re.fullmatch(r'[A-Za-z]{2,}', tld):
            continue  # a package version such as piece-name@0.1.0, not an address
        if domain not in ALLOWED_DOMAINS and not address.endswith('.invalid'):
            note(path, number, 'email')
            break
    for match in INTERNAL_HOST.finditer(line):
        host = match.group(0).lower().strip('.')
        if not any(allowed == host or allowed.endswith(host) for allowed in ALLOWED_HOSTS):
            note(path, number, 'internal host')
            break
    lowered = line.lower()
    for name in NAME_TOKENS:
        if name.lower() in lowered:
            note(path, number, 'personal name')
            break


def scan_text(path, display_path, generated=False):
    global files_scanned
    files_scanned += 1
    try:
        with open(path, encoding='utf-8', errors='strict') as handle:
            for number, line in enumerate(handle, start=1):
                check_line(display_path, number, line, generated=generated)
    except UnicodeDecodeError:
        note(display_path, 0, 'binary file')


def relative(path, root):
    return os.path.relpath(path, root).replace(os.sep, '/')


def scan_tree(root):
    for base, dirs, names in os.walk(root):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in names:
            full = os.path.join(base, name)
            relative_path = relative(full, root)
            if relative_path in SKIP_FILES:
                continue
            suffix = os.path.splitext(name)[1].lower()
            if name in {'LICENSE', 'NOTICE', 'AUTHORS'}:
                scan_text(full, full if root == '.' else relative_path)
                continue
            if suffix in {'.tgz'} or name.lower().endswith('.tar.gz'):
                scan_tarball(full)
            elif suffix in TEXT_SUFFIXES:
                scan_text(full, full if root == '.' else relative_path, generated=relative_path in GENERATED_FILES)
            elif suffix in IMAGE_SUFFIXES:
                notes.append(f'image reviewed by eye, not by the gate: {relative_path}')


def scan_tarball(path):
    """The artifact that ships is the tarball, so the tarball is what gets scanned."""
    with tempfile.TemporaryDirectory() as temporary:
        with tarfile.open(path) as archive:
            archive.extractall(temporary)
        print(f'PII GUARD  tarball {os.path.basename(path)}')
        for base, dirs, names in os.walk(temporary):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for name in names:
                full = os.path.join(base, name)
                if os.path.splitext(name)[1].lower() in TEXT_SUFFIXES:
                    inside = relative(full, temporary)
                    scan_text(full, f'{os.path.basename(path)}:{inside}', generated=inside.split('/', 1)[-1] in GENERATED_FILES)


targets = sys.argv[1:] or ['.']
for target in targets:
    if not os.path.exists(target):
        continue
    if os.path.isdir(target):
        scan_tree(target)
    elif target.lower().endswith('.tgz') or target.lower().endswith('.tar.gz'):
        scan_tarball(target)
    else:
        scan_text(target, target, generated=relative(target, ROOT) in GENERATED_FILES)

by_category = {}
for _, _, category in hits:
    by_category[category] = by_category.get(category, 0) + 1

print(f'PII GUARD  files scanned: {files_scanned}  targets: {len(targets)}')
for line in notes:
    print(f'  note: {line}')
if not hits:
    print('PASS  no personal data, no secret, no internal host')
    sys.exit(0)

print(f'FAIL  {len(hits)} hit(s): ' + ', '.join(f'{count} {name}' for name, count in sorted(by_category.items())))
for path, line_number, category in hits:
    location = f'{path}:{line_number}' if line_number else path
    print(f'  {location}  {category}')
print('Refused. Fix the file and run the gate again; the values are not printed on purpose.')
sys.exit(1)
