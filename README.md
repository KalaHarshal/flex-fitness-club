# Flex Fitness Club

[View the live site](https://flex-fitness-club.vercel.app/)

A responsive gym website concept for Baner, Pune. Pick a goal, explore the training floor and prepare a free-trial enquiry for a specific class. Built with vanilla JavaScript, Three.js, GSAP ScrollTrigger and Vite.

![Flex desktop homepage](docs/desktop.jpg)

[Mobile preview](docs/mobile.jpg) · [Design and engineering notes](docs/decisions.md) · [Media credits](public/credits.txt)

## Run locally

Use Node.js 24 and npm. Open the directory containing package.json in a terminal.

```sh
npm ci
npm run dev
```

Visit the local URL printed by Vite. No account, API key or database is required.

## Verify the production build

```sh
npm run check
npm run build
npx playwright install chromium
npm test
npm run preview
```

Playwright starts its own preview server on port 4173. Close any previous preview before running the tests. Linux development machines may need `npx playwright install --with-deps chromium`. The GitHub Actions workflow runs these checks on pushes and pull requests. The test suite uses desktop and mobile Chromium viewports.

## Publish on GitHub and Vercel

1. Create an empty GitHub repository called `flex-fitness-club`. Leave README and license creation unchecked. Extract the ZIP and open the folder containing this file.
2. Replace YOUR_USERNAME with your GitHub username, then run the following commands in that folder.

```sh
git init -b main
git add .
git commit -m "Build Flex Fitness Club training and trial website"
git remote add origin https://github.com/YOUR_USERNAME/flex-fitness-club.git
git push -u origin main
```

3. In [Vercel](https://vercel.com/new), import the repository. Keep the root directory at the folder containing package.json. Use Vite, build command `npm run build`, output directory `dist`. The project includes vercel.json.
4. Deploy. Open the resulting URL on a phone and a desktop. Check the first scroll, session selection and WhatsApp link. Add the live URL to the GitHub About panel and portfolio.

## Configure a real club

- The demo shows a recurring sample timetable and prices. Edit src/visit.js and the hours, neighbourhood and copy in index.html. Change the India time zone if relocating.
- With no configuration, WhatsApp opens a recipient picker. To address an approved business number, set `VITE_CLUB_WHATSAPP` in Vercel and redeploy. Use digits only, including the country code. For development, copy .env.example to .env.local. Vite exposes this value to browsers. Never put secrets in client variables.
- The visitor reviews the draft before opening WhatsApp. Their first name, plan and class become part of the WhatsApp URL. The website has no database, payment collection, automatic sending or reservation system. A coach needs to confirm the session.
- Add consented testimonials to src/reviews.json as an array of objects containing `name` and `quote`. An empty array removes the section. Replace illustrative images with approved local media. The comparison shows two exercises and makes no claims about a member's transformation.
- Photo, video and poster sources are recorded in public/credits.txt. Third-party media, fonts and libraries retain their own licenses. Review usage and redistribution terms before a public release. The logo and page are for a fictional fitness business.

## Portfolio description

Designed a mobile-first gym enquiry flow with a scroll-controlled 3D dumbbell, a lighter canvas renderer, on-demand training footage and a class timetable linked to WhatsApp. Added reduced-motion controls and automated browser tests for navigation, form state and scroll behaviour.
