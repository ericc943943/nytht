# 信眾手冊（英文）：跟 guide_zh.py 同樣的架構。改內容後執行：python3 guide/src/build.py guide_en
# 網址：/guide/en（共通篇）、/guide/en-lamp、/guide/en-lidou、/guide/en-pudu、/guide/en-huanku；PDF guide-en.pdf（全本）、guide-en-*.pdf（各篇）
# 截圖 ge_*.webp：英文介面的報名頁（跟 gz_ 同一套流程）
from volunteer_zh import img, step, full, B, BG, BO

MANUAL = {
    "slug": "guide-en", "lang": "en",
    "title": "Online Registration Guide",
    "cover_sub": "Lamp lighting, Li Dou, the Universal Deliverance Ceremony and Treasury Repayment: register on your phone or computer, then pay at the temple",
    "footer": "New York Hua Lian Tsu Hui Temple · Online Registration Guide · Questions: 718-961-1996",
    "back": ("/", "← Registration home"),
    "other_lang": ("/guide", "中文"),
    "pdf_name": "Tsu_Hui_Temple_Online_Registration_Guide",
    "updated": "December 2026",
}

SECTIONS = [
{
"id": "common", "file": "en", "href": "/guide/en", "name": "Getting Started", "short": "Getting started",
"desc": "Registration steps, using your earlier details, entering birthdays, your form and receipt code, paying, looking up and changing, FAQ",
"body": f"""
<div class="box"><div>Registration site: <span class="url">register.nytht.org</span></div>
<div><small>If the text is too small, press "Larger" at the top right. To switch to Chinese, press "中文" at the top left.</small></div>
<a class="go" href="/">Go to registration</a></div>

<div class="box warn"><b>Before you start, please have ready:</b><ul>
<li>The contact person's name, phone number and address</li>
<li>For each person you are registering: name, gender and date of birth (Western or lunar calendar; the birth hour can be left blank)</li></ul>
Please have one contact person fill in the form for the whole family; family members who live elsewhere can enter their own address (tick the box under that person in the list). Other households need their own form.<br>
<b>What differs between items</b> (choosing lamps, Dou lamps, memorial tablets, bundles) is in the other sections: Lamp Lighting, Li Dou, Universal Deliverance Ceremony and Treasury Repayment.</div>
<p class="note"><small>All screenshots use sample data; names, phone numbers and addresses are made up.</small></p>

<h2>1. How to register</h2>
{step(1, "Choose what to register for", """<p>Each box on the home page is one item: Lamp Lighting, Li Dou, Treasury Repayment & Blessing, and Ceremonies. The next upcoming ones come first, with dates and prices.</p>
<p>Press the button in that box (e.g. "Register for lamps") to start. "Learn more" shows information about the item.</p>""", "ge_home.webp")}
{step(2, "Contact person", f"""<p>Enter the contact person's name, phone number and address. The temple uses them to reach you. Press {B("Next")}. The bar at the top shows which step you are on.</p>
<div class="box"><b>Registered before?</b> Once both the name and phone number are filled in, you may see "We found your earlier details". Press {B("Use these")} and the address is filled in for you. On the next step you can tap a family member's name to add them without entering the birthday again. If it isn't you, press "No thanks".</div>""", "ge_contact_prof.webp")}
{step(3, "Each person", """<ul>
<li><b>Tap a name to add</b>: when you used your earlier details, family members' names appear at the top. Tap one to fill in the name, gender and birthday.</li>
<li><b>Full name</b>: Chinese name if you have one, otherwise English. If the first person is the contact person, press "Same as contact".</li>
<li><b>Gender</b>: press "Male" or "Female".</li>
<li><b>Date of birth</b>: the Western calendar is the default. To use the lunar calendar, press "Lunar calendar", then choose the year, month and day; tick "Leap month" for a leap month. With the Western calendar you can enter the time of birth and the Chinese hour fills in; or just choose the Chinese hour; or leave it blank if you don't know.</li>
<li>Below the birthday you will see the zodiac sign, the age and the date in the other calendar. Please check them.</li>
<li><b>Family living elsewhere</b>: tick "Lives at a different address" and enter this person's address. If it is not ticked, the contact person's address is used.</li>
<li>To add another family member, press "＋ Add another person". Added someone by mistake? Press "Remove".</li></ul>""", "ge_lamp_chips.webp")}
{step(4, "Review, then press \"Submit\"", f"""<p>The screen lists everything and the total. To change something, press "Edit" next to it. Anything you would like to tell the temple can go in "Notes". When it is all correct, press {B("Submit")}.</p>
<p>If something is missing, the box turns red and red text below tells you what to fill in.</p>""", "ge_review.webp")}
{step(5, "Your registration form appears", """<p>After you submit, your form appears. It shows:</p>
<ul><li>The <b>registration number</b> (e.g. L261130-005). Please write it down.</li>
<li>What each person registered for (lamp lighting shows lamp numbers)</li>
<li>The <b>amount due</b></li>
<li>The <b>receipt code</b> (4 digits) on the receipt at the bottom</li></ul>
<div class="box warn">The receipt code is shown only once, on this screen. It is not on reprinted forms, so please print it, save it as a PDF or take a screenshot.</div>""", "ge_done_form.webp")}
{step(6, "Print or save it", """<p>Press "Print form". After a few seconds a small window appears:</p>
<ul><li><b>Print</b>: prints right away. On iPhone, iPad and Android, a share menu appears first; choose "Print" there.</li>
<li><b>Save as PDF</b>: keep it on your phone or computer and print it later.</li>
<li>No printer? That's fine. Take a screenshot (including the receipt code) and show it at the temple; a volunteer will print it for you.</li></ul>""", "en_pdfbox.webp")}
{step(7, "Pay at the temple", """<ul>
<li>Bring the form (or show it on your phone) to the temple and pay by cash or check.</li>
<li>The volunteer signs the form, cuts off the bottom part (the <b>receipt</b>) and gives it to you. Please keep the receipt and its receipt code.</li>
<li>Scan the QR code on the receipt with your phone camera to look up your registration.</li></ul>""", "ge_done_stub.webp")}

<h2>2. Looking up, changing or adding after you register</h2>
{step(0, "Look up / change my registration", """<ul>
<li>On the registration site, press "Look up / change my registration", enter the registration number and the phone number you registered with, and press "Look up".</li>
<li>You can see the form again and reprint it (reprints have no receipt code).</li>
<li><b>Before you pay</b>, you can press "Make changes". After paying, changes can't be made online; please contact the temple.</li>
<li>To add more after paying, press "Add more (new form)" (for lamps: "Add more lamps (new form)"). The contact details are filled in for you; just add the new part. You get a new registration number and pay for it at the temple.</li></ul>""", "ge_lookup.webp")}
{step(0, "My registration forms", "<p>If you registered on the same phone, \"My registration forms\" appears at the top of the home page. Press \"Open\" to see a form without typing anything.</p>", "ge_home_after.webp")}

<h2>3. Frequently asked questions</h2>
{step(0, "Forgot your registration number? Lost the receipt?", """<p>On the "Look up / change my registration" page, press "Forgot my registration number". Enter the phone number you registered with and the name of anyone on the form (spelled the same way as on the form) to find the number. At the temple you can also just give your phone number and a volunteer will look it up.</p>""", "en_found.webp")}
<div class="step"><div class="txt">
<h3>If I leave halfway, will I lose what I entered?</h3><p>No. It is saved on your phone or computer. Press the same item again to continue. To start again, press "Start over". (The temple's shared tablet does not save anything, so please finish in one go there.)</p>
<h3>Registering on the tablet at the temple?</h3><p>The tablet doesn't keep your details. After submitting, press "Print form", or take a photo of the form (including the receipt code) with your own phone, then pay with a volunteer. When you are done, press "Next person".</p>
<h3>It says there is a network problem when I press "Submit"?</h3><p>Your form hasn't been sent yet, and nothing you entered is lost. Wait a moment and press it again. You won't be registered twice.</p>
<h3>Can I register another household too?</h3><p>Yes. One contact person fills in one form for the whole family. After finishing one household, press "Fill in another form" for the next.</p>
<h3>"We found your earlier details" didn't appear?</h3><p>The name and phone number must match what you entered before. If it doesn't appear, just fill in the form as usual.</p>
</div></div>
<p>New York Hua Lian Tsu Hui Temple　Phone: 718-961-1996　Fax: 718-961-1992</p>
"""},
{
"id": "lamp", "file": "en-lamp", "name": "Lamp Lighting", "short": "Lamp lighting",
"desc": "Choosing lamps, the Taisui lamp reminder, \"Which lamps should I light?\", lamp numbers, waitlist and lamp cards",
"body": f"""
<div class="box">Lamp registration numbers start with <b>L</b>. The registration steps are in Getting Started; this section covers what is specific to lamp lighting.</div>
<h2>1. Choosing lamps</h2>
{step(0, "Tick the lamps for each person", """<ul>
<li>Four lamps: <b>Lamp of Blessing</b> (光明燈), <b>Lamp of Wenchang</b> (文昌燈), <b>Lamp of Annual Taisui</b> (太歲燈) and <b>Lamp of Wealth and Fortune</b> (財神燈). Each person can have several; the price is under each lamp's name.</li>
<li>After you enter the birthday, if that zodiac sign is advised to light the Taisui lamp this year, a reminder appears. Press "Add Lamp of Annual Taisui" to tick it for you.</li>
<li>A Tai Sui year brings lessons to learn and grow from. Lighting the Taisui lamp asks the deities for guidance and protection through them.</li></ul>""", "ge_lamp_person.webp")}
{step(0, "Not sure which lamps to light?", """<p>The home page has a box called "Which lamps should I light?":</p>
<ul><li>At the top are this year's zodiac signs advised to light the Taisui lamp. Press "What is the Taisui lamp?" to read more.</li>
<li>Choose Western or lunar calendar, enter the birthday, and tick what you would like to pray for this year (peace and health, studies and exams, work and prosperity). It suggests which lamps to light and why.</li>
<li>Press "Start lamp registration" and the birthday and suggested lamps are carried into the form.</li>
<li>The suggestions are only a guide; light more or fewer as you wish.</li></ul>""", "ge_helper.webp")}
<h2>2. Lamp numbers and lamp cards</h2>
<div class="step"><div class="txt"><ul>
<li>Every lamp for every person has a lamp number on the form, e.g. Lamp of Blessing G010104.</li>
<li>If it says "Waitlist", that lamp is full. The temple will arrange it and contact you.</li>
<li><b>Collecting lamp cards</b>: from the 9th day of Lunar New Year (the Jade Emperor's Birthday), with your receipt (the date is printed on it). Lost the receipt? Just give your phone number.</li>
<li>If you register after the 9th day of Lunar New Year, please contact the temple to arrange the blessing and your lamp cards.</li></ul></div></div>
"""},
{
"id": "lidou", "file": "en-lidou", "name": "Li Dou", "short": "Li Dou",
"desc": "Spring and Autumn Blessing Ceremonies (Li Dou): choosing Dou lamps for each person",
"body": f"""
<div class="box">Li Dou registration numbers start with <b>D</b>. There are two each year: Spring (before the Universal Deliverance Ceremony) and Autumn (after it). The registration steps are in Getting Started.</div>
{step(0, "Choose the Dou lamps for each person", """<ul>
<li>Enter each person's name, gender and birthday, then tick the Dou lamps they will light. Each person can choose several.</li>
<li>The Dou lamps are grouped by price, shown above each group.</li>
<li>The amount due is the price of every Dou lamp chosen, added up for everyone.</li>
<li>For what each Dou lamp means, press "Learn more" in the Li Dou box on the home page.</li></ul>""", "ge_dou_pick.webp")}
"""},
{
"id": "pudu", "file": "en-pudu", "name": "Universal Deliverance Ceremony", "short": "Deliverance Ceremony",
"desc": "Golden Mother Birthday Blessing & Universal Deliverance Ceremony: Lotus Lamps, memorial tablets, food offering",
"body": f"""
<div class="box">Ceremony registration numbers start with <b>F</b>. The registration steps are in Getting Started.</div>
{step(1, "Choose what to register for", """<p>Tick one or more: <b>Lotus Lamp</b> (for blessings and protection), <b>Memorial tablets for deliverance</b>, and <b>Food offering for wandering spirits</b> (donation of any amount). Only the items you tick are asked for in the next steps.</p>""", "ge_fahui_pick.webp")}
{step(2, "Lotus Lamp", "<p>Same as lamp lighting: enter each person's name, gender and birthday. If you registered before, you can tap names to add them.</p>")}
{step(3, "Memorial tablets", """<ul>
<li><b>For whom</b>: a deceased family member, ancestors, karmic creditors, the land guardian spirit, or unborn child spirits.</li>
<li>For a deceased family member: the name, relationship to you (e.g. father, mother), dates of birth and passing (leave blank if unsure) and age at passing.</li>
<li><b>Registered by</b>: the living family member registering this tablet. You can press "Same as contact".</li>
<li>For more tablets, press "＋ Add another tablet".</li></ul>""", "ge_chaodu.webp")}
{step(4, "Food offering", "<p>Enter the name and the donation (any amount, in US dollars). You can add several people.</p>", "ge_meal.webp")}
"""},
{
"id": "huanku", "file": "en-huanku", "name": "Treasury Repayment & Blessing", "short": "Treasury repayment",
"desc": "Di Mu's Birthday (the Earth Mother's Birthday; bundles decided by casting), Tian She Ri (the Day of Heavenly Pardon) and Kai Tian Men (the Day of Heaven's Gate Opening; fixed price per person)",
"body": f"""
<div class="box"><b>What is it?</b> Everyone borrows from the heavenly treasury at birth (受生錢). Some come to repay it (還祿庫, Treasury Repayment), often hoping for things to go more smoothly, as the deities advise. Others come simply to plant more blessings (植福, Blessing), whether or not they owe anything. Together this is often called "replenishing your treasury" (補財庫).</div>
<div class="box">Registration numbers start with <b>H</b>. One contact person fills in one form for the whole household, but each person casts the divination blocks separately and has their own number of bundles (family or friends can cast on their behalf). The registration steps are in Getting Started.</div>
<h2>1. Rites where bundles are cast (e.g. Di Mu's Birthday 地母聖誕, the Earth Mother's Birthday)</h2>
{step(0, "Not cast yet: choose \"Not yet cast\"", """<ul>
<li>Each person lights one Lotus Lamp, plus treasury money (the price per bundle is on the registration page).</li>
<li>The number of bundles is decided by casting divination blocks at the temple. If you haven't cast yet, choose <b>Not yet cast</b>; a volunteer fills in the bundles after you cast at the temple.</li>
<li>Until then, the amount due on the form includes only the Lotus Lamp. The treasury money is added after casting.</li></ul>""", "ge_ku_pending.webp")}
{step(0, "Already cast: enter the bundles", "<p>If you already know the number of bundles, choose \"Already cast\" and enter it.</p>", "ge_ku_thrown.webp")}
<h2>2. Rites with a fixed price per person (Tian She Ri 天赦日, Kai Tian Men 開天門)</h2>
{step(0, "No casting needed", "<p>One price per person. Just enter the name, gender and birthday; there is no casting and no bundles. Tian She Ri (the Day of Heavenly Pardon) comes several times a year; please check the date on the home page.</p>", "ge_ku_fixed.webp")}
"""},
]
