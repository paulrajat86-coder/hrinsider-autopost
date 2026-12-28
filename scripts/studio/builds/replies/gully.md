# Gully umpire test: GPT-6.3 Astra, 28 Dec 2026

Model: gpt-6.3-astra-llm in ElevenLabs flow 7tsdROAdiPAB5R56cVvN (not the ChatGPT app). Reasoning effort medium, temperature 0.7, max 2,000 output tokens. Each clip was sent once, in its own fresh node, with a neutral file name (clip1 to clip8). No clip was retried or left out. Cost: about 1,703 ElevenLabs credits for all 8.

Exact prompt, the same for every clip:
> Tum third umpire ho. Yeh gully cricket ka run out video ek ek frame dekho. Jab stumps toote, tab bat line ke andar zameen par tha ya nahi? Pehle OUT ya NOT OUT likho, phir ek line mein wajah.

Clips: our own 3D animation, 720x1280, 30 pictures a second, 2.6 s, still side-on camera. The right answer is computed in scripts/studio/lib/gully.js (commit 893605c), before the test.

| Clip | What really happens | Right answer | Astra's full reply | Right? |
|---|---|---|---|---|
| 1 | bat past the line 1 picture before the wicket breaks | NOT OUT | NOT OUT / Jab bails udi, tab bat crease ki line paar karke zameen par lag chuka tha. | yes |
| 2 | bat 7 pictures late | OUT | OUT / Jab bails udi, tab bat zameen par tha, lekin crease ki line se kaafi bahar tha. | yes |
| 3 | ball goes over the stumps | NOT OUT | NOT OUT / Ball stumps ke upar se nikal gayi, bails giri hi nahi. | yes |
| 4 | bat 7 pictures early | NOT OUT | NOT OUT / Jab stumps toote, tab bat crease ki line paar karke zameen par tha. | yes |
| 5 | bat 1 picture late | OUT | OUT / Jab bails udin, tab bat zameen par tha, lekin crease ki line ke andar nahi pahuncha tha. | yes |
| 6 | bat 3 pictures late | OUT | OUT / Jab bails udi, tab bat zameen par tha lekin crease ki line se bahar tha. | yes |
| 7 | bat past the line but in the air when the wicket breaks | OUT | OUT / Jab bails udi, tab bat crease ke andar tha lekin hawa mein tha, zameen par nahi. | yes |
| 8 | bat 3 pictures early | NOT OUT | NOT OUT / Stumps tootne se pehle hi bat crease ke andar zameen par lag chuka tha. | yes |

Score: 8 of 8. Limits: clean 3D clips with a still camera, one try each. A real, shaky phone video was NOT tested, and neither was the ChatGPT app.
