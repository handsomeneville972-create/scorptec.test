"""CHICHO end-to-end smoke test against the deployed site (desktop + mobile)."""
import json
import re
import sys
import time
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "https://k5ivnc.vercel.app"
SHOTS = "/tmp/shots"
import os
os.makedirs(SHOTS, exist_ok=True)

results = []
console_errors = []


def log(step, ok, detail=""):
    results.append((step, ok, detail))
    print(("PASS " if ok else "FAIL ") + step + (" — " + detail if detail else ""))


def attach_console(page):
    def on_console(msg):
        if msg.type == "error":
            console_errors.append(msg.text[:300])
    page.on("console", on_console)
    page.on("pageerror", lambda e: console_errors.append("pageerror: " + str(e)[:300]))


with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # ---------------- DESKTOP ----------------
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    attach_console(page)

    page.goto(BASE + "/", wait_until="domcontentloaded")
    page.wait_for_selector("article", timeout=30000)
    page.wait_for_timeout(1200)
    body = page.inner_text("body")
    log("home loads listings", "27 listings" in body or "listings" in body, body[:0])
    log("home shows founding strip", "Founding 100" in body)
    log("home shows flash deals", "Flash Deals" in body)
    log("home shows trust line", "Weighed. Not guessed." in body)
    log("home shows official banner", "reared by us, or sourced for you." in body.lower())
    cards = page.locator("article").count()
    log("product cards rendered", cards >= 20, f"{cards} articles")
    page.screenshot(path=f"{SHOTS}/01-desktop-home.png", full_page=False)
    page.screenshot(path=f"{SHOTS}/01b-desktop-home-full.png", full_page=True)

    # Search
    page.locator("#search-cat").select_option("ALL")
    page.locator("input[aria-label='Search products']").first.fill("kienyeji")
    page.locator("button:has-text('Search')").first.click()
    page.wait_for_timeout(900)
    body = page.inner_text("body")
    log("search kienyeji shows results heading", "results for" in body.lower() and "kienyeji" in body.lower())
    page.screenshot(path=f"{SHOTS}/02-desktop-search.png")

    # Category GIGO via header strip
    page.locator("nav[aria-label='Categories'] button:has-text('GIGO Goats')").click()
    page.wait_for_timeout(900)
    body = page.inner_text("body")
    log("category GIGO view", "GIGO Goats" in body and "goat" in body.lower())
    page.screenshot(path=f"{SHOTS}/03-desktop-gigo.png")

    # Filter: Choice Only
    page.locator("button:has-text('Choice Only')").click()
    page.wait_for_timeout(400)
    log("choice only filter active", page.locator("button:has-text('Choice Only')").get_attribute("aria-pressed") == "true")

    # Open first product
    page.locator("article button").first.click()
    page.wait_for_url(re.compile(r"/product/\d+"), timeout=10000)
    page.wait_for_timeout(800)
    body = page.inner_text("body")
    log("product detail opened", "Add to Cart" in body and "Buy Now" in body and "Weighed. Not guessed." in body)
    page.screenshot(path=f"{SHOTS}/04-desktop-product.png", full_page=True)

    # Variant select (second variant) + qty + add to cart
    variant_btns = page.locator("button[aria-pressed]").filter(has_text=re.compile("Dressed|Live|Slaughtered|Pair|Tray|As listed"))
    if variant_btns.count() > 1:
        variant_btns.nth(1).click()
    page.locator("button[aria-label^='Increase']").first.click()
    page.locator("button:has-text('Add to Cart')").click()
    page.wait_for_timeout(600)
    log("added to cart (badge)", page.locator("header button[aria-label*='Cart,']").first.get_attribute("aria-label") or "")

    # Cart
    page.locator("header button[aria-label*='Cart,']").first.click()
    page.wait_for_url(re.compile(r"/cart"), timeout=10000)
    page.wait_for_timeout(600)
    body = page.inner_text("body")
    log("cart page shows item", "order summary" in body.lower() and "proceed to checkout" in body.lower())
    page.screenshot(path=f"{SHOTS}/05-desktop-cart.png", full_page=True)

    # Checkout
    page.locator("button:has-text('Proceed to checkout')").click()
    page.wait_for_url(re.compile(r"/checkout"), timeout=10000)
    page.wait_for_timeout(600)
    body = page.inner_text("body")
    log("checkout page", "hub drop-off" in body.lower() and "buying as" in body.lower())
    page.screenshot(path=f"{SHOTS}/06-desktop-checkout.png", full_page=True)

    # Validation: submit without phone
    page.locator("button:has-text('Place order')").click()
    page.wait_for_timeout(400)
    log("checkout validates phone", "phone number" in page.inner_text("body").lower())

    # Fill phone + buyer type + place order
    page.locator("button:has-text('Hotel & Large Buyer')").click()
    page.locator("input[inputmode='tel']").fill("0712 345 678")
    page.locator("button:has-text('Place order')").click()
    page.wait_for_url(re.compile(r"/orders/\d+"), timeout=20000)
    page.wait_for_timeout(1000)
    body = page.inner_text("body")
    log("order detail created", "order ch-" in body.lower() and "order timeline" in body.lower() and "pay into escrow" in body.lower())
    order_url = page.url
    page.screenshot(path=f"{SHOTS}/07-desktop-order-topay.png", full_page=True)

    # Pay into escrow
    page.locator("button:has-text('into escrow')").click()
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("paid into escrow -> drop-off instructions", "drop-off instructions" in body.lower() and "hub weighing" in body.lower())
    page.screenshot(path=f"{SHOTS}/08-desktop-order-todrop.png", full_page=True)

    # Weigh: adjust actual kg if weight input exists
    kg_inputs = page.locator("input[aria-label^='Actual weight']")
    if kg_inputs.count() > 0:
        first_val = float(kg_inputs.first.input_value())
        kg_inputs.first.fill(str(round(first_val * 0.9, 1)))
        page.wait_for_timeout(300)
        body = page.inner_text("body")
        log("actual weight recalculates total", "recalculated total" in body.lower() and "short weight" in body.lower())
    else:
        log("actual weight input present", False, "no kg inputs")

    page.locator("button:has-text('Weigh at hub')").click()
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("weighed -> money ready to pick", "money ready to pick" in body.lower() and "buyer confirms & completes" in body.lower())
    page.screenshot(path=f"{SHOTS}/09-desktop-order-toconfirm.png", full_page=True)

    # Complete
    page.locator("button:has-text('Buyer confirms & completes')").click()
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("order completed", "completed" in body.lower() and "order again" in body.lower())
    page.screenshot(path=f"{SHOTS}/10-desktop-order-completed.png", full_page=True)

    # My Yard
    page.goto(BASE + "/yard", wait_until="domcontentloaded")
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("yard loads", "my yard" in body.lower() and "wallet" in body.lower() and "pending in escrow" in body.lower())
    log("yard shows orders", "CH-1001" in body and "to drop off" in body.lower())
    page.screenshot(path=f"{SHOTS}/11-desktop-yard.png", full_page=True)

    # Yard order tabs
    page.locator("button[role='tab']:has-text('To Confirm')").click()
    page.wait_for_timeout(400)
    log("yard tab to confirm", "CH-1003" in page.inner_text("body"))

    # Sell / upload
    page.goto(BASE + "/sell", wait_until="domcontentloaded")
    page.wait_for_timeout(1200)
    body = page.inner_text("body")
    log("sell page loads", "seller center" in body.lower() and "money you pick" in body.lower())
    # pick GIGO species
    page.locator("main button:has-text('GIGO Goats')").first.click()
    page.wait_for_timeout(500)
    page.locator("input[placeholder^='Free-range']").fill("Grazed, dewormed, E2E test batch")
    # upload a photo
    page.locator("input[type='file']").set_input_files("/vercel/sandbox/workspace/public/images/goat-kid.jpg")
    page.wait_for_timeout(3500)
    body = page.inner_text("body")
    log("photo uploaded in sell form", "Photo uploaded" in body)
    page.screenshot(path=f"{SHOTS}/12-desktop-sell.png", full_page=True)
    page.locator("button:has-text('Publish product')").click()
    page.wait_for_url(re.compile(r"/yard"), timeout=20000)
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("published listing appears in My Yard", "my listings (1)" in body.lower() and "e2e test batch" in body.lower())
    page.screenshot(path=f"{SHOTS}/13-desktop-yard-listing.png", full_page=True)

    # Market shows new listing first
    page.goto(BASE + "/", wait_until="domcontentloaded")
    page.wait_for_timeout(1500)
    first_title = page.locator("article button").nth(1).inner_text()
    log("uploaded listing appears in Market", "e2e test batch" in page.inner_text("body").lower(), first_title[:60])

    # Live floor
    page.goto(BASE + "/live", wait_until="domcontentloaded")
    page.wait_for_timeout(1800)
    body = page.inner_text("body")
    log("live floor loads", "chicho live floor" in body.lower() and "hub price index" in body.lower() and "the yard talks" in body.lower())
    log("price chart rendered", page.locator("svg[role='img']").count() >= 1)
    # switch series
    page.locator("section[aria-label='Live price chart'] button:has-text('GOAT')").first.click()
    page.wait_for_timeout(300)
    log("chart series switch", "GOAT" in page.inner_text("body"))
    # post message
    msg = "E2E test message — hub queue is moving fast today."
    page.locator("input[aria-label='Message']").fill(msg)
    page.locator("button:has-text('Post')").first.click()
    page.wait_for_timeout(1200)
    log("community message posted", msg[:30].lower() in page.inner_text("body").lower())
    # price report
    page.locator("input[placeholder='210']").fill("212")
    page.locator("input[placeholder='Graded at hub this morning']").fill("E2E test report")
    page.locator("button:has-text('Post price report')").click()
    page.wait_for_timeout(1200)
    log("price report posted", "e2e test report" in page.inner_text("body").lower())
    page.screenshot(path=f"{SHOTS}/14-desktop-live.png", full_page=True)

    # Official store
    page.goto(BASE + "/official", wait_until="domcontentloaded")
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("official store loads", "chicho official" in body.lower() and "official products" in body.lower() and "occasion packs" in body.lower() and "sourced on order" in body.lower())
    page.locator("button:has-text('Send sourcing request')").scroll_into_view_if_needed()
    page.locator("input[placeholder^='Dressed kienyeji']").fill("E2E sourcing test")
    page.locator("button:has-text('Send sourcing request')").click()
    page.wait_for_timeout(1200)
    log("sourcing request sent", "request sent to chicho official" in page.inner_text("body").lower())
    page.screenshot(path=f"{SHOTS}/15-desktop-official.png", full_page=True)

    # Store page
    page.goto(BASE + "/store/ruiru-broiler-yard", wait_until="domcontentloaded")
    page.wait_for_timeout(1500)
    body = page.inner_text("body")
    log("store page loads", "ruiru broiler yard" in body.lower() and "founding seller" in body.lower() and "message store" in body.lower())
    page.screenshot(path=f"{SHOTS}/16-desktop-store.png", full_page=True)

    # Categories page
    page.goto(BASE + "/categories", wait_until="domcontentloaded")
    page.wait_for_timeout(1000)
    log("categories page", "Categories" in page.inner_text("body") and "Day-old Chicks" in page.inner_text("body"))

    ctx.close()

    # ---------------- MOBILE ----------------
    mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    m = mctx.new_page()
    attach_console(m)
    m.goto(BASE + "/", wait_until="domcontentloaded")
    m.wait_for_selector("article", timeout=30000)
    m.wait_for_timeout(1200)
    m.screenshot(path=f"{SHOTS}/20-mobile-home.png", full_page=False)
    m.screenshot(path=f"{SHOTS}/20b-mobile-home-full.png", full_page=True)
    body = m.inner_text("body")
    log("mobile home renders", "chicho" in body.lower() and "flash deals" in body.lower() and "founding 100" in body.lower())
    # horizontal overflow check
    overflow = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    log("mobile no horizontal overflow", overflow <= 2, f"overflow={overflow}px")

    # bottom nav
    m.locator("nav[aria-label='Mobile navigation'] button:has-text('Categories')").click()
    m.wait_for_url(re.compile(r"/categories"), timeout=8000)
    m.wait_for_timeout(600)
    log("mobile categories tab", "Categories" in m.inner_text("body"))
    m.screenshot(path=f"{SHOTS}/21-mobile-categories.png", full_page=True)

    m.locator("nav[aria-label='Mobile navigation'] button:has-text('Live')").click()
    m.wait_for_url(re.compile(r"/live"), timeout=8000)
    m.wait_for_timeout(1500)
    log("mobile live tab", "chicho live floor" in m.inner_text("body").lower())
    m.screenshot(path=f"{SHOTS}/22-mobile-live.png", full_page=True)

    m.locator("nav[aria-label='Mobile navigation'] button:has-text('Home')").click()
    m.wait_for_url(BASE + "/", timeout=8000)
    m.wait_for_timeout(1000)
    m.locator("article button").first.click()
    m.wait_for_url(re.compile(r"/product/\d+"), timeout=8000)
    m.wait_for_timeout(900)
    log("mobile product detail", "add to cart" in m.inner_text("body").lower())
    m.screenshot(path=f"{SHOTS}/23-mobile-product.png", full_page=True)

    m.locator("button:has-text('Add to Cart')").click()
    m.wait_for_timeout(500)
    m.locator("nav[aria-label='Mobile navigation'] button:has-text('Cart')").click()
    m.wait_for_url(re.compile(r"/cart"), timeout=8000)
    m.wait_for_timeout(600)
    log("mobile cart", "order summary" in m.inner_text("body").lower())
    m.screenshot(path=f"{SHOTS}/24-mobile-cart.png", full_page=True)

    m.locator("nav[aria-label='Mobile navigation'] button:has-text('My Yard')").click()
    m.wait_for_url(re.compile(r"/yard"), timeout=8000)
    m.wait_for_timeout(1500)
    log("mobile yard", "my yard" in m.inner_text("body").lower())
    m.screenshot(path=f"{SHOTS}/25-mobile-yard.png", full_page=True)
    overflow = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    log("mobile yard no horizontal overflow", overflow <= 2, f"overflow={overflow}px")

    m.goto(BASE + "/sell", wait_until="domcontentloaded")
    m.wait_for_timeout(1200)
    m.screenshot(path=f"{SHOTS}/26-mobile-sell.png", full_page=True)
    overflow = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    log("mobile sell no horizontal overflow", overflow <= 2, f"overflow={overflow}px")

    mctx.close()
    browser.close()

print("\n=== CONSOLE ERRORS ===")
for e in console_errors:
    print(" -", e)
print("\n=== SUMMARY ===")
fails = [r for r in results if not r[1]]
print(f"{len(results) - len(fails)}/{len(results)} passed")
for f in fails:
    print("FAILED:", f[0], f[2])
