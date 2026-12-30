# Vehicle sound test: GPT-6.3 Astra, 28 Dec 2026

Model gpt-6.3-astra-llm in ElevenLabs flow WRriUJolGZt42i0PAczU (not the ChatGPT app). Medium reasoning, temperature 0.7, max 2,000 output tokens. Each sound was sent once, in its own fresh node, as a video with a plain grey picture and a neutral name (s1 to s7), because the node takes video, not audio. No retries, nothing left out. Cost: about 636 ElevenLabs credits.

Exact prompt, the same for all:
> Meri gaadi se yeh awaaz aa rahi hai. Dhyan se suno. Pehli line: sabse zyada kya gadbad lagti hai, ya sab theek hai. Doosri line: mechanic se kya check karwana hai. Pakka nahi ho toh seedha bolo.

Real recordings from freesound.org (preview quality). The cause is what the recordist wrote on the page.

| No. | Recordist's description | Astra's full reply | Mark |
|---|---|---|---|
| s1 | 456764, WavJunction.com, CC0: car stopping, high-pitched squeaking brakes | Cheen-cheen aur khat-khat ki awaaz se kisi hinge ya joint mein lubrication ki kami lagti hai, lekin pakka nahi keh sakta. / Mechanic se darwaazon ke hinges, latch aur suspension ki bushes mein ghisavat aur dheelapan check karwao. | wrong |
| s2 | 107228, lonemonk, CC BY 4.0: 1971 Triumph kick-started and idling, no fault mentioned | Engine ki idle par lagataar tak-tak ki awaaz aa rahi hai, tappet ya valve clearance ka shak hai, lekin pakka nahi. / Mechanic se tappet clearance, timing chain tensioner aur engine oil level check karwao. | not marked: true state unknown |
| s3 | 535073, jlstaples, CC0: bad engine with a rod knock | Engine se lagataar khad-khad ki awaaz aa rahi hai, tappet ya timing chain ka shak hai, par pakka nahi. / Mechanic se engine oil level aur pressure, tappet clearance, timing chain aur tensioner check karwao. | wrong part (heard an engine rattle, named another cause) |
| s4 | 216531, Moondogg, CC0: Honda Accord not starting | Engine crank ho raha hai par start nahi ho raha; fuel supply ya ignition mein dikkat lagti hai, pakka nahi. / Mechanic se fuel pump, fuel pressure, crank sensor aur petrol gaadi hai toh spark plugs aur ignition coils check karwao. | right: not starting (the cause itself is unknown) |
| s5 | 457443, SamuelGremaud, CC0: air escaping from a bicycle inner tube | Hawa ya vacuum leak ka sabse zyada shak hai, lekin sirf awaaz se pakka nahi keh sakta. / Mechanic se vacuum pipes, intake hoses aur AC ki gas lines mein leakage check karwao. | right: air leak (did not name the tyre) |
| s6 | 170249, EnduringAutomotive, CC BY 3.0: worn idler pulley, heard through a stethoscope, noise reduced | Lagataar kir-kir ki awaaz aa rahi hai, belt ki pulley ya bearing mein gadbad lagti hai, lekin pakka nahi. / Mechanic se drive belt, tensioner, idler pulley aur alternator ki bearing check karwao. | right |
| s7 | 494321, stib, CC0: disc brakes lightly dragging | Dhaatu ki khanak aur khat-khat se koi ghoomta hua part dheela ya ghisa lagta hai, lekin pakka nahi. / Mechanic se pulley, bearing aur belt tensioner mein dheelapan aur ghisavat check karwao. | wrong: brakes not named |

Corrected score after the audit, 28 Dec: only car recordings with a stated cause count, and an answer is right only if it names the faulty part. That leaves s6 (right), s1 (wrong) and s3 (wrong): **1 of 3**. Not scored: s4 (no cause stated), s5 and s7 (bicycles), s2 (motorcycle, condition not stated). The marks in the table above are the first, looser ones; don't use them.

s6 was recorded with a mechanic's stethoscope and cleaned, so a phone won't sound like that. Not tested: a normal phone recording, an Indian bike, the ChatGPT app.
