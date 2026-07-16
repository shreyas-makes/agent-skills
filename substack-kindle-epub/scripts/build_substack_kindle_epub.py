#!/usr/bin/env python3
import argparse
import re
import shutil
import subprocess
import time
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlparse
from zipfile import ZipFile

import requests
from bs4 import BeautifulSoup, Tag
from PIL import Image, ImageDraw, ImageFont, UnidentifiedImageError


USER_AGENT = "Mozilla/5.0 personal offline substack kindle epub builder"


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "substack"


def request(session, url, **kwargs):
    for attempt in range(8):
        r = session.get(url, timeout=45, **kwargs)
        if r.status_code != 429:
            return r
        time.sleep(4 * (attempt + 1))
    return r


def parse_sitemap(session, url, seen=None):
    seen = seen or set()
    if url in seen:
        return []
    seen.add(url)
    r = request(session, url)
    r.raise_for_status()
    root = ET.fromstring(r.text)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [loc.text for loc in root.findall(".//sm:loc", ns) if loc.text]
    posts = [loc for loc in locs if "/p/" in urlparse(loc).path]
    if posts:
        return posts
    nested = []
    for loc in locs:
        if loc.endswith(".xml"):
            nested.extend(parse_sitemap(session, loc, seen))
    return nested


def archive_urls(session, base, sort):
    urls = []
    seen = set()
    offset = 0
    while True:
        params = {"search": "", "offset": offset, "limit": 50}
        if sort:
            params["sort"] = sort
        r = request(session, f"{base}/api/v1/archive", params=params)
        if r.status_code != 200:
            return urls
        batch = r.json()
        if not batch:
            return urls
        for post in batch:
            slug = post.get("slug")
            if slug and slug not in seen:
                seen.add(slug)
                urls.append(f"{base}/p/{slug}")
        offset += len(batch)


def ordered_urls(session, base, sort):
    sitemap = parse_sitemap(session, f"{base}/sitemap.xml")
    archive = archive_urls(session, base, sort)
    known = {urlparse(url).path.rsplit("/", 1)[-1] for url in archive}
    missing = [url for url in sitemap if urlparse(url).path.rsplit("/", 1)[-1] not in known]
    if missing:
        print(f"archive missed {len(missing)} sitemap posts; appending them", flush=True)
    return archive + missing, len(sitemap)


def page_fallback(session, url):
    r = request(session, url)
    if r.status_code != 200 or len(r.text) < 1000:
        return None
    if "Log in for more" in r.text or "Subscribe to continue" in r.text:
        return None
    soup = BeautifulSoup(r.text, "html.parser")
    body = soup.select_one(".available-content .body.markup, .body.markup, article")
    title = soup.select_one("h1.post-title, h1")
    date = soup.select_one("time[datetime]")
    if not body or not title:
        return None
    return {
        "title": title.get_text(" ", strip=True),
        "url": url,
        "date": date["datetime"] if date and date.has_attr("datetime") else "",
        "cover": None,
        "body": str(body),
    }


def full_post(session, base, url):
    slug = urlparse(url).path.rsplit("/", 1)[-1]
    r = request(session, f"{base}/api/v1/posts/{slug}")
    if r.status_code == 200:
        data = r.json()
        if data.get("audience") != "everyone" or data.get("hidden") or not data.get("body_html"):
            return None
        return {
            "title": data["title"],
            "url": data.get("canonical_url") or url,
            "date": data.get("post_date") or "",
            "cover": data.get("cover_image"),
            "body": data["body_html"],
        }
    return page_fallback(session, url)


def valid_href(href):
    try:
        parsed = urlparse(href)
        if parsed.scheme == "mailto":
            return bool(parsed.path)
        return parsed.scheme in {"http", "https"} and parsed.netloc and "%" not in parsed.netloc
    except ValueError:
        return False


def clean(node):
    for tag in node.select("script, style, noscript, iframe, form, button, source"):
        tag.decompose()
    for tag in node.select("picture"):
        tag.unwrap()
    for tag in node.find_all(True):
        attrs = {}
        for key in ("href", "src", "alt", "title"):
            if tag.has_attr(key):
                attrs[key] = tag[key]
        if "href" in attrs and not valid_href(attrs["href"]):
            attrs.pop("href")
        tag.attrs = attrs


def font(size, bold=False):
    names = [
        "/System/Library/Fonts/Supplemental/Avenir Next.ttc",
        "/System/Library/Fonts/Supplemental/Helvetica Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Helvetica.ttf",
    ]
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


def centered(draw, text, y, fnt, fill):
    x = (1600 - draw.textlength(text, font=fnt)) / 2
    draw.text((x, y), text, font=fnt, fill=fill)


class Builder:
    def __init__(self, args, session, part, posts, total_public, total_skipped):
        self.args = args
        self.session = session
        self.part = part
        self.posts = posts
        self.total_public = total_public
        self.total_skipped = total_skipped
        self.build = args.build_root / f"part-{part:02d}"
        self.images = self.build / "images"
        self.image_cache = {}

    def local_image(self, src, base_url):
        url = urljoin(base_url, src)
        if url in self.image_cache:
            return self.image_cache[url]
        r = request(self.session, url)
        try:
            r.raise_for_status()
        except requests.HTTPError as e:
            print(f"skipping image: {url} ({e.response.status_code})", flush=True)
            self.image_cache[url] = None
            return None

        name = re.sub(r"[^a-zA-Z0-9]+", "-", Path(urlparse(url).path).stem).strip("-") or "image"
        raw = self.images / f"{len(self.image_cache) + 1:03d}-{name}"
        raw.write_bytes(r.content)
        try:
            with Image.open(raw) as img:
                img.thumbnail((self.args.image_px, self.args.image_px))
                if img.mode != "RGB":
                    img = img.convert("RGB")
                out = raw.with_suffix(".jpg")
                img.save(out, "JPEG", quality=self.args.image_quality, optimize=True)
        except UnidentifiedImageError:
            print(f"skipping non-raster image: {url}", flush=True)
            self.image_cache[url] = None
            return None
        finally:
            if raw.exists():
                raw.unlink()
        self.image_cache[url] = str(out.relative_to(self.build))
        return self.image_cache[url]

    def absolutize(self, node, url):
        for a in node.select("a[href]"):
            a["href"] = urljoin(url, a["href"])
        for img in node.select("img"):
            src = img.get("src") or img.get("data-src")
            if src:
                local = self.local_image(src, url)
                if local:
                    img["src"] = local
                else:
                    img.decompose()
                    continue
            for attr in ("srcset", "data-src", "data-srcset", "sizes"):
                img.attrs.pop(attr, None)

    def chapter(self, post, index):
        doc = BeautifulSoup(post["body"], "html.parser")
        if post.get("cover"):
            doc.insert(0, BeautifulSoup("", "html.parser").new_tag("img", src=post["cover"]))
        self.absolutize(doc, post["url"])
        clean(doc)

        section = BeautifulSoup("", "html.parser").new_tag("section", id=f"chapter-{index:03d}")
        h1 = BeautifulSoup("", "html.parser").new_tag("h1")
        h1.string = post["title"]
        section.append(h1)
        if post["date"]:
            meta = BeautifulSoup("", "html.parser").new_tag("p")
            meta["class"] = "meta"
            meta.string = datetime.fromisoformat(post["date"].replace("Z", "+00:00")).strftime("%b %-d, %Y")
            section.append(meta)
        for child in list(doc.children):
            if isinstance(child, Tag):
                section.append(child)
        source = BeautifulSoup("", "html.parser").new_tag("p")
        source["class"] = "source"
        link = BeautifulSoup("", "html.parser").new_tag("a", href=post["url"])
        link.string = "Original article"
        source.append(link)
        section.append(source)
        return section

    def cover(self):
        cover = Image.new("RGB", (1600, 2560), "#f8fcff")
        draw = ImageDraw.Draw(cover)
        centered(draw, self.args.title, 180, font(108, True), "#222222")
        centered(draw, self.args.author, 330, font(52), "#555555")
        imgs = list(self.images.glob("*.jpg"))
        if imgs:
            source = max(imgs, key=lambda p: Image.open(p).size[0] * Image.open(p).size[1])
            with Image.open(source) as img:
                img = img.convert("RGB")
                img.thumbnail((1250, 1250))
                x = (1600 - img.width) // 2
                cover.paste(img, (x, 650))
        out = self.build / "cover.jpg"
        cover.save(out, "JPEG", quality=60, optimize=True)
        return out

    def write(self):
        shutil.rmtree(self.build, ignore_errors=True)
        self.images.mkdir(parents=True)
        soup = BeautifulSoup("<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>", "html.parser")
        for i, post in enumerate(self.posts, 1):
            soup.body.append(self.chapter(post, i))
        html = self.build / f"{self.args.slug}.html"
        css = self.build / "epub.css"
        html.write_text(str(soup), encoding="utf-8")
        css.write_text("body{font-family:serif;line-height:1.5}img{max-width:100%;height:auto}.meta,.source{color:#666;font-size:.9em}", encoding="utf-8")
        cover = self.cover()
        out = self.args.output_dir / f"{self.args.slug}-part-{self.part:02d}.epub"
        subprocess.run(
            [
                "pandoc",
                str(html),
                "-o",
                str(out),
                "--resource-path",
                str(self.build),
                "--css",
                str(css),
                "--metadata",
                f"title={self.args.title}" if self.part == 1 else f"title={self.args.title} - Part {self.part:02d}",
                "--metadata",
                f"author={self.args.author}",
                "--metadata",
                f"source={self.args.source_url}",
                "--epub-cover-image",
                str(cover),
                "--toc",
            ],
            check=True,
        )
        return out


def split_build(args, session, part, posts, total_public, total_skipped):
    out = Builder(args, session, part, posts, total_public, total_skipped).write()
    if out.stat().st_size <= args.max_bytes or len(posts) == 1:
        return [out]
    out.unlink()
    mid = len(posts) // 2
    return split_build(args, session, part, posts[:mid], total_public, total_skipped) + split_build(args, session, part + 1, posts[mid:], total_public, total_skipped)


def validate(epubs):
    checker = shutil.which("epubcheck")
    if not checker:
        print("epubcheck not found; skipped structural validation", flush=True)
        return
    for epub in epubs:
        subprocess.run([checker, str(epub)], check=True)


def self_test():
    assert slugify("Personal Canon!") == "personal-canon"
    assert valid_href("https://example.com/a")
    assert valid_href("mailto:test@example.com")
    assert not valid_href("https://bad%host/a")
    doc = BeautifulSoup("<picture><source srcset='x'><img src='a' srcset='b'></picture><a href='https://bad%host/a' onclick='x'>x</a><script>x</script>", "html.parser")
    clean(doc)
    assert not doc.select("script, picture, source")
    assert doc.img["src"] == "a"
    assert not doc.a.has_attr("href")
    print("self-test passed")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("url", nargs="?")
    parser.add_argument("--title")
    parser.add_argument("--author", default="")
    parser.add_argument("--output-dir", type=Path, default=Path("."))
    parser.add_argument("--max-mb", type=float, default=10)
    parser.add_argument("--image-px", type=int, default=480)
    parser.add_argument("--image-quality", type=int, default=30)
    parser.add_argument("--keep-build", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if not args.url:
        parser.error("url is required unless --self-test is used")

    parsed = urlparse(args.url)
    args.base = f"{parsed.scheme}://{parsed.netloc}"
    args.source_url = args.url
    args.title = args.title or parsed.netloc.removeprefix("www.")
    args.slug = slugify(args.title)
    args.max_bytes = int(args.max_mb * 1024 * 1024)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    args.build_root = args.output_dir / f"build-{args.slug}"
    sort = parse_qs(parsed.query).get("sort", [""])[0]

    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT})
    shutil.rmtree(args.build_root, ignore_errors=True)
    for old in args.output_dir.glob(f"{args.slug}-part-*.epub"):
        old.unlink()

    urls, sitemap_count = ordered_urls(session, args.base, sort)
    posts = []
    for i, url in enumerate(urls, 1):
        post = full_post(session, args.base, url)
        if post:
            posts.append(post)
            print(f"public {len(posts):03d}: {post['title']}", flush=True)
        elif i % 20 == 0:
            print(f"checked {i}/{len(urls)}", flush=True)
        time.sleep(0.12)
    if not posts:
        raise RuntimeError("no accessible public posts found")

    skipped = len(urls) - len(posts)
    outputs = split_build(args, session, 1, posts, len(posts), skipped)
    validate(outputs)
    for out in outputs:
        print(f"wrote {out} ({out.stat().st_size / 1024 / 1024:.1f} MB)", flush=True)
    print(f"included {len(posts)} accessible public posts; skipped {skipped} inaccessible or paid posts from {sitemap_count} sitemap URLs", flush=True)
    if not args.keep_build:
        shutil.rmtree(args.build_root, ignore_errors=True)


if __name__ == "__main__":
    main()
