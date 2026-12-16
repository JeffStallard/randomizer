# From Shower Night to an Android App: Building with ChatGPT

It was shower night in my house, and neither of my kids wanted to go first.

I could have flipped a coin, but I had another idea. What if I asked ChatGPT to make a randomizer that would decide for us?

Using the voice interface on my phone, I described the problem and asked for a simple two-option picker, with one option for each of my kids. ChatGPT generated an interactive randomizer right in the conversation. I could tap a button and let it choose who would go first.

It solved the immediate problem. It also gave me an idea for something more useful.

## From a conversation to an application

I liked the randomizer enough that I wanted to use it again without opening ChatGPT and finding the original conversation. Could I turn it into an Android app?

ChatGPT suggested creating a progressive web app, or PWA. Rather than building a native Android application and distributing an APK, we could build a small website that I could install directly from Chrome. It would have its own home-screen icon, feel like a standalone app, and be designed to work offline.

For what I needed, that was a much simpler approach.

I already had a GitHub account, so I asked if I could host the app using GitHub Pages. That gave us a straightforward way to publish the application without maintaining a web server.

## Human and AI collaboration

I created a new GitHub repository named `randomizer` and asked ChatGPT to create its README and application files.

We hit a snag. Although ChatGPT was already connected to my GitHub account, it couldn't write to the new repository because I hadn't granted the integration access to it. I adjusted the repository permissions in GitHub, and ChatGPT was able to continue.

It created the HTML interface, CSS styling, JavaScript for the random selection and saved choices, a web app manifest, icons, and a service worker for offline operation. It committed the files to GitHub, checked the uploaded files, and tested the application logic.

One useful design decision was to save the names on the device rather than include my children's names in the public source code.

I enabled GitHub Pages, watched the build and deployment process, and opened the published site. The randomizer was no longer just something running inside a conversation. It was a website I could visit independently.

## The creative part: iteration

When I saw the initial app, I immediately thought of a way to make it more useful.

Why limit it to two choices? With a configurable list, I could use it to randomly select a restaurant, decide who goes first in a game, or make any number of other everyday decisions.

I asked ChatGPT to make the number of choices customizable. It updated the app to support between two and twenty choices, with buttons to add and remove items. The probability adjusts automatically so that every choice has an equal chance of being selected. The update also preserves previously saved names.

With the app now serving a more general purpose, I decided the original title, "Who showers first?", was too specific. I asked for one final change: rename it **Jeff's Randomizer**.

Both changes were committed to the same repository, and GitHub Pages successfully redeployed the application. I didn't need to create a new app or repeat the original setup.

## What I ended up with

The finished project is a mobile-friendly randomizer with:

- A customizable list of two to twenty choices.
- An equal probability for every choice.
- Local storage that remembers the choices.
- An installable Android home-screen icon.
- Offline caching designed to work after the app has loaded and prepared its files.

The site is live, and the next step is installing it on my phone and confirming that it works offline in everyday use.

## What I learned

The interesting part of this experience wasn't the complexity of the application. The underlying idea is extremely simple.

What interested me was the creative process itself. I began with a small, practical problem, used a conversation to explore a solution, saw a working prototype, and discovered additional possibilities as I interacted with it.

I didn't need to write the HTML, CSS, or JavaScript myself. My role was to describe the problem, make decisions, evaluate the results, and suggest improvements. ChatGPT's role was to translate those ideas into working code and help me navigate the tools needed to publish it.

There were still things I needed to do myself, such as creating the repository, authorizing access, and enabling GitHub Pages. And ultimately, I need to test the installed application on my phone. Those steps matter.

But what started as a question about which of my kids should shower first became a genuinely reusable application through a series of ordinary conversations.

That's a rather interesting way to turn an idea into something real.

---

**Try it:** [Jeff's Randomizer](https://jeffstallard.github.io/randomizer/)

**View the source:** [GitHub repository](https://github.com/JeffStallard/randomizer)
