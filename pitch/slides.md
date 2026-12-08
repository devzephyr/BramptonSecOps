---
theme: default
title: SupplyChek
info: Brampton SecOps Hackathon pitch, September 27, 2026
colorSchema: light
layout: cover
transition: none
exportFilename: supplychek-pitch
---

# SupplyChek

<div class="small">

Adeyemi Folarin · Gurpratap Smagh · Karandeep Singh Malhari · Teghveer Singh Ateliey

September 27, 2026

</div>

<!--
We're SupplyChek. We make sure the instruction that moves a truck is real before anyone acts on it.
-->

---

# Real shipment. Fake instruction.

<div class="grid grid-cols-2 gap-10 mt-6">
<div>

<div class="stat">$725M</div>
<div class="label">cargo stolen in the US and Canada in 2025, up 60%</div>

<div class="stat bad">+47%</div>
<div class="label">food and beverage thefts in 2025, the fastest-rising category</div>

<div class="stat bad">9%</div>
<div class="label">of stolen cargo in Canada recovered, 2025</div>

</div>
<div class="flow">
  <div>Real carrier</div>
  <div>Real driver</div>
  <div>Real pickup</div>
  <div class="bad-box">Fake "new delivery address" email</div>
  <div class="bad-box">Lost load</div>
</div>
</div>

<div class="source">Sources: Verisk CargoNet 2025; Équité Association via Truck News 2025</div>

<!--
Here's the problem. Everything about the shipment is legitimate: the carrier, the driver, the pickup. Then one email or phone call says "deliver to this yard instead". Today that change is checked by a person reading an email. A $274,000 load, and the verification system is free and easy to fake.
Losses hit $725 million last year, up 60%, and the average theft was $274,000. Food and beverage rose fastest of any category, up 47%. That's the agri-food cold chain, and it's who we built for. Once a load is gone, only 9% comes back.
-->

---

# Current tools miss the fake change

<div class="small">

| Who | What they check | What gets past them |
|---|---|---|
| **Highway**, carrier vetting | The carrier's identity, before the load is booked | A fake address change after pickup |
| **Abnormal**, email security | Whether an email looks unusual | A hacked real account asking for the change |
| **SupplyChek** | The change itself, before anyone acts on it | |

</div>

<div class="steps mt-6">
  <div>Email asks for a new address</div>
  <div>SupplyChek holds the change</div>
  <div>Staff call the number on file</div>
  <div>Two people sign the exact request</div>
  <div class="good-box">Truck moves</div>
</div>

<!--
Two kinds of tools already fight this. Highway vets the carrier's identity before a broker books the load. Abnormal and other email security tools score whether an email looks unusual.
Neither one checks the change itself. The attacker waits until after pickup, or writes from a hacked real account, and both tools see nothing wrong.
SupplyChek sits at the change. When an email asks for a new address, we hold it. Your staff call the number already on file, and two different people sign the exact request with passkeys. Only then does the truck move.
-->
---

# Four changes need two approvals

<div class="grid grid-cols-2 gap-10 mt-8">
<div class="box bad-box">

**Staff call the number on file, then two people approve**

- New delivery address or dock
- New carrier on the load
- New bank details
- New login for a partner

</div>
<div class="box good-box">

**Drivers tap once, no approval**

- Loaded
- Rolling
- 15 minutes out
- Arrived or delayed

</div>
</div>

<!--
SupplyChek stops four kinds of change: a new delivery address or dock, a new carrier, new bank details, and a new login for a partner. Those are the changes that send a load or a payment somewhere else.
For each one, your staff call the number you already have on file, then two different people approve the exact request.
Drivers don't wait on any of that. Loaded, rolling, 15 minutes out, arrived: one tap, and the dock sees it.
-->
---

# Live demo

1. A "broker" emails: send the load to a new yard. SupplyChek flags it.
2. Staff call the number already on file. Not the one in the email.
3. Two managers approve the exact same request with passkeys.
4. The partner opens a signed receipt and checks it.
5. The driver taps "15 minutes out". The dock sees it.

<div class="source">Live at bramptonsecops.vercel.app · Video: <a href="https://www.youtube.com/watch?v=cOYt_r2zxDQ" target="_blank">youtube.com/watch?v=cOYt_r2zxDQ</a></div>

---

# We sign the instruction, not just the login

<div class="grid grid-cols-2 gap-10 mt-4">
<div class="flow">
  <div>Change request</div>
  <div>SHA-256 of the exact request</div>
  <div>Passkey approval #1</div>
  <div>Passkey approval #2, a different person</div>
  <div class="good-box">Signed receipt anyone can check</div>
</div>
<div>

- Passkeys only. Nothing to type into a phishing page.
- Change one digit and the approval breaks.
- Receipts are Ed25519-signed.
- Documents and driver logs are hashed. Tampering shows.

</div>
</div>

<!--
Why is this hard to fake? A passkey is bound to our domain by the browser, so there's nothing to type into a phishing page.
Each approval signs the hash of the exact request. Change one digit of the address and the signature fails.
Two different people, enforced per person, not per role. The receipt is signed with a published key, so a partner can check it without trusting us.
-->

---

# Start in Peel Region. Shippers pay.

<div class="grid grid-cols-2 gap-10">
<div>

<div class="bars">
  <div><span>Ontario</span><i style="width:100%"></i><b>1,601</b></div>
  <div><span>Alberta</span><i style="width:15%"></i><b>240</b></div>
  <div><span>Quebec</span><i style="width:11%"></i><b>180</b></div>
</div>

<div class="label">Cargo, trailer and tractor thefts recorded, 2025</div>

<div class="label mt-6 mb-2">Planned monthly price per site, by loads a month</div>
<div class="tiers">
  <div><b>$99</b><span>under 100</span></div>
  <div><b>$199</b><span>100 to 500</span></div>
  <div><b>$499</b><span>over 500</span></div>
</div>

</div>
<div>

- **Beachhead:** 11,000+ logistics employers in Brampton.
- **Who pays:** the shipper, per site per month. Partners join free.
- **1% of Brampton:** 110 sites at the $199 tier, about $263K a year.

</div>
</div>

<div class="source">Sources: Équité Association via Truck News 2025; Invest Brampton Logistics Sector Profile 2025</div>

<!--
Ontario has more recorded thefts than Alberta and Quebec combined, many times over. Brampton is the middle of it: 11,000 logistics employers, and CN's intermodal terminal moving over 2,000 trucks a day.
The shipper pays, because the shipper eats the loss. Suppliers, carriers and drivers join free, so every receipt they open shows them the product.
Price scales with how many loads a site moves: $99 for a small operation, $199 in the middle, $499 for a large DC. Those are the prices we'll test in pilots. One percent of Brampton alone is about a quarter million a year.
-->


---

# Financial projection

<div class="bars fin">
  <div><span>Year 1</span><i style="width:9%"></i><b>$24K</b></div>
  <div><span>Year 2</span><i style="width:45%"></i><b>$119K</b></div>
  <div><span>Year 3</span><i style="width:100%"></i><b>$263K</b></div>
</div>

<div class="fin-label">Annual recurring revenue at year end</div>

<div class="fin-sites">
  <div><b>10 sites</b><span>Year 1, after three free pilots</span></div>
  <div><b>50 sites</b><span>Year 2</span></div>
  <div><b>110 sites</b><span>Year 3, 1% of Brampton</span></div>
</div>

<div class="fin-label">Assumes $199 a month per site, the middle price. Partners stay free.</div>

<!--
Year one we run three free pilots, then convert them and add seven more: ten paying sites, about $24,000 a year.
Year two, fifty sites through the receipt loop, about $119,000.
Year three, 110 sites, 1% of Brampton's logistics employers, about $263,000. That's before we leave Brampton.
The math is sites times $199 times twelve. If the mix skews to large DCs at $499, the numbers go up.
-->
---

# Live today

<div class="box good-box mt-6">

- Working app deployed across five role desks
- Passkey dual-control approvals and verifiable Ed25519 receipts
- Tamper-evident document hashing and driver duty logs
- Fraud pattern documented by RCMP, CargoNet, Équité, and CIFFA

</div>

<!--
The fraud pattern is documented by the RCMP, CargoNet, Équité, and CIFFA, and the full workflow is live today.
-->
---

# Win one lane. Then the network.

1. Three free pilots with Peel Region shippers.
2. One workflow first: delivery address and dock changes.
3. Every receipt a partner opens introduces SupplyChek.
4. Then carrier and bank changes.

<!--
We start with delivery address changes because that's where the load disappears and the stopped fakes are easy to count.
Receipts are the growth loop: a carrier verifies one, then its other shippers ask for it.
-->

---

# Team

<div class="grid grid-cols-2 gap-8 mt-6">
<div><b>Teghveer Singh Ateliey</b><br><span class="label">Engineering and product · Mechatronics Engineering, McMaster</span></div>
<div><b>Adeyemi Folarin</b><br><span class="label">Engineering and security · Cybersecurity, Seneca</span></div>
<div><b>Gurpratap Smagh</b><br><span class="label">Security and infrastructure · Cybersecurity, Humber</span></div>
<div><b>Karandeep Singh Malhari</b><br><span class="label">Security and business · Cybersecurity, Sheridan</span></div>
</div>

<!--
We're based in Peel Region, trained in the security and engineering behind this workflow, and built the live product end to end.
-->

---
layout: center
---

# The ask

<div class="stat">First place</div>

<div class="text-2xl mt-4">$5,000 → three Peel Region pilots in 90 days</div>

<div class="label mt-4">Success: every address change on those sites verified before the truck moves, and a count of the fakes we stopped.</div>

<!--
If you say yes: we take this to three sites and count the fake changes we stop before the load moves. That's the number we'll come back with.
Thank you.
-->

---

# Appendix: sources

<div class="small">

- Verisk CargoNet, 2025 theft trends ($725M, +60%, $273,990 average, food and beverage 708 thefts +47%): cargonet.com/news-and-events/cargonet-in-the-media/2025-theft-trends
- Équité Association via Truck News, 2025 (Ontario 1,601 thefts; 9% cargo and 44% trailer recovery): trucknews.com
- Invest Brampton, Logistics Sector Profile 2025 (11,000+ employers, 24,000 employees, CN terminal 2,000+ trucks daily): investbrampton.ca
- RCMP, Business email compromise, Scheme #2: rcmp.ca
- Canadian Anti-Fraud Centre news release, 2025-07-24: antifraudcentre.ca
- CIFFA, Double brokering in the Canadian trucking industry, 2023: ciffa.com
- Highway, carrier identity verification before freight is awarded: highway.com
- Abnormal AI, business and vendor email compromise detection: abnormal.ai

</div>
