---
title: "One fact per card: why atomic flashcards work"
description: What an atomic flashcard is, why one fact per card makes reviews faster and ratings honest, and how to split lists, processes and definitions well.
date: 2026-11-29
keywords: atomic flashcards, minimum information principle, one fact per flashcard, how to split flashcards
---

An atomic flashcard tests one fact, and only one. It works because a small card is either remembered or not, so your answer button tells the scheduler the truth, and the card can be given exactly the gap it needs. Big cards mix things you know with things you don't, which makes reviews slow, ratings fuzzy and forgetting more likely.

The idea is often called the minimum information principle. Piotr Woźniak, who created SuperMemo and the SM-2 algorithm, put it near the top of his well-known "twenty rules" for formulating knowledge. The earlier post on [how to write good flashcards](/blog/how-to-write-good-flashcards-10-rules-that-save-hours/) gives it a short paragraph. This post goes further: why it works, how to tell when a card isn't atomic, how to split different kinds of material, and how to avoid splitting too far.

## What "one fact" actually means

A fact, for this purpose, is the smallest thing you can recall in one go and check as right or wrong. It's not always a single word. "Water boils at 100 °C at sea level" is one fact, even though the answer has a number and a unit. "The French word for *apple*" is one fact. "What does the `git stash` command do?" can be one fact if the answer is a short phrase like "saves your uncommitted changes and clears them from the working directory".

A good test is to say the answer out loud. If it fits in one breath and you'd mark it right or wrong without hesitating, the card is probably atomic. If you find yourself thinking "well, I got most of it", it isn't.

## Why small cards work better

### Your rating stays honest

Spaced repetition only works if your rating matches what happened. Imagine a card asking for four symptoms of an illness. You recall three. Is that **Again** or **Good**? Neither is right. If you press Good, the missing symptom is pushed out to a longer gap it isn't ready for. If you press Again, the three you knew are dragged back for extra reviews they didn't need.

With four separate cards, there's no dilemma. Three get Good, one gets Again, and each is scheduled on its own.

### The odds stack up against big cards

Here's a simple illustration. Say you remember each of four facts nine times out of ten. On four small cards, each one succeeds 90% of the time. On one big card that needs all four, you only succeed when every part comes back at once, which works out at about 0.9 × 0.9 × 0.9 × 0.9, or roughly two times in three.

So the big card fails far more often than any of its pieces, and each failure sends it back to the start. In an Anki-style SM-2 schedule, a forgotten card goes back through short relearning steps, returns at a gap of about a day, and loses some of its ease. Repeated failures are how a card turns into a leech. The post on [what to do when you keep forgetting the same card](/blog/what-to-do-when-you-keep-forgetting-the-same-card/) covers that in detail.

### Reviews are quicker

An atomic card takes a few seconds: read, recall, check, rate. A big card takes longer to answer and longer to check, because you have to compare several parts against the back. Five quick cards often take less time than one slow one, and you'll fail them less.

### Each memory gets a clear cue

Recall is triggered by a cue. A narrow question points to one answer, so the link between question and answer is direct. A broad question like "Tell me about the Treaty of Versailles" has many possible answers, and the one you recall depends on luck. Narrow questions build sharper memories.

## How to tell a card isn't atomic

Watch for these signs, either when you write a card or when you review it:

- The answer has the word "and" in it, or more than one line.
- The question asks you to "list", "describe" or "explain".
- You often get it half right.
- You read the back and nod rather than check.
- It has become slow to review, or you've started to dread it.

Any one of these is a hint to split the card.

## How to split common kinds of material

Different material splits in different ways. Here are the cases that come up most.

### Lists

Lists are the classic problem. "Name the stages of mitosis" fails whenever one stage slips. Options, from simplest to most thorough:

- **One card per item, with a distinguishing clue.** "Which stage of mitosis is when the chromosomes line up in the middle of the cell?" Answer: metaphase.
- **Cloze cards on the full list.** Write the list once and hide a different item on each card, so you see the whole sequence but only recall one gap at a time.
- **An order card, if the order matters.** "Which stage of mitosis comes straight after metaphase?" This tests the sequence one step at a time.

### Processes and sequences

For a process with steps, make one card per link: "After step X, what happens next?" Linking each step to the one before builds the chain without asking you to recite all of it at once. Once the links are solid, you can practise the whole process separately, for example by writing it out from memory now and then.

### Definitions

A textbook definition often packs in several ideas. "Osmosis is the net movement of water molecules across a partially permeable membrane from a region of higher water potential to a region of lower water potential" has at least three parts. Try:

- "Osmosis is the movement of which molecules?" Water.
- "Osmosis happens across what kind of membrane?" Partially permeable.
- "In osmosis, water moves from higher to lower what?" Water potential.

You'll still want one card that asks for the term from a short description, so you can name the idea when you see it.

### Vocabulary

For a word with two common meanings, decide whether you need both from one cue. Often it's fine to keep "Spanish: *banco*" with the answer "bank; bench", because the pair is short and you'll usually recall both. If you keep missing one of them, split it into two cards with a context clue each: "*banco* (money)" and "*banco* (park)".

### Comparisons

When two things are easily confused, a card asking for the difference is still atomic, as long as it asks for one difference. "What's the difference between mitosis and meiosis?" is too broad. "How many daughter cells does meiosis produce?" and "Does mitosis or meiosis produce genetically identical cells?" are each one fact.

## Don't split too far

Atomic doesn't mean meaningless. A few things to keep in mind:

- **Keep enough context.** "What year?" with an answer of 1789 is too small to mean anything. "In what year did the French Revolution begin?" is still one fact, but it has a full question.
- **Understand first.** Splitting a topic you don't understand into twenty cards gives you twenty disconnected sentences. Make sense of the whole idea, then make cards for the pieces.
- **Add "why" cards.** Small fact cards can leave gaps between ideas. A few cards that ask "why does this happen?" or "what would happen if…?" help the facts hang together. Keep the answers short.
- **Don't make cards you won't need.** Every card costs reviews for months. Splitting a big card into ten tiny ones is only worth it if you need all ten.

A useful balance: as small as possible while the question still makes sense on its own.

## If you use Ankitti

Ankitti supports the card types that make atomic cards easy to write: plain question-and-answer cards, cloze cards with `{{c1::…}}` for hiding one item at a time, and pictures on cards. Card drafts are saved as you type, so splitting a card into several doesn't lose your work. Reviews follow Anki-style SM-2 scheduling, which you can read about in the guide to the [SM-2 algorithm](/sm2-algorithm/), and keyboard shortcuts (Space to flip, 1–4 to rate) keep a run of small cards quick.

## The takeaway

Make each card ask for one thing you can recall in one breath. Small cards give honest ratings, fail less often and take seconds to review. Split lists, processes and definitions into pieces, keep enough context for each question to stand on its own, and only make the cards you'll actually use. For the reasoning behind spaced repetition itself, see the guide to [spaced repetition](/spaced-repetition/).
