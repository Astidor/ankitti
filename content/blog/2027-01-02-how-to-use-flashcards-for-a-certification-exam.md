---
title: How to use flashcards for a certification exam
description: What to put on cards for IT and professional certifications, how to use the exam guide, and a simple plan that leaves time for practice tests.
date: 2027-01-02
keywords: certification exam study, aws certification flashcards, certification flashcards, how to study for a certification
---

Use flashcards for the things a certification exam expects you to know without looking them up: terms, what each tool or service is for, limits, steps and the differences between similar options. Build the cards from the official exam guide as you study each topic, and review them a little every day. Then use hands-on work and practice questions to learn how to apply them, because cards alone won't do that.

The examples here lean towards IT certifications such as the AWS ones, but the method works for project management, accounting, safety and other professional exams too.

## Start with the exam guide

Most certification bodies publish an exam guide or syllabus. It lists the topics, and it often shows how much of the exam each area is worth. Read it before you make a single card, and check that it matches the exam version you've booked. Versions get replaced, and old course material and shared decks don't always keep up.

Copy the topic list somewhere you can tick it off. Then mark each line with one of three labels:

| Label | What it means | What to do |
| --- | --- | --- |
| New | You couldn't explain it at all | Study it, then make cards |
| Shaky | You recognise it but mix up details | Make cards for the details |
| Solid | You use it at work and can explain it | Test yourself with questions first |

If you already do some of this job, the third label can save you a lot of time. Be honest about it, though. Using something in one particular way at work isn't the same as knowing what the exam asks about it.

Give more cards to heavily weighted areas, and more still to those that are both heavy and new to you.

## Decide what deserves a card

A card works when the question has one clear, short answer. A lot of certification content fits that well.

| Type of knowledge | Example question | Answer |
| --- | --- | --- |
| Purpose | Which AWS service is used for object storage? | Amazon S3 |
| Difference | Which is stateful, a security group or a network ACL? | The security group |
| Fixed fact | Which port does HTTPS use by default? | 443 |
| Term | What does "least privilege" mean? | Giving only the access needed to do the job |
| Scenario clue | Several Linux servers need to share one file system. EBS or EFS? | EFS |

Leave out anything you'd need a page to explain. Read about it, draw it or build it, and make a card only for the parts you forget afterwards.

Be careful with numbers such as service limits, quotas and prices. They can change, so take them from current official documentation, and only card the ones your exam guide or course suggests you need.

## Write cards that tell similar things apart

Many certification questions offer several options that could all sound reasonable. Knowing each term on its own is often not enough. You need to know why one fits and another doesn't.

So when two things look alike, write a card about the boundary between them:

- **Front:** You need to allow some traffic and explicitly block one address range at the subnet level. Security group or network ACL? **Back:** Network ACL, because security groups only have allow rules.
- **Front:** A server needs a disk that behaves like a local drive. Object, block or file storage? **Back:** Block storage.
- **Front:** In project management, what is the difference between a risk and an issue? **Back:** A risk might happen. An issue has already happened.

Then add the reverse angle where it helps: "When would you choose a security group?" Keep each card to one difference. A card that compares five services at once is hard to rate and easy to half-remember. The post on [one fact per card](/blog/one-fact-per-card-why-atomic-flashcards-work/) shows how to split bigger ones.

## Make cards as you go, not at the end

It's tempting to finish the whole course and then turn your notes into cards. By then you've forgotten much of the start, and you face a huge pile of new cards close to the exam.

Instead, after each lesson or chapter, write five to fifteen cards on what mattered. Write them in your own words while you can still remember the explanation. Start reviewing them the next day.

On an Anki-style schedule, a card you keep answering with **Good** comes back about 1, 4, 12 and 32 days after you learn it. That's why starting early pays off: a card from your first week gets several reviews before an exam two months away. The guide to [spaced repetition](/spaced-repetition/) explains how the gaps grow.

Shared decks can fill gaps, but check their answers against current documentation. Avoid "exam dumps" that claim to contain real questions. Certification bodies generally treat their questions as confidential, so using dumps can break the rules you agree to, and memorising answer letters won't help you in the job.

## An eight-week plan

Adjust this to your own date and the size of the exam.

| Weeks | New cards | Main job |
| --- | --- | --- |
| 1 to 5 | About 10 a day | Work through the exam guide, do hands-on practice, review due cards |
| 6 and 7 | Only from mistakes | Full practice tests under time, then study the gaps |
| 8 | None | Review weak cards, one light practice test, rest before the day |

Ten new cards a day for five weeks is 350 cards. Expect roughly 30 to 40 reviews a day once it settles in, and more if you're forgetting a lot. That usually fits into a short session, which leaves your longer study blocks for labs and reading.

If your exam is closer than this, the [study plan for the month before an exam](/blog/flashcard-study-plan-month-before-exam/) shows how to compress it.

## Let practice and hands-on work lead

Flashcards keep facts available. They don't teach you to configure something, read a long scenario or manage your time. For IT certifications, build the things you're reading about, using a free or low-cost practice environment where one exists. Watch for charges, and delete what you create when you've finished.

After each practice test, go through every question you got wrong or guessed:

1. **You didn't know a fact.** Make a card for it.
2. **You confused two options.** Make a card about the difference.
3. **You missed a word such as "cheapest" or "most secure".** No card needed at first. Practise underlining the requirement.
4. **You didn't understand how something works.** Go back and study or build it, then make a card.

Don't copy practice questions onto cards word for word. You'll start remembering the shape of the question instead of the idea. Card the fact behind it.

## If you use Ankitti

Ankitti is free and works in your browser, including offline. You can import a list of terms from a `.csv` file or bring in an Anki `.apkg` deck, though images and audio from `.apkg` files aren't imported yet. With a free account, AI deck drafts can give you a starting set from a topic; check every answer against official material before you study it. **Practise anyway** lets you run through a deck in the final days without changing its schedule.

## The takeaway

Let the exam guide choose your topics, card the facts and differences, and let labs and practice tests show you what's missing. Start now, while the exam still feels far off: open the guide, pick one topic and write five cards on it.
