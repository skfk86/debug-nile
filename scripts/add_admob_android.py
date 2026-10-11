#!/usr/bin/env python3
"""Add the AdMob application ID to a Capacitor Android project (idempotent).

Edits android/app/src/main/AndroidManifest.xml (meta-data com.google.android.gms.ads.APPLICATION_ID ->
@string/admob_app_id) and android/app/src/main/res/values/strings.xml (<string name="admob_app_id">).
Run it after `npx cap add android` (locally, or from scripts/patch_android.sh in CI).

Usage:
  add_admob_android.py --project . --app-id ca-app-pub-1234567890123456~1234567890
  add_admob_android.py --project . --test            # Google's sample app id, for development only
  add_admob_android.py --project . --check [--release]   # report state; with --release a test id is an error
"""
import argparse, os, re, sys

TEST_APP_ID = "ca-app-pub-3940256099942544~3347511713"   # Google's published sample Android app id
ID_RE = re.compile(r"^ca-app-pub-\d{16}~\d{10}$")
META = '''        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="@string/admob_app_id" />
'''

def paths(project):
    base = os.path.join(project, "android", "app", "src", "main")
    return os.path.join(base, "AndroidManifest.xml"), os.path.join(base, "res", "values", "strings.xml")

def patch_manifest(text):
    changed = False
    if "com.google.android.gms.ads.APPLICATION_ID" in text:
        new = re.sub(r'(com\.google\.android\.gms\.ads\.APPLICATION_ID"\s*android:value=")[^"]*(")', r'\1@string/admob_app_id\2', text)
        changed = new != text; text = new
    else:
        if "</application>" not in text: raise ValueError("no </application> in AndroidManifest.xml")
        text = text.replace("</application>", "\n" + META + "    </application>", 1); changed = True
    if "android.permission.INTERNET" not in text:
        text = re.sub(r"(</manifest>)", '    <uses-permission android:name="android.permission.INTERNET" />\n\\1', text, count=1); changed = True
    return text, changed

def patch_strings(text, app_id):
    if re.search(r'<string\s+name="admob_app_id"', text):
        new = re.sub(r'(<string\s+name="admob_app_id"[^>]*>)[^<]*(</string>)', lambda m: m.group(1) + app_id + m.group(2), text)
    else:
        if "</resources>" not in text: raise ValueError("no </resources> in strings.xml")
        new = text.replace("</resources>", f'    <string name="admob_app_id">{app_id}</string>\n</resources>', 1)
    return new, new != text

def read_current_id(project):
    _, s = paths(project)
    if not os.path.isfile(s): return None
    m = re.search(r'<string\s+name="admob_app_id"[^>]*>([^<]*)</string>', open(s, encoding="utf-8").read())
    return m.group(1).strip() if m else None

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", default=".")
    ap.add_argument("--app-id"); ap.add_argument("--test", action="store_true")
    ap.add_argument("--check", action="store_true"); ap.add_argument("--release", action="store_true")
    a = ap.parse_args()
    man, strs = paths(a.project)

    if a.check:
        problems = []
        if not os.path.isfile(man): problems.append("AndroidManifest.xml not found (run `npx cap add android`)")
        else:
            mt = open(man, encoding="utf-8").read()
            if "com.google.android.gms.ads.APPLICATION_ID" not in mt: problems.append("manifest has no APPLICATION_ID meta-data (app crashes at startup once the plugin is installed)")
            if "@string/admob_app_id" not in mt: problems.append("manifest meta-data does not reference @string/admob_app_id")
        cur = read_current_id(a.project)
        if not cur: problems.append("strings.xml has no admob_app_id")
        elif not ID_RE.match(cur): problems.append(f"admob_app_id '{cur}' is not a valid application id (format ca-app-pub-<16 digits>~<10 digits>)")
        elif cur == TEST_APP_ID:
            if a.release: problems.append("app id is Google's TEST id - not allowed for a release build")
            else: print("NOTE app id is Google's TEST id (fine for development)")
        for p in problems: print("ERROR", p)
        if not problems: print("OK admob_app_id =", cur)
        return 1 if problems else 0

    app_id = TEST_APP_ID if a.test else a.app_id
    if not app_id: ap.error("give --app-id or --test")
    if not ID_RE.match(app_id):
        sys.exit(f"invalid app id '{app_id}'. Expected ca-app-pub-<16 digits>~<10 digits> (the APPLICATION id with a '~', not an ad unit id with '/')")
    for f in (man, strs):
        if not os.path.isfile(f): sys.exit(f"{f} not found. Run `npx cap add android` first.")
    mt, c1 = patch_manifest(open(man, encoding="utf-8").read())
    st, c2 = patch_strings(open(strs, encoding="utf-8").read(), app_id)
    open(man, "w", encoding="utf-8").write(mt); open(strs, "w", encoding="utf-8").write(st)
    print(("updated" if (c1 or c2) else "already up to date") + f": admob_app_id={app_id}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
