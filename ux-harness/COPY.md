# UX test harness — participant wording (draft for David, task D20)

Every word a participant sees or receives comes from this file. Edit it freely. The build turns each section into the page text. Rules:

- Each section starts with `## Title · \`key\``. Keep the key as it is.
- Ordinary Markdown works: `#` heading, paragraphs, `-` lists, `**bold**`.
- A line starting with `→` is a button. The first is the main button.
- `{first}` is replaced with the participant's first name.

---

## Open page (no personal link) · `open`

# Help us test the membership card site

It takes about 10 minutes: try an early version of the site, then answer five short questions.

1. What's your first name?
2. Your email (we'll send a short thank-you)

→ Start

## Welcome · `welcome`

# Hi {first}, thanks for helping test the membership card site

You'll try an early version of a site, then answer five short questions. It takes about 10 minutes.

There are no wrong answers. We're testing the site, not you. If something is confusing, that's exactly what we need to know.

→ Get started

## What you're looking at · `wireframes`

# What you're about to see

This is a **wireframe**: a clickable sketch of a site. It's rough on purpose (gray, hand-lettered, marked DRAFT) so it's easy to change after we hear from you.

- Nothing is real, and nothing you type leaves this test.
- A few buttons don't do anything, but most do. Feel free to click around and explore.
- We want to learn what makes sense and what doesn't before we build the real thing.

→ Next

## Recording · `recording`

# Can we record you while you try it?

This part is optional. It helps a lot to hear what you're thinking. If you allow it, we'll record your **face and voice** with your front camera and microphone during the test. Please think out loud: say what you expect, what you're looking for, and what surprises you.

Either way, we record your taps, clicks and pointer movements inside the test so we can see where people get stuck. We don't record anything outside this page.

- **Who sees it:** David Jay and the small team designing the site. We won't share or publish it.
- **How long we keep it:** no more than 90 days, then it's deleted.
- **Changing your mind:** you can stop the camera at any point during the test. To have your session deleted, reply to the thank-you email.

→ Allow camera and microphone
→ Continue without recording

## Recording turned off · `recording_denied`

Your browser didn't allow the camera, so we'll continue without it. That's fine. Your taps and answers still help.

→ Continue

## The scenario · `scenario`

# Your scenario

Imagine you volunteer at **Maple Street Farm**, a community farm in your neighborhood. In this test, your name is **Lena**.

Today at the farm, Jo, the volunteer lead, mentioned they're starting to hand out digital membership cards to help organize volunteer shifts, and asked if you'd like one. You said sure.

A little later, Jo sends you a text.

There are two short parts.

**Part 1:** follow Jo's text and **sign up for a volunteer shift**. We'll tell you about part 2 when you're done.

→ Start

## Part 2 · `scenario2`

# Part 2: give someone a card

Now imagine you're also an **organizer at the Eastside Tenants Union** in your building. Your card there lets you give cards to new members.

Your neighbor in 4B just moved in and wants to join the union.

**Your task:** go to your cards and **give your neighbor a membership card**. When you're finished, feel free to look around, then press the green **Done** button in the upper right corner.

You can see this task again any time with the **Task** button at the top.

→ Start part 2

## Part 1 · `task1`

# Part 1: sign up for a volunteer shift

Jo has texted you a link to your new Maple Street Farm membership card.

**Your task:** open Jo's text, accept the card, then use it to **sign up for a volunteer shift**.

You can see this task again any time with the **Task** button at the top. When you're done with everything, press the green **Done** button in the upper right corner.

→ Start part 1

## Task reminder button · `task_button`

Task

## Back to the test · `task_back`

→ Back to the test

## Done button · `done_button`

Done

## Finished exploring? · `done_confirm`

# Finished exploring?

Next come five short questions.

→ Yes, I'm done
→ Keep exploring

## Questions · `survey`

# A few questions

Write as much or as little as you like.

1. Explain in your own words what this site does.
2. Did you want to see anything that wasn't visible in the interface?
3. Was anything especially confusing or frustrating? If so, what?
4. Did anything strike you as interesting or cool? If so, what?
5. Anything else you'd like to share?

→ Send my answers

## Thank you · `thanks`

# Thank you, {first}!

Your answers are saved, and a thank-you email is on its way. You can close this page now.

## Link not valid · `invalid`

# This link isn't working

Please use the link you were sent. If it still doesn't work, reply to the message it came in and we'll send a new one.

## Recording indicator · `rec_on`

Recording · Stop

## Thank-you email · `email_thanks`

Subject: Thank you for testing the Membership Card wallet

Hi {first},

Thank you for trying the Membership Card wallet prototype. Your feedback goes straight into the next version.

If you have more thoughts, or want your recording deleted, just reply to this email.

David Jay
Membership Card
