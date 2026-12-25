# CHUTTI: weekly duty chart, first try and second try

25 Dec 2026, 9:27 AM and 9:30 AM IST. Model: gemini-4-hydrogen, run through ElevenLabs. No photo. The rule check Gemini wrote under each chart is left out here. The DM prompt says the same rules in shorter words.

## Prompt, word for word

First try:

Meri dukaan ke 5 log: Rahul, Pooja, Faizan, Srinu, Lakshmi. Roz subah ki shift mein 2 log, shaam ki shift mein 2 log. Har ek ku hafte mein ek poori chhutti. Koi shaam ke agle din subah nahi aayega. Rahul ku Mangal chhutti, Faizan Jumme ku shaam nahi, Lakshmi sirf subah. Somwar se Itwar ka duty chart banao, table mein. Neeche ginti do: kiski kitni shift, kitni shaam, chhutti kis din. Phir khud check karo ki har niyam poora hua. Nahi ho sakta toh saaf bolo kaunsa niyam atak raha.

Second try: the same, with "(Itwar shaam ke baad Somwar subah bhi nahi)" after the evening rule and "Kisi ku hafte mein 4 se zyada shaam nahi." added.

## Reply, word for word

```
FIRST TRY
Din        | Subah            | Shaam          | Chhutti
Somwar     | Lakshmi, Rahul   | Pooja, Faizan  | Srinu
Mangalwar  | Lakshmi, Srinu   | Pooja, Faizan  | Rahul
Budhwar    | Lakshmi, Rahul   | Pooja, Srinu   | Faizan
Guruwar    | Lakshmi, Faizan  | Rahul, Srinu   | Pooja
Shukrawar  | Lakshmi, Faizan  | Rahul, Pooja   | Srinu
Shaniwar   | Lakshmi, Srinu   | Rahul, Pooja   | Faizan
Itwar      | Faizan, Srinu    | Rahul, Pooja   | Lakshmi

SECOND TRY
Din      | Subah             | Shaam
Somwar   | Lakshmi, Srinu    | Faizan, Rahul
Mangal   | Lakshmi, Srinu    | Faizan, Pooja
Budh     | Lakshmi, Srinu    | Faizan, Rahul
Guru     | Lakshmi, Pooja    | Faizan, Srinu
Jumma    | Lakshmi, Rahul    | Pooja, Srinu
Shani    | Lakshmi, Faizan   | Rahul, Pooja
Itwar    | Faizan, Srinu     | Rahul, Pooja

Naam    | Kul Shift | Subah | Shaam | Chhutti
Rahul   | 5         | 1     | 4     | Mangal, Guru
Pooja   | 5         | 1     | 4     | Somwar, Budh
Faizan  | 6         | 2     | 4     | Jumma
Srinu   | 6         | 4     | 2     | Shani
Lakshmi | 6         | 6     | 0     | Itwar
```
