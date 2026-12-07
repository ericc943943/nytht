# 義工手冊（英文）：跟 volunteer_zh.py 同樣的架構。改內容後執行：python3 guide/src/build.py volunteer_en
# 網址：/guide/volunteer-en（共通篇）、/guide/volunteer-en-lamp …；截圖 ve_*.webp 是英文介面的後台
from volunteer_zh import img, step, full, B, BG, BO

MANUAL = {
    "slug": "volunteer-en",
    "lang": "en",
    "title": "Volunteer Manual: Registration Admin",
    "cover_sub": "Finding registrations, receiving payments, handing over, lamp cards, lists",
    "footer": "New York Hua Lian Tsu Hui Temple · Registration Admin · Volunteer Manual",
    "back": ("/admin", "← Back to admin"),
    "other_lang": ("/guide/volunteer", "中文"),
    "pdf_name": "Volunteer_Manual",
    "updated": "December 2026",
}

SECTIONS = [
# ───────────────────────── Getting started ─────────────────────────
{
"id": "common", "file": "volunteer-en", "name": "Getting Started", "short": "Getting started",
"desc": "Logging in, finding registrations, receiving payments (cash, check, part payment), handing over, records, lists",
"body": f"""
<div class="box"><div>Admin site: <span class="url">register.nytht.org/admin</span></div>
<div><small>Works on phones, tablets and computers. If the text is small, press "Larger text"; for Chinese, press "中文".</small></div>
<a class="go" href="/admin">Go to admin</a></div>

<div class="box warn"><b>Everyday work:</b><ul>
<li><b>Find the registration</b>: press "Scan" and scan the devotee's form, or type a phone number, registration number or name.</li>
<li><b>Receive payment</b>: cash or check, then press "Confirm". Sign the paper form and cut off the receipt for the devotee.</li>
<li><b>End of shift</b>: "Money" → "My collections" to check the money you hold → "Hand over" to give it to the temple head (or whoever the temple has set to check money in).</li></ul>
<b>What differs between items</b> (lamp cards, bundles, registers) is in the other sections: Lamp Lighting, Li Dou, Universal Deliverance Ceremony and Treasury Repayment &amp; Blessing.</div>
<p class="note"><small>All screenshots use sample data; names, phone numbers and addresses are made up. Devotees' names usually appear in Chinese.</small></p>

<h2>1. Logging in</h2>
{step(1, "Tap your name", "<p>Everyone's name is listed. Tap your own.</p>", "ve_login.webp")}
{step(2, "Enter your PIN", f"""<p>Enter your PIN (4–8 digits) and press {B("Log in")}.</p>
<ul><li>The first time, you will be asked to change it to a PIN only you know, and to enter your email.</li>
<li>After 8 wrong tries it locks for 15 minutes. If you need in sooner, ask the temple head or the website admin to reset it.</li></ul>""", "ve_pin.webp")}
{step(0, "The buttons at the top", """<ul><li><b>中文</b>: switch to Chinese. <b>Larger text</b>: bigger text.</li>
<li><b>Signups</b>: the registration cards; this is where you usually work. <b>Lists</b>: the registers for each item, ready to print.</li>
<li><b>Money</b>: hand over, my collections. <b>Records</b>: what you have handled. <b>Settings</b>: change your email and PIN.</li>
<li>On the temple's computer or tablet, press <b>Log out</b> when you finish.</li></ul>""", "ve_header.webp")}

<h2>2. Finding a registration</h2>
{step(0, "Tabs, search and filters", """<ul>
<li><b>Tabs</b>: All, Lamps and each ceremony. The grey number is how many; the red number is how many are not fully paid.</li>
<li><b>Search</b>: phone number (the last few digits work), registration number, name or lamp number.</li>
<li><b>Filters</b>: Not paid in full (unpaid or part paid), Paid, Cancelled; the Lamps tab adds Card not collected, and the Di Mu (casting) tab adds Not cast.</li></ul>""", "ve_bar.webp")}
{step(0, "\"Scan\" is fastest", f"""<p>Press {B("Scan")} next to the search box and point it at the QR code on the form or the receipt; that registration opens. The first time, it asks to use the camera; press "Allow".</p>
<div class="box warn"><b>Press "Scan" inside the admin site, not your phone's camera app.</b> The camera app opens the devotee's look-up page, not the admin site.</div>
<p>If the camera won't open, type the registration number from the receipt.</p>""", "v_en_scan.webp")}

<h2>3. Reading a registration card</h2>
{step(0, "Each registration is one card", """<ul>
<li>At the top: the <b>registration number</b> (L lamps, D Li Dou, F ceremony, K treasury repayment), the item and when it was submitted.</li>
<li>Status: red <b>Unpaid</b>, yellow <b>Part paid</b>, green <b>Paid</b>, grey <b>Cancelled</b>.</li>
<li>Tags: "Edited by devotee" means the devotee changed it; "Add-on to …" means the same household added more later.</li>
<li>In the middle are the contact person and everyone registered. Lunar and Western birthdays share one line (on a narrow phone they wrap onto two). A family member who lives elsewhere has their own address under their name.</li>
<li>At the bottom, the <b>amount due</b> and the payment button.</li>
<li>Small links at the bottom: <b>Print form</b>; less common actions (such as cancelling) are under <b>More</b> on the right.</li></ul>""", "ve_card_unpaid.webp")}

<h2>4. Receiving cash</h2>
{step(1, "Check the amount", "<p>Compare the registration number and the amount due on the devotee's form with the card. The devotee may have edited it, so <b>go by the amount on the screen</b>.</p>")}
{step(2, "Press \"Receive payment\"", f"""<p>Press {BG("Receive payment")}. "Amount this time" is already filled in with the amount due. Choose <b>Cash</b> and press {BG("Confirm")}. It records that you handled it.</p>""", "ve_pay_cash.webp")}
{step(3, "Sign the paper and cut off the receipt", """<p>At the bottom of the form, write the amount received, tick cash or check, sign and date it. Do the same on the receipt. Cut along the dotted line and give the bottom part (the receipt) to the devotee; keep the top part at the temple.</p>
<p>If the devotee didn't bring the form, press "Print form" at the bottom of the card.</p>""")}

<h2>5. Taking part of the payment</h2>
{step(0, "Part payment is fine", f"""<p>After pressing {BG("Receive payment")}, change "Amount this time" to what you actually received, then press Confirm.</p>
<ul><li>The card turns yellow, <b>Part paid</b>, and shows what has been paid and what is still due.</li>
<li>Next time, press {BG("Receive more ($… due)")} to take the rest.</li>
<li>Every payment is listed at the bottom of the card: who received it, cash or check, and how much.</li></ul>""", "ve_partial.webp")}

<h2>6. Receiving a check</h2>
{full("v_check_en.svg")}
{step(0, "Copy what is printed on the check", f"""<p>After pressing {BG("Receive payment")}, choose <b>Check</b> and fill in four boxes:</p>
<ul><li><b>Name on check</b>: the name printed at the top left, spelled exactly as printed (usually in English). Not the "Pay to the order of" line; that is the temple.</li>
<li><b>Check no.</b>: the number at the top right.</li>
<li><b>Check amount</b>: the amount of the whole check.</li>
<li><b>Amount used</b>: how much of the check pays for this registration. It is filled in for you.</li></ul>
<p>Below, it says "This time $…: check $…". If that's right, press Confirm.</p>""", "ve_pay_check.webp")}
{step(0, "Check doesn't cover it?", """<p>Red text appears: "+ cash $… (collect in cash)". Collect the difference in cash, then press Confirm. It is recorded as check + cash. A check that is short can't be counted as paid in full; if the devotee has no cash, change "Amount this time" to the check amount and record it as a part payment.</p>""", "ve_pay_check_short.webp")}
{step(0, "One check for several forms", f"""<p>When you take the next one and choose check, the "Recent check" and its balance appear. Just press {BO("Use this")}. You can also type the same number and name yourself.</p>""", "ve_sugg.webp")}
{step(0, "Balance left on the check, not used again?", """<p>For example, the devotee wants the extra to be a donation: tick "Check won't be used again — record what the balance is for" and write it under "Purpose", e.g. "Donation". If it will pay for another form, leave it unticked.</p>""", "ve_extra.webp")}
{step(0, "A check someone else received", """<p>You only see checks you received today. If the number and name match a check someone else received, a "Code" box appears:</p>
<ul><li>Ask the devotee for the <b>receipt</b> of a form that check paid for, and enter the 4-digit receipt code on it. If it's right, you can use the balance.</li>
<li>No receipt, or locked after 3 wrong tries: ask finance or the temple head to handle it.</li>
<li>If the name is similar but not the same, it reminds you to copy the spelling on the check.</li></ul>""", "ve_code.webp")}

<h2>7. Fixing a payment</h2>
{step(0, "\"Edit\" and \"Remove\" next to each payment", """<ul>
<li><b>Edit</b>: the payment method or check details were wrong (e.g. wrong number, or it was actually a check). The amount, date and who received it stay the same.</li>
<li><b>Remove</b>: the money was not actually received, or is being refunded. If the amount was wrong, remove it and take the payment again.</li>
<li>You can only change payments you received; for others, ask finance or the temple head.</li>
<li><b>Payments already handed over can't be changed</b>; ask the temple head or finance.</li>
<li>Every change is recorded.</li></ul>""", "ve_paid.webp")}

<h2>8. Handing over (giving the money to the temple head)</h2>
<div class="box">The cash and checks you receive go to the temple head (or whoever the temple has set to check money in, such as finance). Once they check it in, it is their responsibility. There are two ways: <b>check in here, in person</b> (they enter a check-in code on your phone) or <b>hand over</b> (send first; they check it in later with their own account).</div>
{step(1, "Press \"Money\" and tick what you're handing over", f"""<p>Press <b>Money</b> at the top; it opens on the "Hand over" tab. "Payments I'm holding" lists every cash payment and every check you received, all ticked, with the total below. Untick anything you're not handing over this time.</p>
<p>Count the cash and checks in hand; when they match the total, go on.</p>""", "ve_ho_mine.webp")}
{step(2, "In person: they enter the code", f"""<p>Press {BO("Check in here, in person")}; if several people can check in, tap who first. Then give them your phone.</p>
<ul><li>They count the cash and checks, <b>enter their own check-in code</b> and press {B("Check in")}.</li>
<li>The code is theirs. Please don't watch or type it for them. It is not kept on your phone.</li>
<li>After 3 wrong tries it locks; use "Hand over" (send first) this time.</li></ul>""", "ve_ho_hand.webp")}
{step(3, "\"Checked in\" means you're done", """<p>The money is no longer counted as yours. The record notes it was checked in on your phone.</p>""", "ve_ho_done.webp")}
{step(0, "Hand over: choose who it's for", f"""<ul><li>If they aren't there or haven't set a check-in code, press {B("Hand over")}, choose <b>who you are handing it to</b> (temple head, deputy or finance), press {B("Hand over")} again, then give the cash and checks to that person.</li>
<li>Only the person you chose (and the temple head) can check this one in.</li></ul>""", "ve_ho_send.webp")}
{step(0, "Waiting to be checked in", f"""<ul><li>It shows "Handed to 堂主 — waiting to be checked in". Until then, the money still counts as yours; if you sent the wrong ones, press "Withdraw".</li>
<li>When you later hand it over in person, you can press {B("Check in here, in person")} here and have them enter the code.</li>
<li>If something is wrong (e.g. a check is missing), they return it with a reason. Sort it out together and send it again.</li></ul>""", "ve_ho_after.webp")}
{step(0, "Hand-over and deposit records", """<p>Every hand-over is listed below: waiting to be checked, handed over or returned, with who it went to and who checked it in. Once handed over or checked in, those payments can't be edited.</p>""", "ve_ho_recs.webp")}

<h2>9. Cancelling a registration</h2>
<div class="step"><div class="txt"><ul>
<li>The devotee isn't coming after all: press "More" → "Cancel registration" at the bottom of the card → "Confirm". Lamp places are released for others.</li>
<li>Only registrations with <b>no payments</b> can be cancelled. If money was received, remove the payment first (or ask finance to handle the refund).</li>
<li>Cancelled by mistake: filter "Cancelled", find it and press "Restore registration".</li></ul></div>{img("ve_card_more.webp")}</div>

<h2>10. Records</h2>
{step(0, "What you have handled", "<p>Press \"Records\" at the top to see payments, payment edits, lamp cards and cancellations you handled, newest first. Tap a registration number to open it. Records can't be deleted or changed.</p>", "ve_log.webp")}

<h2>11. Lists</h2>
{step(0, "Choose the item, then the list", f"""<p>Press "Lists" at the top:</p>
<ul><li><b>Which item?</b> Lamps, each ceremony, Li Dou or treasury repayment, the same as the tabs on the Signups page.</li>
<li>Then tap the list you want (e.g. for Lamps: "Lamp register" or "Annual Tai Sui table"), and the date if there are several.</li>
<li><b>Sort by</b>: lamp number, registration no. (families together) or zodiac sign.</li>
<li><b>Who to list?</b> Everyone (paid and unpaid listed separately), paid only, or not paid in full.</li></ul>
<p>Press {B("Print")} when ready, and "Back to signups" when done. Each item's lists are described in its own section. Only items that are open appear.</p>""", "ve_report_ctl.webp")}
{step(0, "Paid and unpaid listed separately", """<p>A list has a "Paid" part and a "Not paid in full" part. Next to the unpaid heading is "See unpaid registrations →": it takes you back to Signups showing only this item's unpaid registrations, so you can call or collect.</p>""", "ve_rep_lamp.webp")}

<h2>12. Money: end-of-shift check</h2>
{step(0, "My collections", """<p>Press "Money" → "My collections", press "Today" under "Only payments received on one day?", then "Print". At the top are the cash and checks you received and where they are now (with you, waiting to be checked, handed over); below, which forms each check paid for. You can also pick one item's money.</p>
<p>Check it against the cash and checks in hand, then go back to the "Hand over" tab.</p>""", "ve_acct_ctl.webp", "ve_rep_money.webp")}

<h2>13. Changing your email and PIN</h2>
{step(0, "Press \"Settings\"", f"""<ul><li><b>My email</b>: change it and press "Save my email".</li>
<li><b>My PIN</b>: enter your current PIN and the new PIN (twice), then press {B("Update my PIN")}.</li>
<li>Forgot your PIN? Ask the temple head or the website admin to reset it.</li></ul>""", "ve_settings.webp")}

<h2>14. The temple's shared tablet</h2>
{step(0, "A tablet for devotees to register on site", """<p>Set it as a shared device so devotees' details aren't kept on it:</p>
<ul><li>To set it: on the tablet, open register.nytht.org and press the small link at the very bottom, "Set as shared device" → "OK".</li>
<li>Afterwards, the bottom says "Shared device: nothing is kept on this tablet".</li>
<li>After a devotee submits, have them print it or take a photo of the form with their own phone, then press "Next person". It also clears itself if left alone.</li>
<li>To undo: on the tablet, open register.nytht.org/?kiosk=0 (there is no button for this on the tablet, so devotees can't press it).</li></ul>""", "v_en_kiosk_footer.webp")}

<h2>15. Roles</h2>
<p><small>The temple head, deputy and finance have a separate admin manual.</small></p>
<table class="roles"><tr><th>Role</th><th>What they can do</th></tr>
<tr><td>Volunteer</td><td>Find registrations, receive payments, hand over, give lamp cards, enter bundles, cancel. Sees only the payments and checks they received.</td></tr>
<tr><td>Website admin</td><td>Everything a volunteer can, plus opening/pausing registration, changing prices and managing volunteer accounts. Doesn't see other people's payments.</td></tr>
<tr><td>Finance</td><td>Everything a volunteer can, plus seeing everyone's payments, handling checks others received and changing payments others received.</td></tr>
<tr><td>Deputy</td><td>Most of what the temple head can do. Only one.</td></tr>
<tr><td>Temple head</td><td>Everything, including checking in hand-overs and deposits. Only one.</td></tr></table>
"""},
# ───────────────────────── Lamp lighting ─────────────────────────
{
"id": "lamp", "file": "volunteer-en-lamp", "name": "Lamp Lighting", "short": "Lamp lighting",
"desc": "Lamp numbers, lamp cards (from the 9th day of Lunar New Year), waitlist, add-ons, lamp register, annual Tai Sui table",
"body": f"""
<div class="box">Lamp registration numbers start with <b>L</b>. Payments, hand-over and cancelling are the same as in Getting Started; this section covers what is specific to lamps.</div>

<h2>1. The lamp card</h2>
{step(0, "Lamp numbers for each person", """<ul>
<li>Each person shows name, gender, zodiac, age and birthday (lunar and Western), with the lamp numbers below.</li>
<li>Lamp numbers: <b>G</b> Blessing lamp, <b>W</b> Wenchang lamp, <b>T</b> Taisui lamp, <b>C</b> Wealth lamp, then row and number, e.g. G010104.</li>
<li>When a lamp type is full it says "Waitlist"; see section 3.</li>
<li>The lamp year is in the item name (e.g. 2027, Year of the Goat).</li></ul>""", "ve_lamp_paid_before.webp")}

<h2>2. Giving out lamp cards (from the 9th day of Lunar New Year)</h2>
<div class="box warn">Lamp cards are blessed and given out together from <b>the 9th day of Lunar New Year (the Jade Emperor's Birthday)</b>, which is <b>Feb 14</b> in 2027. Before then, paid cards show a grey "Cards from Feb 14".</div>
{step(1, "Find the registration", "<p>Press \"Scan\" and scan the receipt, or type the registration number or phone number from the receipt.</p>")}
{step(2, "Check the lamp numbers and give the card", f"""<p>Check the lamp numbers, give the lamp card to the devotee, press the brown <span class="btn" style="background:#7a5a1e">Give lamp card to devotee</span> → "Confirm".</p>""", "ve_lamp_card_after.webp")}
{step(3, "The card shows \"Card collected\"", """<ul><li>With the date and who gave it. When family members collect separately, you can see at a glance whether it was given.</li>
<li>Only fully paid registrations can get cards. Given by mistake? Press "Change back to card not collected".</li>
<li>The "Card not collected" filter shows who has paid but not yet collected.</li>
<li>For lamps registered after the 9th day, the blessing and cards are arranged separately; ask the devotee to contact the temple.</li></ul>""", "ve_lamp_card_given.webp")}

<h2>3. Waitlist and add-ons</h2>
<div class="step"><div class="txt"><ul>
<li><b>Waitlist</b>: when lamps are full, that lamp says "Waitlist" and the card has a "Waitlisted" tag. When someone cancels and places open up, press "Assign waitlisted lamps" at the bottom of the card, then call the devotee with the new lamp number.</li>
<li><b>Add-ons</b>: if a devotee wants more lamps after paying, they fill in another form and get a new number, tagged "Add-on to L…". Payments and cards are separate for each.</li></ul></div></div>

<h2>4. Lists</h2>
{step(0, "Lamp register", """<p>"Lists" → "Lamps" → "Lamp register": everyone lighting lamps and their lamp numbers, by lamp type, for making lamp cards and placing lamps.</p>
<ul><li>Choose "Separate by lamp type", "Summary (one row per person)" or a single lamp type.</li>
<li>Sort by lamp number, registration number (families together) or zodiac sign.</li>
<li>You can choose whether to include unpaid ones.</li></ul>""", "ve_rep_lamp.webp")}
{step(0, "Annual Tai Sui table", """<p>"Lists" → "Lamps" → "Annual Tai Sui table": which zodiac signs are affected by Tai Sui this year and what to do, ready to print and post. Below is a list of people who registered and are advised to light the Taisui lamp but haven't, so you can call to remind them.</p>""", "ve_rep_taisui.webp")}
"""},
# ───────────────────────── Li Dou ─────────────────────────
{
"id": "lidou", "file": "volunteer-en-lidou", "name": "Li Dou", "short": "Li Dou",
"desc": "Spring and Autumn Blessing Ceremonies (Li Dou): the card and the Li Dou list",
"body": f"""
<div class="box">Li Dou registration numbers start with <b>D</b>. Spring Li Dou is before the Universal Deliverance Ceremony and Autumn Li Dou after it; each has its own tab. Payments, hand-over and cancelling are the same as in Getting Started.</div>

<h2>1. The Li Dou card</h2>
{step(0, "Each person's Dou lamps", """<ul>
<li>Each person shows name, gender, zodiac and birthday.</li>
<li>Below are the Dou lamps they chose; one person can have several.</li>
<li>Amount due is the price of every Dou lamp chosen, added up.</li>
<li>Prices are recorded when they register, so later price changes don't affect them.</li></ul>""", "ve_dou_card.webp")}

<h2>2. Li Dou list</h2>
{step(0, "Who is under each Dou lamp", """<p>"Lists" → choose the Li Dou event → "Li Dou list": grouped by Dou lamp, listing each person's name, gender, zodiac and birthday. At the top: how many people and how many Dou lamps.</p>""", "ve_rep_lidou.webp")}
"""},
# ───────────────────────── Universal Deliverance Ceremony ─────────────────────────
{
"id": "pudu", "file": "volunteer-en-pudu", "name": "Universal Deliverance Ceremony", "short": "Deliverance Ceremony",
"desc": "Golden Mother Birthday Blessing & Universal Deliverance Ceremony: Lotus Lamps, memorial tablets, food offering",
"body": f"""
<div class="box">Ceremony registration numbers start with <b>F</b>. One registration can have three items: <b>Lotus Lamp</b>, <b>memorial tablets</b> and <b>food offering</b>. Payments, hand-over and cancelling are the same as in Getting Started.</div>

<h2>1. The ceremony card</h2>
{step(0, "The three items are listed separately", """<ul>
<li><b>Lotus Lamp</b>: each person's name, zodiac, age and birthday.</li>
<li><b>Memorial tablets</b>: what goes on the tablet (e.g. 先父 周大同, 周氏歷代祖先), dates of birth and passing, and the <b>sponsor</b> (the living family member registering the tablet).</li>
<li><b>Food offering</b>: name and donation (any amount).</li>
<li>Amount due = Lotus Lamps + tablets + food offering.</li></ul>
<p>On the ceremony tab you can show just one item (memorial tablets, Lotus Lamp or food offering).</p>""", "ve_fahui_card.webp")}

<h2>2. Lists</h2>
{step(0, "Three registers", """<p>"Lists" → choose the ceremony, then the list:</p><ul>
<li><b>Lotus Lamp register</b>: everyone lighting a Lotus Lamp.</li>
<li><b>Memorial tablet list</b>: grouped by type (deceased family member, ancestors, karmic creditors, land guardian spirit and so on), for writing the tablets.</li>
<li><b>Food offering list</b>: who offered and how much.</li></ul>""", "ve_rep_chaodu.webp", "ve_rep_lotus.webp")}
"""},
# ───────────────────────── Treasury Repayment & Blessing ─────────────────────────
{
"id": "huanku", "file": "volunteer-en-huanku", "name": "Treasury Repayment & Blessing", "short": "Treasury repayment",
"desc": "Di Mu's Birthday, Tian She Ri and Kai Tian Men: entering bundles after casting, not yet cast, fixed price per person, treasury repayment list",
"body": f"""
<div class="box">Treasury repayment (Di Mu ceremony) registration numbers start with <b>H</b>. There are two ways of pricing:
<ul><li><b>Casting</b> (e.g. Di Mu's Birthday 地母聖誕): each person lights one Lotus Lamp, plus treasury money at a price per bundle; the number of bundles is decided by casting divination blocks at the temple.</li>
<li><b>Fixed price per person</b> (e.g. Tian She Ri 天赦日, Kai Tian Men 開天門): one price per person, no bundles.</li></ul>
Devotees fill in the registration themselves. A household shares one form and one contact person, but each person casts separately and has their own bundles (family or friends can cast on their behalf). Payments, hand-over and cancelling are the same as in Getting Started.</div>

<h2>1. The card when casting</h2>
{step(0, "\"Not yet cast\"", """<ul>
<li>Below each person are the bundles, e.g. "Bundles 6". Anyone who hasn't cast shows red <b>Not yet cast</b>, and the top right of the card says how many haven't cast.</li>
<li>While anyone hasn't cast, the amount says "Due so far": only the Lotus Lamps and the treasury money already cast. The rest is added after casting.</li>
<li>You can take the amount due so far now and the treasury money after casting (see "Part payment" in Getting Started).</li></ul>""", "ve_ku_card.webp")}

<h2>2. Entering bundles after casting</h2>
{step(1, "Press \"Enter bundles\"", "<p>Next to that person, press \"Enter bundles\" (or \"Change\" if there already are some), type the number of bundles and press \"Save\".</p>", "ve_ku_edit.webp")}
{step(2, "The amount updates", """<ul><li>The amount due adds the treasury money. Payments already received stay the same; the card shows what is still due, and you press "Receive more" for the rest.</li>
<li>Entered the wrong number? Press "Change" again, or set it back to not yet cast. Every change is recorded in the history.</li></ul>""", "ve_ku_after.webp")}
{step(0, "Finding who hasn't cast", "<p>Press the <b>Not cast</b> filter at the top to list only registrations where someone hasn't cast yet.</p>", "ve_ku_filter.webp")}

<h2>3. Fixed price per person</h2>
{step(0, "Tian She Ri and Kai Tian Men", "<p>The card says \"$… per person\", with no bundles and no casting. Amount due = number of people × the price per person.</p>", "ve_ku_fixed.webp")}

<h2>4. Treasury repayment list</h2>
{step(0, "Bundles, amount due, paid and outstanding", """<p>"Lists" → choose the treasury item (and the date if there are several) → "Treasury repayment list": each person's zodiac, address and bundles, and each form's amount due, paid and outstanding. At the top: how many people, how many bundles and how many haven't cast.</p>""", "ve_rep_huanku.webp")}
"""},
]
