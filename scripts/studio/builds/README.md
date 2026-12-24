# Real Claude Code tests behind the January reels

Made-up cafe, made-up names. Run by Claude Code in the cloud, 24 Dec 2026. Reels may claim only what is here.

- **MANAGER**: 4 helpers, 9 bill photos (bill 104 photographed twice on purpose). bill-wala noticed the double photo by itself and counted it once. check-wala recounted everything and found no mistakes. Sales Rs 2,020 (2,610 if counted twice, 590 too much). Order: chai 24, biscuit 42, bun maska 12, samosa 30, cold drink 10. All match the hand count.
- **ORDER**: prompt 1 built a one-page app (`order/order-v1.html`). The "be a customer and break it" prompt found 5 real faults and fixed them (`order/cafe-order.html`): order lost if the phone or browser dies suddenly (16 of 16 before, 0 of 16 after); after reopening, table 5's bun maska went on table 1's bill; double tap on PAID added Rs 40; sideways phone hid the tables; long orders were cut off. Tested in a desktop browser at phone size, not on a real phone.
- **DIMAAG**: with an empty folder Claude Code asked for the rates instead of guessing. With the file (`dimaag/dimaag.md`): Rs 60, no credit, "saale ku bhi nahi"; it also refused Chicha credit. Of 10 hard questions, 6 were answered from the file and 4 had parts marked "Chicha se poochke batata hoon". The Rs 80 / "adjust" answers came from an ordinary AI chat test without the file.
