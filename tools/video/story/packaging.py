"""Write <code>_Text.md (YouTube / LinkedIn / X copy) into each Short's folder.

    python3 tools/video/story/packaging.py
"""
from pathlib import Path

OUT = Path.home() / 'Documents/Content Videos/Expense Tracker'
DESK = Path.home() / 'Desktop'
def home(name):
    return DESK / name if (DESK / name).exists() else OUT / name
URL = 'https://thrishankkuntimaddi.github.io/ExpenseTracker/'
BASE_TAGS = '#ExpenseTracker #Poelys #PersonalFinance #MoneyManagement #IndianFamily #shorts'

# code: (slug, slot, title, hook, story (2 lines), feature line, pinned question, extra tags, linkedin angle)
EP = {
 'A1': ('The20th', 1, '₹340 on the 20th?! 😳 Where did ₹5,660 go? #shorts',
        'Broke on the 20th. And he "didn\'t even buy anything."',
        'Rohan gets ₹6,000 from home every month. By the 20th, ₹340 is left — chai, biryani, recharges, momos… then Amma calls: "Is the money enough, kanna?"',
        'Expenses — note every spend in seconds, see where the month went.',
        'Be honest: how many days does your month\'s money last? 👇', '#StudentLife #HostelLife #Budgeting',
        'Small spends don\'t feel like spending. That\'s exactly why they add up.'),
 'B1': ('TheChaiCount', 2, 'She wrote down every ₹20 chai ☕ — and won the month #shorts',
        'Her friends called her stingy. On the 30th, she bought the samosas.',
        'Kavya logs every ₹20 chai while Tanvi laughs. In a flashback, Appa quietly says "I\'ll manage, ma." On Oct 30, Kavya has ₹1,200 left — and treats everyone.',
        'Expenses — every entry the same day, so you know what you can keep.',
        'Would you write down a ₹20 chai? Yes / No 👇', '#StudentLife #Savings #Budgeting',
        'Tracking small expenses isn\'t about being stingy. It\'s about knowing what you can keep.'),
 'A2': ('TheBonusThatWasnt', 4, 'He spent a ₹12,000 "bonus"… it was his friend\'s money 😬 #shorts',
        'Salary, freelance, and someone else\'s money — all in one account.',
        'Arjun\'s salary lands, then ₹12,000 from Vikram — meant for Priya. Arjun thinks it\'s a bonus and spends it. A week later, Priya asks for her money.',
        'Money in — see every source of incoming money, and what isn\'t really yours.',
        'Has money that wasn\'t yours ever sat in your account? 👇', '#Salary #Freelancing #ITEmployee',
        'Not every credit in your account is income. Some of it is a responsibility.'),
 'B2': ('AmmaEarnsToo', 5, 'Amma\'s tuition money paid the exam fee 🥹 #shorts',
        'Once she was told money matters weren\'t for her.',
        'Lakshmi teaches tuition and stitches blouses at home — and writes down every rupee. Six months later, when Kavya\'s ₹18,000 exam fee is due, Amma says: "It\'s ready."',
        'Money in — record every income, however small, and plan with it.',
        'Tag someone whose quiet earnings hold the house together 👇', '#Homemaker #WomenAndMoney #IndianMom',
        'Every rupee earned counts — especially the ones that never get counted.'),
 'A3': ('JustGetTheGroceries', 7, '"I\'ll remember 7 things" — 3 trips, 5 biscuit packets 😂 #shorts',
        'A list in your head isn\'t a list.',
        'Suresh manages accounts for a living, so he skips the shopping list. Three trips to Ramesh anna\'s kirana later: no dal, five packets of biscuits, ₹804 extra.',
        'Billings — build the list, tick items as you buy, close it as one bill.',
        'Who in your house is Suresh? Tag them 😂👇', '#Groceries #Kirana #IndianHousehold',
        'Most overspending isn\'t big decisions. It\'s unplanned trips.'),
 'B3': ('OneListOneBill', 8, 'One list. One trip. One bill. (+ Ammamma\'s sweets 🥹) #shorts',
        'Planned on the app before leaving home.',
        'Lakshmi and Kavya build the monthly grocery list first, tick every item at the kirana, skip the biscuit "offer"… and the money left over buys Ammamma her favourite kaju katli.',
        'Billings — many items, one closed bill, one entry in your expenses.',
        'What\'s always on your family\'s monthly list? 👇', '#Groceries #FamilyBudget #Kirana',
        'A good list doesn\'t only save money. It makes room for the things that matter.'),
 'A4': ('PowerCut', 10, 'Power cut in the LAST OVER… because of one unpaid bill ⚡ #shorts',
        'The diary said "pay Friday". The diary was under the newspapers.',
        'Thatha was sure he paid the electricity bill. Last over, India needs four — darkness. ₹300 reconnection fee, a lost match, and Kavya studying for her exam by phone torch.',
        'Bills — rent, fees, SIPs and utilities with their due dates in one place.',
        'Ever missed a due date? What happened? 👇', '#Bills #Cricket #IndianFamily',
        'A missed due date never costs only the fine.'),
 'B4': ('TheQuietSunday', 11, 'His first Sunday nap in years 😴 (every bill already paid) #shorts',
        'Last year he woke at 3 AM counting due dates.',
        'Rent on the 5th, Rohan\'s mess fee, the SIP for Rohan\'s fees, electricity — Suresh checks them every Sunday morning. The landlord comes for rent. "Paid on the fifth. Let him sleep."',
        'Bills — see what\'s left to pay this month, before it\'s due.',
        'How many due dates do you keep in your head? 👇', '#Bills #PeaceOfMind #IndianDad',
        'Peace of mind is a financial feature too.'),
 'A5': ('SalaryDayHero', 13, '₹65,000 salary… borrowing ₹5,000 by the 26th 😭 #shorts',
        '"Budgets are for people with small salaries."',
        'Arjun refuses to make a budget. Phone EMI, team parties, sales, food apps… by the 26th his balance is ₹412 and he\'s asking his roommate for a loan.',
        'Budget — give every rupee a job before the month starts.',
        'What date does your salary usually run out? 👇', '#Salary #ITEmployee #Budget',
        'If you don\'t plan your money, it plans you.'),
 'B5': ('NinetyTwoPercent', 14, 'Her first stipend. 92% budget. New spectacles for Appa 🥹 #shorts',
        'At a 50% off sale, she put the kurta back.',
        'Kavya\'s first ₹15,000 stipend gets a plan on day one — including a secret line. At the sale her shopping budget reads 92%. "Not today." On Dec 31, Appa gets new spectacles.',
        'Budget — category limits that tell you when to stop.',
        'What would you buy for your parents with your first salary? 👇', '#FirstSalary #Budget #Parents',
        'A budget is a stop sign — and a promise you keep to yourself.'),
 'A6': ('GokarnaGang', 16, '"Who paid for the fuel?!" — one trip, one broken group chat 😂 #shorts',
        '₹11,400 spent. Zero written down.',
        'Rohan, Sai, Imran and Tanvi have the best trip to Gokarna — and promise to "settle back home". Back home: the group chat explodes and Imran leaves the group.',
        'Trips & splits — who paid what, and who owes whom, worked out for you.',
        'Has a trip ever ended in a money fight? 👇', '#FriendsTrip #Gokarna #TravelIndia',
        'Friendships don\'t break over money. They break over unclear money.'),
 'B6': ('CoorgSettlesIn10Seconds', 17, 'A team trip that settled in 10 seconds ⏱️ #shorts',
        'Last trip: three weeks of arguments. This trip: one tap.',
        'The Paisa Labs team adds every rupee of their Coorg trip as they spend. At the tea stall on the way back: who pays whom, in ten seconds. Nobody leaves the group.',
        'Trips & splits — real "who pays whom" settlements.',
        'How long does settling up usually take your group? 👇', '#TeamTrip #Coorg #OfficeLife',
        'The best part of a well-tracked trip is the ending: no awkward maths.'),
 'A7': ('TheLetter', 19, 'The job offer and the bank notice came on the same day 💔 #shorts',
        'A loan you don\'t look at doesn\'t stop growing.',
        'The education loan was in Appa\'s name; Kavya promised to clear it — then looked away for four months. On placement day, Appa opens the bank notice: ₹18,400 extra.',
        'Responsibilities — family loans and promises you\'re clearing, in plain sight.',
        'Is there a family responsibility you\'re quietly carrying? 👇', '#EducationLoan #Placement #IndianFamily',
        'Responsibilities don\'t shrink when we avoid them. They grow.'),
 'B7': ('ClearingTheList', 20, '₹63,000 owed. One list. Zero left 🙌 #shorts',
        '"You can\'t clear what you can\'t see."',
        'Vikram writes down everything — Amma\'s hospital loan, his sister\'s fees, the money he borrowed from Priya — and clears it month by month. The bike can wait. Amma can\'t.',
        'Responsibilities + Debts — list it, clear it, feel light.',
        'What would you clear first if it was all on one list? 👇', '#DebtFree #Family #Responsibility',
        'Writing down what you owe is the first step to owing nothing.'),
 'A8': ('NextMonthPakka', 22, '"Next month, pakka" — for 12 months 🏍️💔 #shorts',
        '"Whatever is left" is never a plan.',
        'Vikram wants the red bike and saves "whatever is left" — which is never anything. A year later his friend rides up on the same bike: "I made it a goal."',
        'Goals — name the dream, set the monthly amount, watch it fill.',
        'What dream have you been saving for "next month"? 👇', '#Goals #BikeLove #Savings',
        'Dreams need a monthly number, not a someday.'),
 'B8': ('Rockets', 23, '"Appa, I\'ll build rockets" — 59 months later 🚀🥹 #shorts',
        'Five years of small "no"s for one big "yes".',
        'When Rohan was little he promised to build rockets. Appa made it a goal: ₹4,000 every month. On admission day: "It\'s ready, kanna. It\'s been ready."',
        'Goals — big dreams in small monthly steps.',
        'Tag the parent who quietly saved for your dream 👇', '#IndianDad #Education #Goals',
        'Behind many education stories is a goal someone funded quietly for years.'),
 'A9': ('TheRiceTinBank', 25, 'Her savings were in the rice tin… and the dhobi had the saree 😭 #shorts',
        'Saved for years. Couldn\'t find it in an hour.',
        'Lakshmi hides cash in rice tins, saree folds and old purses. When Thatha is rushed to hospital and the deposit is ₹25,000, she finds only ₹6,500.',
        'Savings — know exactly what you have and where it is.',
        'Does your family have a "rice tin bank"? 👇', '#IndianMom #Savings #Emergency',
        'Money you can\'t find isn\'t savings you can use.'),
 'B9': ('GrandpaGoesDigital', 26, 'Thatha, 71, goes digital — and saves the day 💻👴 #shorts',
        'Forty years of diaries. Now, one tap.',
        'After the power cut, Thatha asks Rohan to teach him the app. A week later, Kavya\'s laptop dies before placements — and Thatha knows exactly what he has: "Your laptop is my gift."',
        'Savings — FDs, RDs and cash, all in one place.',
        'Who taught your grandparents their phone? 👇', '#Grandparents #Savings #Digital',
        'It\'s never too late to see your money clearly.'),
 'A10': ('NextWeekPromise', 28, '"Next week, promise" — she lent ₹27,700 and got back ₹0 😶 #shorts',
        'Kindness without a record turns into "how much was it?"',
        'Priya lends to everyone at Paisa Labs. When her own course fee is due, every answer is "Wasn\'t it ten?" or "Didn\'t I pay you back?"',
        'Debts — who owes you, how much, since when.',
        'How much money is "out there" with your friends right now? 👇', '#Lending #Friends #OfficeLife',
        'Lending is kindness. Writing it down is respect.'),
 'B10': ('BroYoureABank', 29, '"Bro, you\'re literally a bank" 😂🏦 (zero bad loans) #shorts',
        'From broke on the 20th to the bank of Room 214.',
        'Rohan — the boy who had ₹340 on the 20th — now writes down every ₹500 he lends. Semester end: every friend pays back. And when Amma calls, "everything is fine" is finally true.',
        'Debts — lend freely, get it back.',
        'Remember Rohan from Episode 1? 👇', '#StudentLife #HostelLife #Friends',
        'Growth looks like this: same boy, same hostel, different habits.'),
}


def write(code, v):
    slug, slot, title, hook, story, feat, pin, tags, li = v
    left = 30 - slot
    yt_desc = f"""{hook}

{story}

EP {slot:02d} of "10 Stories. 10 Lives." — one connected family, the Raos of Siri Nagar, and the people around them.

In the app: {feat}
Everything is entered by you, by hand — no bank linking needed.

🌐 Try Expense Tracker free on the web (demo, no account): {URL}

{left} videos to the full launch :)

{BASE_TAGS} {tags}"""
    linkedin = f"""{hook}

{story}

{li}

This is EP {slot:02d} of a 30-video series we're building at Poelys: 10 families of money habits, each told twice — once without a system, once with one. Animated, voiced and scored entirely in code.

The feature in this one: {feat}
Honest note: today you enter everything yourself. Bank connectivity is on our roadmap, not in the app yet.

{left} videos to the full launch. Feedback very welcome 👇

#PersonalFinance #ProductDesign #BuildInPublic #Fintech #India #Poelys

First comment: Try it free (demo, no sign-up) → {URL}"""
    x = f"{hook}\n\n{feat.split(' — ')[0]}: {feat.split(' — ')[1] if ' — ' in feat else feat}\n\nTry it free 👇\n{URL}\n\n{left} to launch :)"
    if len(x) > 280:
        x = f"{hook}\n\nTry it free 👇\n{URL}\n\n{left} to launch :)"
    assert len(x) <= 280, (code, len(x))
    md = f"""# {code} · {title.replace(' #shorts', '')}

**Files**
- `{code}_{slug}_1080x1920.mp4` — the Short (60 fps, voiced, mixed to −14 LUFS)
- `{code}_Cover.jpg` — Short cover (1080×1920)
- `{code}_{slug}_1920x1080.mp4` — the same story in landscape, **for LinkedIn and X**
- `{code}_Thumbnail_1280x720.jpg` — landscape thumbnail
- Release slot: **video {slot} of 30** → end card says **"{left} left :)"**

## YouTube (post the 1080×1920 Short)
**Title**
{title}

**Description**
{yt_desc}

**Pinned comment**
{pin}

---

## LinkedIn
*(upload `{code}_{slug}_1920x1080.mp4` natively; put the link in the first comment)*

{linkedin}

---

## X (Twitter)
*(attach `{code}_{slug}_1920x1080.mp4` · {len(x)} / 280 characters)*

{x}
"""
    d = home(f'{code}_{slug}')
    d.mkdir(parents=True, exist_ok=True)
    (d / f'{code}_Text.md').write_text(md)


for c, v in EP.items():
    write(c, v)
print('wrote', len(EP))


# ─── comparison videos C1–C10 ─────────────────────────────────
CMP = {
 1: ('Expenses', 'The20th', 'TheChaiCount', 'Broke on the 20th vs ₹1,200 left on the 30th', 'Same college. Same ₹6,000. One wrote down every chai.'),
 2: ('MoneyIn', 'Arjun', 'Lakshmi', 'A ₹12,000 "bonus" vs Amma\'s ₹31,200', 'One mixed up whose money was whose. One counted every tuition rupee.'),
 3: ('Billings', 'Suresh', 'Lakshmi', '3 trips & 5 biscuit packets vs 1 list, 1 bill', 'Same kirana. Same groceries. One list made the difference.'),
 4: ('Bills', 'Thatha', 'Suresh', 'A power cut in the last over vs a quiet Sunday nap', 'One trusted a diary. One checked his due dates every Sunday.'),
 5: ('Budget', 'Arjun', 'Kavya', '₹65,000 gone by the 26th vs a stipend with a plan', '"Budgets are for small salaries" vs "92%. Not today."'),
 6: ('Trips', 'Gokarna gang', 'Coorg team', 'A broken group chat vs settled in 10 seconds', 'Two trips. One tracked every rupee as it was spent.'),
 7: ('Responsibilities', 'Kavya', 'Vikram', 'A bank notice on job-offer day vs ₹63,000 cleared', 'One looked away. One wrote everything down and cleared it.'),
 8: ('Goals', 'Vikram', 'Suresh', '₹500 saved in a year vs fees ready on admission day', '"Whatever is left" vs ₹4,000 every month for 59 months.'),
 9: ('Savings', 'Lakshmi', 'Thatha', 'Savings lost in an emergency vs savings known in one tap', 'Rice tins and saree folds vs one clear list of what you have.'),
 10: ('DebtsLending', 'Priya', 'Rohan', '₹27,700 lent, ₹0 back vs 4 of 4 friends paid back', 'Kindness without a record vs kindness with one.'),
}
for k, (feat, a, b, line, sub) in CMP.items():
    slot = 3 * k; left = 30 - slot
    title = f'{line} | {feat.replace("DebtsLending", "Debts & Lending").replace("MoneyIn", "Money In")} — with vs without Expense Tracker'
    desc = f"""{sub}

EP {slot:02d} of "10 Stories. 10 Lives." — both stories, back to back, then the results side by side:
00:00 The question
00:05 Without it
then: With it → The result

All entries in Expense Tracker are typed in by you — no bank linking needed.

🌐 Try it free on the web (demo, no account): {URL}

{left} videos to the full launch{' — this is the last one before launch!' if left == 0 else ' :)'}

#ExpenseTracker #Poelys #PersonalFinance #MoneyHabits #IndianFamily #Budgeting"""
    li = f"""{line}.

{sub}

This comparison (EP {slot:02d}) closes the {feat} story in our 30-video series at Poelys: every money habit told twice — without a system, and with one — then the results side by side.

Honest note: today Expense Tracker is manual entry. Bank connectivity is on the roadmap.

{left} videos to the full launch. Which side are you on? 👇

#PersonalFinance #BuildInPublic #ProductDesign #India #Poelys

First comment: Try it free → {URL}"""
    x = f"{line}.\n\nWithout a system vs with one — watch both, then the result.\n\nTry it free 👇\n{URL}\n\n{left} to launch :)"
    if len(x) > 280:
        x = f"{line}.\n\nTry it free 👇\n{URL}"
    assert len(x) <= 280
    d = home(f'C{k}_{feat}Compared')
    d.mkdir(parents=True, exist_ok=True)
    (d / f'C{k}_Text.md').write_text(f"""# C{k} · {feat} — compared

**Files**
- `C{k}_{feat}Compared_1920x1080.mp4` — the comparison video (1920×1080, 60 fps, ~2.5 min)
- `C{k}_Thumbnail.jpg` — YouTube thumbnail (1280×720)
- Release slot: **video {slot} of 30** → end card says **"{left} left"**

## YouTube (post the 1080×1920 Short)
**Title**
{title}

**Description**
{desc}

**Pinned comment**
Which side were you on before watching — honestly? 👇

---

## LinkedIn
*(upload the MP4 natively; link in the first comment)*

{li}

---

## X (Twitter)
*(attach the MP4 · {len(x)} / 280 characters)*

{x}
""")
print('wrote comparisons', len(CMP))
