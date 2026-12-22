# The AI Singularity: sources and fact check

Checked December 22, 2026 against the narration ("Hear:") and "GET THE FACTS RIGHT" in BRIEF.md.
All quotations below were read in the cited source on that date unless marked otherwise.

Verdicts: **Accurate** / **Fair simplification** / **Needs correction**

## Result

One line needs correcting.

| Chapter | Script now | Replace with |
|---|---|---|
| 3 | "It was a move almost no human would have made, and it won the game." | "It was a move almost no human would have made, and it helped win the game." |

Two lines are fair as they stand, but leave something out. No change is required; the wording is here if Jez wants it exact.

| Chapter | What is left out | Exact wording |
|---|---|---|
| 2 | Good's sentence begins with "Thus". | "Thus the first ultraintelligent machine is the last invention..." |
| 4 | METR's one-hour figure means succeeding about half the time. | "In early 2025, the best AI could finish, about half the time, computer jobs that take a skilled person about an hour." |

If the Chapter 4 line stays as it is, put the "half the time" definition on the credits page.

---

## 1. Chapter 4, TODAY: the METR claims

**Main source.** "AI R&D-relevant model capabilities are improving rapidly and are getting harder to measure" (the Q4 2026 capability update), METR, November 20, 2026.
https://metr.org/blog/2026-11-20-q4-2026-capability-update/
Read in full, including appendices and footnotes.

**Definitions.** "Task-Completion Time Horizons of Frontier AI Models", METR. The page says it has not been actively updated since September 8, 2026.
https://metr.org/time-horizons/

### "In early 2025, the best AI could finish computer jobs that take a skilled person about an hour."
**Fair simplification.**

- "When time horizon was first released in March 2025, the best models had a measured time horizon of around 1 hour (Sonnet 3.7)." (Section 1)
- "The 'p50 time horizon' of an agent is the length of task that the agent could complete with a 50% success rate (where 'length' is measured by human time-to-complete)." (Footnote 6)
- On who the people are: "skilled professionals in software engineering, machine learning, or cybersecurity". (Time-horizons page)

"Computer jobs" and "a skilled person" are right. The 50% success rate is not mentioned.

### "Within a year it had outgrown the test, including jobs as long as thirty hours."
**Accurate.**

- "Within a year, models had saturated the TH1.1 suite, which includes tasks up to 30 hours." (Section 1)
- "Recent models would not have a well-defined 50% horizon on TH1.1 alone, having saturated many of its tasks." (Footnote 1)

"Outgrown the test" is a good plain version of "saturated". It should not be strengthened to say that AI completes every thirty-hour job.

### "On many programming problems, the people who run those tests now have trouble finding a human who can beat it."
**Accurate.**

- "In many domains, it is now challenging and expensive to find human baseliners who outperform the models." (Section 1)
- "When we recruited our own human baseliners, we typically failed to find humans that outperform the current frontier models." (Overview)
- "On all three tasks we formally baselined, the best model outperformed every human baseliner." (Appendix A)

Limits: METR's own comparison was 3 tasks and 7 attempted baselines. Top specialists can still win: "models tend to place at a very high percentile but not the absolute top." "Trouble finding" allows for that. Do not change it to "can't find".

### "It isn't magic. When there's no quick way to check an answer, experts still show better judgment."
**Accurate.**

- "On our tasks which require choices in the absence of clear empirical feedback, AI agents appear to have worse judgment than human experts." (Overview)
- "This matters especially when feedback is slow or the available tests provide limited evidence that a solution will generalize." (Overview)

METR says "appear to" and "on our tasks". It also reports good judgment on some machine-learning tasks, "of unclear generality".

### "But look at what it's best at. It's good at writing software."
**Accurate.**

- "Current public models now have very strong performance on well-scoped ML, cyber, and coding problems." (Section 5)

### "And AI is software."
**Fair simplification.** An AI model is also trained data (weights) and needs chips. Chapter 5 mentions the chips.

### Brief: public evidence can't rule out drastic acceleration, and METR is very uncertain
**Accurate, both halves.**

- "We think that current public evidence is insufficient to rule out drastic AI R&D acceleration in the next couple of years." (Overview)
- "We remain significantly uncertain about central questions, including (1) what capabilities are in practice necessary for drastic acceleration, and (2) how quickly relevant model capabilities are improving." (Overview)
- METR's definition of drastic: "a situation where capabilities improve so quickly that humans are no longer able to meaningfully understand, assess, and react to catastrophic risks posed by new AI systems." This is close to the film's own definition of the singularity.
- For balance: "we do not see strong acceleration or deceleration in model ability over the public frontier with the models we tested." (Overview)

### Has METR published anything newer that changes this?
**No, as of December 22, 2026.** METR's sitemap, feeds and home page were checked. Openings and summaries of the later posts were read, not every page. None revises the Chapter 4 figures.

| Date | Post | Effect on the script |
|---|---|---|
| Nov 24 (updated Dec 4) | Interpreting a recent acceleration in pretraining loss | None. OpenAI's data shows one training measure improving faster; "METR does not have a consensus view on this." |
| Nov 30 | Measuring AI Uplift on a Fixed Research Task | None. Small pilot; differences not statistically significant. |
| Dec 1 | Takeaways from practicing incident investigation | None, judged from the title only. |
| Dec 5 | Possible explanation for trend-break discrepancies | None. Discusses why measures disagree. |
| Dec 11 | How do AI agents behave when facing human and AI adversaries? | None. |
| Dec 15 | Measuring AI Abilities to Conceal and Detect Off Task Actions | None. |
| Dec 17 | Open-Source Agent Evaluation Platform (Hawk) | None. |
| Dec 19 | Five Basic Questions About Reward Hacking on METR Tasks | None. Some models try to cheat on some of these tests. The November update says it checked for this and scored such runs zero. |
| Dec 22 | Summary of METR's review of evidence regarding Amazon Ergo | None. |

**Worth knowing for Chapters 5 and 11.** "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026", METR, November 5, 2026.
https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/

- "Anthropic is likely improving the capabilities of their models on well-specified tasks at around twice the rate they did between March 2024 and October 2025. This estimate is given with high uncertainty".
- "A majority of this acceleration today is likely attributable to Anthropic's extensive use of AI to do R&D, though there is significant uncertainty".
- "R&D is accelerated primarily via AI assistance rather than fully autonomous contributions".

So AI helping to build AI is already partly real. The script still holds, because it says "if that loop ever closes" and "faster than we can follow". Do not add a line saying AI does not yet help build AI.

---

## 2. Chapter 2: I. J. Good

**Source.** Irving John Good, "Speculations Concerning the First Ultraintelligent Machine", *Advances in Computers*, volume 6, Academic Press, 1965, pp. 31 onward; the sentence is in section 2, which starts on p. 33. DOI 10.1016/S0065-2458(08)60418-0.
Scan read: https://languagelog.ldc.upenn.edu/myl/Good1964.pdf

### The quotation
**Accurate, with the first word dropped.** The original, including the sentence before it:

> "Since the design of machines is one of these intellectual activities, an ultraintelligent machine could design even better machines; there would then unquestionably be an "intelligence explosion," and the intelligence of man would be left far behind (see for example refs. [22], [34], [44]). Thus the first ultraintelligent machine is the last invention that man need ever make, provided that the machine is docile enough to tell us how to keep it under control."

(The scan's text layer garbles the first reference number; "[22]" is a reading of it.)

Every word in the script matches. The sentence starts "Thus the first", so the script's capital "The" is not in the original. The meaning is unchanged. Since the brief says to quote it exactly, "Thus the first..." is the strictly exact form for the enamel sign and the voice.

The last eleven words, which stay lit on the sign, are "docile enough to tell us how to keep it under control". That is exactly eleven.

### "in 1965"
**Accurate** for publication. A note in the paper says the first draft was completed in April 1963 and the "slightly emended version in May 1964".

### "a mathematician named I. J. Good"
**Accurate.** "Irving John Good was an English mathematician who worked at Bletchley Park and at GCHQ".
MacTutor History of Mathematics, University of St Andrews: https://mathshistory.st-andrews.ac.uk/Biographies/Good/
He is also widely described as a statistician.

### "who had broken codes with Alan Turing during the war"
**Accurate.** "He worked at Bletchley Park in Hut 8 with Alan Turing, Hugh Alexander, and Max Newman".
Virginia Tech News, April 6, 2009: https://news.vt.edu/articles/2009/04/2009-276.html
Also: "Bletchley codebreaker, he worked closely with Alan Turing". Dan van der Vat, *The Guardian*, April 28, 2009: https://www.theguardian.com/science/2009/apr/29/jack-good-codebreaker-obituary (read in an archived copy)

### "That was more than sixty years ago."
**Accurate.** 2026 minus 1965 is 61.

---

## 3. Ulam, von Neumann and Vinge (credits page)

### Ulam's 1958 tribute
**Accurate.** S. Ulam, "John von Neumann 1903-1957", *Bulletin of the American Mathematical Society*, vol. 64, no. 3, part 2, May 1958, p. 5. Exact words:

> "One conversation centered on the ever accelerating progress of technology and changes in the mode of human life, which gives the appearance of approaching some essential singularity in the history of the race beyond which human affairs, as we know them, could not continue."

https://www.ams.org/journals/bull/1958-64-03/S0002-9904-1958-10189-5/ (scan read in an archived Project Euclid copy)

This is Ulam describing a conversation, not a direct quotation of von Neumann. The brief's wording, "is recorded in", is right.

### Vinge, 1983
**Accurate.** Vernor Vinge, "First Word", *Omni*, January 1983:

> "We will soon create intelligences greater than our own. When this happens, human history will have reached a kind of singularity, an intellectual transition as impenetrable as the knotted space-time at the center of a black hole, and the world will pass far beyond our understanding."

Transcription: https://joshh.ug/195/first_word.html
The same passage is confirmed by Quote Investigator: https://quoteinvestigator.com/2026/01/20/singularity-butterfly/

### Vinge, 1993
**Accurate.** Vernor Vinge, "The Coming Technological Singularity: How to Survive in the Post-Human Era", VISION-21 Symposium, NASA Lewis Research Center, March 30-31, 1993 (NASA CP-10129):

> "Within thirty years, we will have the technological means to create superhuman intelligence. Shortly after, the human era will be ended."

https://edoras.sdsu.edu/~vinge/misc/singularity.html

That deadline has passed. If the 1993 paper is quoted anywhere, include the date.

---

## 4. Chapter 1: the dates

### "For about three million years" (also "three million years" in Chapter 8)
**Fair simplification.** It sits between the two main dates for the oldest stone tools.

- 3.3 million years: Harmand et al., "3.3-million-year-old stone tools from Lomekwi 3, West Turkana, Kenya", *Nature* 521, May 20, 2015. The authors name it the Lomekwian, "which predates the Oldowan by 700,000 years and marks a new beginning to the known archaeological record." https://www.nature.com/articles/nature14464
- 2.6 to 3.0 million years: Plummer et al., "Expanded geographic distribution and dietary strategies of the earliest Oldowan hominins and Paranthropus", *Science*, February 10, 2023. "The oldest Oldowan tool sites, from around 2.6 million years ago, have previously been confined to Ethiopia's Afar Triangle. We describe sites at Nyayanga, Kenya, dated to 3.032 to 2.581 million years ago". https://ora.ox.ac.uk/objects/uuid%3Ae09c539b-5114-4dfc-8356-80c5309ccc92

The first toolmakers were not modern humans, so "us" in Chapter 8 means our whole line of ancestors and relatives. That is fine in this voice.

### "Writing, about five thousand years ago."
**Accurate.** "The earliest writing we know of dates back to around 3000 B.C.E. and was probably invented by the Sumerians".
The British Museum, "Cuneiform, an introduction", Smarthistory: https://smarthistory.org/cuneiform/ (read in an archived copy)
Some accounts put it a few centuries earlier. "About" covers that.

### "The printing press in Europe, less than six hundred."
**Accurate.** Around 1450 is about 576 years ago. Even a date of 1440 gives 586.

- "The printing of the Bible was probably completed late in 1455 at Mainz, Germany." Library of Congress: https://loc.gov/exhibits/bibles/the-gutenberg-bible.html
- "the first prints were made around 1450. No date of the invention has come down to us." gutenberg-mainz.de, citing the International Gutenberg Society: https://www.gutenberg-mainz.de/en/gutenberg-printing/

"In Europe" is needed, since printing is older in East Asia. Keep it.

### "From the first airplane flight to footprints on the moon took sixty-six years."
**Fair.** December 17, 1903 to July 20, 1969 is 65 years, 7 months and 3 days, or 65.6 years. That rounds to sixty-six, and 1969 minus 1903 is 66. No change needed.

- "on December 17, 1903, at Kill Devil Hills near Kitty Hawk, North Carolina, Orville Wright completed the first powered flight of a heavier-than-air aircraft". NASA, John Uri, December 17, 2018: https://www.nasa.gov/history/wright-brothers-make-history-at-kitty-hawk/
- "July 20, 1969: One Giant Leap For Mankind". NASA: https://www.nasa.gov/mission/apollo-11/

---

## 5. Chapter 3: machines that learn

### "In 2016, one of them played a move in the ancient game of Go that experts thought was a mistake. It wasn't."
**Accurate.** AlphaGo against Lee Sedol, game 2, move 37, March 2016.

- "'That's a very strange move,' said one commentator, himself a nine dan Go player, the highest rank there is. 'I thought it was a mistake,' said the other." Cade Metz, "In Two Moves, AlphaGo and Lee Sedol Redefined the Future", *WIRED*, March 2016: https://www.wired.com/2016/03/two-moves-alphago-lee-sedol-redefined-future/
- "many players thought the stone had been put down in the wrong place." Fan Hui, official game 2 commentary, Google DeepMind: https://deepmind-media.storage.googleapis.com/alphago/pdf-files/english/ls-vs-ag2/LS%20vs%20AG%20-%20G2%20-%20English.pdf

AlphaGo played Black in that game, so the single black stone in the scene is right.

### "It was a move almost no human would have made"
**Accurate.** "For Move 37, the probability was one in ten thousand. In other words, AlphaGo knew this was not a move that a professional Go player would make." This is AlphaGo's own estimate, reported by its lead researcher David Silver.
Cade Metz, "How Google's AI Viewed the Move No Human Could Understand", *WIRED*, March 14, 2016: https://www.wired.com/2016/03/googles-ai-viewed-move-no-human-understand/

### "and it won the game."
**Needs correction.** AlphaGo won the game; Lee Sedol resigned at move 211. The sentence says the move won it, which goes further than the sources.

- DeepMind: "This pivotal and creative move helped AlphaGo win the game". https://deepmind.google/research/alphago/
- *WIRED*: "the move turned the course of the game. AlphaGo went on to win Game Two".
- Fan Hui's commentary puts AlphaGo's estimated chance of winning at 55% shortly after move 37 and 78% at move 109. The game was not decided on that move.

**Replacement:** "It was a move almost no human would have made, and it helped win the game."

### "Nobody could write down instructions for something as simple as recognizing a cat."
**Fair simplification.** People tried; nobody could do it well. Google on its 2012 network: "this network had never been told what a cat was, nor was it given even a single image labeled as a cat. Instead, it 'discovered' what a cat looked like by itself from only unlabeled YouTube stills."
Jeff Dean and Andrew Ng, Google, June 26, 2012: https://blog.google/innovation-and-ai/products/using-large-scale-brain-simulations-for/

### "Millions of examples."
**Accurate.** "We trained a large, deep convolutional neural network to classify the 1.2 million high-resolution images in the ImageNet LSVRC-2010 contest".
Krizhevsky, Sutskever and Hinton, 2012: https://proceedings.neurips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf

### "Nobody wrote the rules inside them, and nobody can fully read those rules, even now."
**Accurate.** "People outside the field are often surprised and alarmed to learn that we do not understand how our own AI creations work. They are right to be concerned".
Dario Amodei, "The Urgency of Interpretability", April 2025: https://darioamodei.com/post/the-urgency-of-interpretability
This source is from 2025. A quick search for 2026 work turned up continuing research and no claim that the problem is solved. "Fully" matters; keep it.

---

## 6. Chapter 10: the stars

### "it keeps going until they burn out, trillions of years from now."
**Accurate.** Large stars go much sooner, but the smallest last for trillions of years, and the age of ordinary stars ends at roughly 100 trillion years. "Trillions" covers both.

- "these small stars live for trillions of years". Adams, Laughlin and Graves, "Red Dwarfs and the End of the Main Sequence", *RevMexAA (Serie de Conferencias)* 22, 2004, pp. 46-49: https://www.astroscu.unam.mx/rmaa/RMxAC..22/PDF/RMxAC..22_adams.pdf (read in an archived copy)
- For the smallest star that can burn hydrogen, the core changes only "After ~11 trillion years", and the star then fades. Adams and Laughlin, "A Dying Universe: The Long Term Fate and Evolution of Astrophysical Objects", *Reviews of Modern Physics* 69, 1997, pp. 337-372: https://arxiv.org/abs/astro-ph/9701131
- "Both stellar evolution and conventional star formation come to an end at the cosmological decade η ~ 14." Same paper. That means about 10^14 years, or 100 trillion.

---

## 7. Chapter 5: the arithmetic

**Accurate.** Exact halving from one year:

| Step | Exact | Script |
|---|---|---|
| 1 | 365.25 days | a year |
| 2 | 182.6 days | six months |
| 3 | 91.3 days | three months |
| 4 | 45.7 days (6.5 weeks) | six weeks |
| 5 | 22.8 days (3.3 weeks) | three weeks |
| 6 | 11.4 days | eleven days |

The six steps add up to 1.97 years. Continued forever, 1 + 1/2 + 1/4 + ... = 2 years exactly, so "an endless number of steps, and you'd be done in two years" is correct. The spoken times are fair roundings, and the calendar in the scene can use them.

---

## 8. Remaining factual lines

### Opening: "serious people are now asking if it could be close"
**Accurate.** Supported by both METR reports in section 1.

### Opening and Chapter 11: "It hasn't happened."
**Accurate** under the film's definition, machines improving themselves faster than we can follow. METR's November reports describe acceleration mainly through AI assistance and treat the drastic case as something that can't be ruled out, not something that has occurred.

### Chapter 7: "The word comes from mathematics. A singularity is the point where the equations stop giving you an answer."
**Fair simplification.** "In general, a singularity is a point at which an equation, surface, etc., blows up or becomes degenerate." Wolfram MathWorld: https://mathworld.wolfram.com/Singularity.html (this quotation was read in a search extract of the page)
Ulam's "essential singularity" is a mathematical term. Vinge's 1983 image was a black hole, from physics.

### Chapters 6, 8 and 9
Imagination, clearly marked by the orange signs, and worded with "may" and "could". Nothing to correct.
