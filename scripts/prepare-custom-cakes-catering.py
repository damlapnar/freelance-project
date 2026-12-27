#!/usr/bin/env python3
"""Prepare an isolated custom-cake and dessert-catering content draft.

Preparation only: this script never edits source files, commits, merges or deploys.
The default command checks source compatibility without writing anything.
All customer-facing content is English. This file contains public website copy only.

Examples (run from the repository root):
    python3 scripts/prepare-custom-cakes-catering.py --check
    python3 scripts/prepare-custom-cakes-catering.py --output /tmp/dera-content-review

The output is a partial content review, not a complete standalone website.
Review the patch against the latest main before any future integration.
Keep private business documents and operational notes outside this repository.
"""

import argparse
import difflib
import hashlib
import json
from pathlib import Path

BASE_COMMIT = '5a4b899a61353d518baa9ff380e3fd375b7e8dcd'
SOURCE_BLOBS = {'index.html': '1979db13cc4aeda8957b39dfd462b86c622f4293',
 'cakes.html': 'aea4ad4c145d2224e02142288c4df1787559f264',
 'catering.html': '8c98039b72e075a5ff5f87f84b9517e72d160287'}
UPDATES = [{'path': 'index.html',
  'old': 'Custom Cakes &amp; Dessert Catering in Clifton, NJ | D’era House',
  'new': 'Custom Cakes &amp; Dessert Catering in North Jersey | D’era House',
  'count': 2},
 {'path': 'index.html',
  'old': 'Plan a custom birthday cake, wedding cake or dessert catering with D’era House in '
         'Clifton, NJ. Explore sweet and savory selections and request availability.',
  'new': 'Custom cakes and dessert catering for North Jersey celebrations. Explore D’era House '
         'collections and request availability. Pickup in Clifton, NJ.',
  'count': 2},
 {'path': 'cakes.html',
  'old': 'Custom Birthday &amp; Celebration Cakes in Clifton, NJ | D’era House',
  'new': 'Custom Birthday &amp; Celebration Cakes in North Jersey | D’era House',
  'count': 2},
 {'path': 'cakes.html',
  'old': 'Plan your own birthday, graduation, baby shower or celebration cake in Clifton, NJ. '
         'Choose flavors, colors and size, upload inspiration and request a quote.',
  'new': 'Plan a custom birthday, graduation, baby shower or celebration cake with D’era House in '
         'North Jersey. Share your design and request a quote. Pickup in Clifton.',
  'count': 2},
 {'path': 'catering.html',
  'old': 'Dessert Catering &amp; Sweet and Savory Bites | Clifton, NJ | D’era House',
  'new': 'Dessert Catering &amp; Mini Desserts in North Jersey | D’era House',
  'count': 2},
 {'path': 'catering.html',
  'old': 'Explore mini desserts, tartlets, cheesecake bites and savory selections for your next '
         'occasion. Request dessert catering from D’era House in Clifton, NJ.',
  'new': 'Explore mini desserts, tartlets and sweet and savory selections for North Jersey events. '
         'Request dessert catering from D’era House. Pickup in Clifton, NJ.',
  'count': 2},
 {'path': 'index.html',
  'old': '<small>Dessert catering · Clifton, NJ</small>',
  'new': '<small>Artisan cakes · Dessert catering</small>',
  'count': 1}]


def prepare(source):
    originals = {}
    result = {}
    for relative, expected_blob in SOURCE_BLOBS.items():
        source_path = source / relative
        if source_path.is_symlink():
            raise ValueError(f"Refusing symlink source: {relative}")
        data = source_path.read_bytes()
        blob = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
        if blob != expected_blob:
            raise ValueError(f"Source changed: {relative}. Review the latest version before preparing this draft.")
        originals[relative] = data.decode("utf-8")
        result[relative] = originals[relative]
    for update in UPDATES:
        relative = update["path"]
        if result[relative].count(update["old"]) != update["count"]:
            raise ValueError(f"Content match changed: {relative}")
        result[relative] = result[relative].replace(update["old"], update["new"])
    return originals, result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parents[1])
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="Check compatibility without writing files (default).")
    mode.add_argument("--output", type=Path, help="Create a new review directory outside the source repository.")
    args = parser.parse_args()
    source = args.source.resolve()
    try:
        originals, proposed = prepare(source)
        if args.output:
            output = args.output.resolve()
            if output == source or source in output.parents:
                raise ValueError("The review directory must be outside the source repository.")
            if output.exists():
                raise ValueError("The review directory already exists; choose a fresh path.")
            output.mkdir(parents=True)
            patch = []
            for relative, content in proposed.items():
                (output / relative).write_bytes(content.encode("utf-8"))
                patch.extend(difflib.unified_diff(
                    originals[relative].splitlines(keepends=True),
                    content.splitlines(keepends=True),
                    fromfile=f"a/{relative}", tofile=f"b/{relative}"))
            (output / "content-review.patch").write_text("".join(patch), encoding="utf-8")
        print(json.dumps({
            "status": "review-created" if args.output else "compatible-no-files-written",
            "base_commit": BASE_COMMIT,
            "scope": ["custom cakes", "dessert catering"],
            "pages": list(proposed),
            "source_edited": False,
            "deployment_performed": False,
        }, indent=2))
    except (OSError, UnicodeError, ValueError) as exc:
        parser.exit(1, f"Draft preparation stopped: {exc}\n")


if __name__ == "__main__":
    main()
