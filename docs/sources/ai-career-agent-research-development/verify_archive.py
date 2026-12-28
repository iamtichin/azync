#!/usr/bin/env python3
"""Stdlib-only offline verification for the SPACE-RD-IMPORT source archive."""

from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import re
import shutil
import sys
import tempfile

BASE = pathlib.Path(__file__).resolve().parent

REF_TO_LOCAL = {
    "library-file:fde1_bGliZmlsZV9rUl91Y29CMEVHUUNMTjhtR3pkWDJR_FileDrive_0c7b06eac47081918e9f8375773d568e": (
        "image",
        "../assets/agent-symbol-approved.png",
    ),
    "visualize:fde1_bGliZmlsZV9SOW1NSEZWdDBPSnR6aGJCcDhvS0x3_FileDrive_0c7b06eac47081918e9f8375773d568e": (
        "html",
        "../assets/wireframe-v2.1.html",
    ),
    "visualize:fde1_bGliZmlsZV9wcHRqdUJtb25GNFVtT1o4c2RVcmhR_FileDrive_0c7b06eac47081918e9f8375773d568e": (
        "html",
        "../assets/wireframe-v1.html",
    ),
}

REMOTE_PAT = re.compile(r"(?:https?://|visualize:|library-file:)", re.IGNORECASE)
MD_TARGET_PAT = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def expected_filename(title: str, is_root: bool) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return f"00-{slug}.md" if is_root else f"{slug}.md"


def transform_markdown(md: str, id_to_filename: dict[str, str]) -> str:
    def repl_img(match: re.Match[str]) -> str:
        label, target = match.group(1), match.group(2)
        if target in REF_TO_LOCAL:
            kind, local_path = REF_TO_LOCAL[target]
            return f"![{label}]({local_path})" if kind == "image" else f"[{label} (local HTML)]({local_path})"
        return label

    out = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", repl_img, md)

    def repl_link(match: re.Match[str]) -> str:
        label, target = match.group(1), match.group(2)
        space_match = re.match(r"^https?://chatgpt\.com/space/(page_[a-z0-9]+)$", target)
        if space_match and space_match.group(1) in id_to_filename:
            return f"[{label}]({id_to_filename[space_match.group(1)]})"
        if re.match(r"^https?://", target):
            return label
        return match.group(0)

    out = re.sub(r"(?<!!)\[([^\]]*)\]\(([^)]+)\)", repl_link, out)
    out = re.sub(r"https?://(?:www\.)?", "", out)
    return out.rstrip() + "\n"


def check_local_targets(
    base: pathlib.Path, md_path: pathlib.Path, text: str, *, check_repo_links: bool = True
) -> None:
    assert not REMOTE_PAT.search(text), f"Remote link or connector ref found in {md_path.relative_to(base)}"
    base_resolved = base.resolve()
    for target in MD_TARGET_PAT.findall(text):
        rel = target.split("#", 1)[0]
        resolved = (md_path.parent / rel).resolve()
        if not check_repo_links and not resolved.is_relative_to(base_resolved):
            continue
        assert resolved.is_file(), f"Missing local target {target} in {md_path.relative_to(base)}"


def verify_asset_receipt(base: pathlib.Path, receipt: dict[str, object]) -> None:
    rel_path = str(receipt["path"])
    ap = base / rel_path
    assert ap.is_file(), f"Missing asset {rel_path}"
    data = ap.read_bytes()
    assert len(data) == receipt["byte_size"], f"Size mismatch for {rel_path}"
    assert sha256_bytes(data) == receipt["sha256"], f"SHA-256 mismatch for {rel_path}"
    if ap.suffix == ".html":
        assert not re.search(r"https?://", data.decode("utf-8"), re.IGNORECASE), (
            f"External URL found in {rel_path}"
        )


def verify_archive(base: pathlib.Path, *, check_repo_links: bool = True) -> tuple[int, int]:
    index = json.loads((base / "raw/page-index.json").read_text("utf-8"))
    comments = json.loads((base / "raw/comments.json").read_text("utf-8"))
    assets = json.loads((base / "raw/assets.json").read_text("utf-8"))
    browser_inv = json.loads((base / "raw/browser-file-inventory.json").read_text("utf-8"))
    inventory = json.loads((base / "inventory.json").read_text("utf-8"))

    assert index.get("next_cursor") is None, "page-index next_cursor must be null"
    items = index["items"]
    assert len(items) == 44, f"Expected 44 index items, got {len(items)}"

    id_to_filename = {
        item["page_id"]: expected_filename(
            item["title"], bool(item.get("is_space_root")) or item.get("parent") is None
        )
        for item in items
    }
    assert len(set(id_to_filename.values())) == 44, "Duplicate readable filenames"

    raw_files = sorted((base / "raw/pages").glob("*.json"))
    assert len(raw_files) == 44, f"Expected 44 raw page files, got {len(raw_files)}"
    assert set(comments.keys()) == set(id_to_filename.keys()), "Comments keys mismatch 44 page IDs"

    inv_by_id = {p["page_id"]: p for p in inventory["pages"]}
    assert set(inv_by_id.keys()) == set(id_to_filename.keys()), "Inventory page IDs mismatch"
    assert inventory["page_count"] == 44 and inventory["next_cursor"] is None

    for item in items:
        pid = item["page_id"]
        raw_page = json.loads((base / "raw/pages" / f"{pid}.json").read_text("utf-8"))
        meta, content = raw_page["metadata"], raw_page["content"]
        assert meta["page_id"] == pid and not content.get("truncated"), f"Truncated or mismatched page {pid}"
        raw_md = content["markdown"]
        assert raw_md.strip(), f"Empty markdown body in {pid}"

        c_entry = comments[pid]
        assert c_entry["threads"] == [] and c_entry["truncated"] is False, f"Unexpected comments in {pid}"

        expected_md = transform_markdown(raw_md, id_to_filename)
        local_rel = f"pages/{id_to_filename[pid]}"
        md_path = base / local_rel
        assert md_path.is_file(), f"Missing readable page {local_rel}"
        actual_md = md_path.read_text("utf-8")
        assert actual_md == expected_md, f"Transform mismatch in {local_rel}"
        check_local_targets(base, md_path, actual_md)

        inv_entry = inv_by_id[pid]
        assert inv_entry["title"] == item["title"]
        assert inv_entry["local_path"] == local_rel
        assert inv_entry["sequence"] == item["current_sequence"]
        assert inv_entry["raw_markdown_sha256"] == sha256_bytes(raw_md.encode("utf-8"))
        assert inv_entry["readable_markdown_sha256"] == sha256_bytes(actual_md.encode("utf-8"))

    readme_path = base / "README.md"
    check_local_targets(base, readme_path, readme_path.read_text("utf-8"), check_repo_links=check_repo_links)

    assert browser_inv["page_count"] == 44, "browser-file-inventory page_count mismatch"
    assert browser_inv["total_file_entries"] == 4, "browser-file-inventory total_file_entries mismatch"
    browser_pages = browser_inv["pages"]
    assert {p["page_id"] for p in browser_pages} == set(id_to_filename.keys()), (
        "browser-file-inventory page IDs mismatch"
    )
    assert sum(p["file_count"] for p in browser_pages) == 4, "browser-file-inventory file_count sum mismatch"

    assert len(assets) == 3 and inventory["attachments"] == assets, "Attachment receipts mismatch"
    connector_paths = {a["path"] for a in assets}
    supplemental_receipts = [d for d in browser_inv["browser_downloads"] if d["path"] not in connector_paths]
    assert len(supplemental_receipts) == 1, "Expected 1 supplemental browser asset"
    assert inventory.get("supplemental_assets") == supplemental_receipts, "Supplemental asset receipt mismatch"

    expected_paths = sorted(connector_paths | {d["path"] for d in browser_inv["browser_downloads"]})
    assert len(expected_paths) == 4 and inventory.get("asset_count") == 4, "Expected 4 total assets"

    disk_paths = sorted(f"assets/{p.name}" for p in (base / "assets").iterdir() if p.is_file())
    assert disk_paths == expected_paths, f"On-disk assets {disk_paths} != receipt assets {expected_paths}"

    for receipt in [*assets, *browser_inv["browser_downloads"]]:
        verify_asset_receipt(base, receipt)

    return len(items), len(expected_paths)


def expect_failure(label: str, base: pathlib.Path, mutate) -> None:
    with tempfile.TemporaryDirectory() as tmpdir:
        copy_dir = pathlib.Path(tmpdir) / "archive"
        shutil.copytree(base, copy_dir)
        mutate(copy_dir)
        try:
            verify_archive(copy_dir, check_repo_links=False)
        except AssertionError as exc:
            print(f"NEGATIVE PASS [{label}]: failed as expected ({exc})")
            return
    raise SystemExit(f"SELF-TEST FAILED [{label}]: verify_archive unexpectedly passed")


def run_self_test(base: pathlib.Path) -> int:
    def mutate_missing_asset(d: pathlib.Path) -> None:
        (d / "assets/wireframe-visual-review-previous.html").unlink()

    def mutate_altered_png(d: pathlib.Path) -> None:
        png = d / "assets/agent-symbol-approved.png"
        raw = bytearray(png.read_bytes())
        raw[-1] ^= 0xFF
        png.write_bytes(bytes(raw))

    def mutate_missing_page(d: pathlib.Path) -> None:
        (d / "pages/39-azync-master-wireframe-visual-review.md").unlink()

    def mutate_extra_asset(d: pathlib.Path) -> None:
        (d / "assets/extra-uninventoried.txt").write_text("unexpected", encoding="utf-8")

    expect_failure("missing_asset", base, mutate_missing_asset)
    expect_failure("altered_png_byte", base, mutate_altered_png)
    expect_failure("missing_readable_page", base, mutate_missing_page)
    expect_failure("extra_uninventoried_asset", base, mutate_extra_asset)
    print("PASS: self-test verified 4/4 failure cases in temporary copy; original archive untouched.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify SPACE-RD-IMPORT offline archive.")
    parser.add_argument("--self-test", action="store_true", help="Run negative checks on temporary archive copies.")
    args = parser.parse_args()
    if args.self_test:
        return run_self_test(BASE)
    pages, assets = verify_archive(BASE)
    print(
        f"PASS: {pages} pages, {pages} empty/untruncated comment reads, exact transforms, "
        f"0 remote links, {assets} verified on-disk assets (connector + browser receipts), inventory matched."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
