---
title: "Cloze deletion cards: when to use them and when not to"
description: What cloze deletion cards are, the kinds of material they suit best, where they fail, and how to write gaps that test real recall instead of guessing.
date: 2026-11-30
keywords: cloze deletion, cloze deletion anki, fill in the blank flashcards, cloze cards
---

Use a cloze card when a fact makes most sense inside a sentence: a key term in a definition, a word in a foreign-language sentence, one item in a list or one number in a rule. Avoid cloze when the answer is long, when the rest of the sentence gives the answer away, or when you really need to recall something from a plain question with no sentence around it. Done well, cloze cards are quick to make and quick to review. Done badly, they turn into a game of guessing the missing word from the shape of the sentence.

This post explains how cloze cards work, where they shine, where they let you down, and how to write gaps that make you remember rather than recognise.

## What a cloze card is

A cloze deletion card shows a sentence with a part hidden, and you recall the missing part. The name comes from the cloze test, a fill-in-the-gap exercise long used in reading and language teaching.

In Anki and the apps that follow its format, you mark the hidden part with double curly brackets:

`The capital of Australia is {{c1::Canberra}}.`

When you review, you see "The capital of Australia is [...]." and try to recall the answer before flipping. The number after the `c` matters. In Anki, each number becomes its own card, so `{{c1::…}}` and `{{c2::…}}` in the same sentence give you two cards, each with a different gap. Parts that share a number are hidden together on the same card.

That makes cloze a fast way to get several small cards from one sentence you only have to write once.

## When cloze cards work well

### Definitions and key terms

A definition gives a term its meaning, and the meaning gives the term its context. Cloze lets you test the term inside that context:

`The {{c1::mitochondria}} are the part of the cell that produces most of its ATP.`

You could make a second card from the same sentence that hides "ATP" instead. Each card asks for one thing, and you only wrote the sentence once.

### Words in a new language

Language learners often find cloze one of the most useful card types. A sentence shows how a word is really used: its grammar, the words it goes with, the kind of situation it belongs to.

`Ayer {{c1::fui}} al mercado con mi hermana.` (Yesterday I went to the market with my sister.)

Hiding the verb makes you produce the right form in a real sentence, which is closer to speaking than recalling a word from a list. Keep a translation or a short clue visible so you know what meaning you're aiming for.

### Items in a list

Lists are hard on a single card, because forgetting one item counts as a miss. Cloze lets you keep the whole list in view while recalling one item at a time:

`The stages of mitosis, in order: prophase, {{c1::metaphase}}, {{c2::anaphase}}, {{c3::telophase}}.`

Each card shows the other stages as context and hides only one. The earlier post on [one fact per card](/blog/one-fact-per-card-why-atomic-flashcards-work/) covers other ways to split lists.

### Numbers and rules with a fixed shape

Formulas, dates and rules that always appear in the same frame suit cloze well:

`Water boils at {{c1::100}} °C at sea level.`

`In Python, list indexes start at {{c1::0}}.`

## When cloze cards let you down

### The sentence gives the answer away

This is the most common problem. If the grammar, the first letter or the surrounding words point straight at the answer, you're recognising, not recalling.

`An {{c1::apple}} a day keeps the doctor away.`

Most people fill that in from the saying alone, without knowing anything new. The same happens with study material you've read many times: you start to remember the sentence's rhythm rather than the fact. If you notice you can answer a cloze card without thinking about its meaning, rewrite it.

### Too many gaps on one card

Hiding three parts of the same sentence under one number makes the card hard to answer and hard to rate:

`{{c1::Paris}} is the {{c1::capital}} of {{c1::France}}.`

With nearly every word missing, there's no context left, and getting two out of three gives you the same problem as any big card: should you press Good or Again? One gap per card is the safe default.

### Long answers

A cloze gap should hide a word, a name, a number or a short phrase. If the hidden part is a whole clause, you'll end up reading it and nodding instead of recalling it. Split the sentence into smaller pieces, or use a plain question-and-answer card with a short answer.

### Facts you need without a sentence around them

Real life rarely hands you the sentence. If you need to name a drug's class when a patient's chart lists the drug, or say a word in a conversation, the cue you'll face is short and plain. A cloze card that always shows the same long sentence can train you to recall the answer only in that sentence. For these facts, add a plain card with a short question too: "Spanish for *I went*?" or "Drug class of atorvastatin?"

### Pasting paragraphs from your notes

It's tempting to copy a paragraph from a textbook and hide a few words. It's quick, but you end up with long cards full of text you skim past, and gaps chosen because they were easy to hide rather than because they matter. Cloze works best on a sentence you've trimmed and written in your own words.

## How to write a good cloze card

A short routine that works for most material:

1. **Pick the fact first, then write the sentence.** Decide what you need to remember, then write the shortest sentence that gives it enough context.
2. **Hide the part that carries the meaning.** Hide the term, the number or the key word, not a filler word you could guess.
3. **One gap per card.** Use a new number for each extra gap so each becomes its own card.
4. **Check for giveaways.** Read the card with the gap and ask whether you could fill it in without knowing the subject. Watch for "a" versus "an", plural endings and well-known phrases.
5. **Add a clue when the gap is ambiguous.** If several answers would fit, add a word of context, such as "(organelle)" or "(past tense)". In Anki you can also add a hint after a second pair of colons, like `{{c1::fui::ir, past}}`, which shows the hint in place of the gap.
6. **Keep a plain card for the facts that matter most.** For the things you'll need to recall cold, pair the cloze card with a short question card.

### A quick comparison

| Material | Cloze? | Why |
| --- | --- | --- |
| A key term in a definition | Yes | The sentence gives meaning to the term |
| A verb in a foreign-language sentence | Yes | You practise the form in real use |
| One item in a list | Yes | You see the list but recall one item |
| A long explanation | No | The gap would be too big to recall |
| A well-known phrase or saying | No | The answer comes from the phrase, not memory |
| A fact you'll need from a short cue | Use both | Cloze for context, a plain card for quick recall |

## If you use Ankitti

Ankitti supports cloze cards with the same `{{c1::…}}` marking, alongside plain question-and-answer cards and pictures on cards, so you can choose the right type for each fact. If you're moving from Anki, `.apkg` import brings across cloze cards with their text and tags. Card drafts are saved as you type, so you can take a moment to trim a sentence or check it for giveaways. Reviews follow Anki-style SM-2 scheduling, explained in the guide to the [SM-2 algorithm](/sm2-algorithm/).

## The takeaway

Cloze cards are at their best when a fact needs its sentence: terms in definitions, words in a language, items in a list. Keep one short gap per card, make sure the sentence doesn't hand you the answer, and back up the most important facts with a plain question card. For more on writing cards that are quick to review, see the post on [how to write good flashcards](/blog/how-to-write-good-flashcards-10-rules-that-save-hours/), and the guide to [spaced repetition](/spaced-repetition/) for the method behind it all.
