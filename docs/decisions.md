# Design and engineering notes

## Visitor journey

The primary action jumps directly to the trial form. Visitors who want more detail can inspect coaching, equipment, four fitness goals, video zones and a movement comparison before choosing a session or plan. The class picker uses Pune time. Each class selection carries the day and start time into the enquiry. Changing any field invalidates the old draft.

## Architecture

- index.html contains semantic page sections and the persistent header. src/style.css holds the brand palette, locally bundled typography and responsive layout.
- src/main.js measures chapter offsets on layout changes. A single ScrollTrigger interpolates the dumbbell pose from scroll position. The sequence runs in either direction without queuing animations.
- src/model.js builds the model from Three.js geometry. src/fallback.js projects the same shape onto a 2D canvas. Desktop starts with the canvas and defers WebGL. Phones and data-saving browsers can avoid the 3D download. The model fades out near the comparison and timetable to keep the controls clear.
- src/training.js coordinates the goal selector, videos and comparison slider. Only the active video near the viewport receives a source. Pausing, leaving the section or hiding the tab stops playback.
- src/visit.js owns the sample schedule, pricing and message draft. src/reviews.js renders approved feedback when supplied.

## Release checklist

1. Run a clean install, formatting check, production build and browser suite.
2. Test a direct jump to the trial form and a class enquiry with a name containing an ampersand. Confirm that changing the plan clears the old message.
3. Try mobile Safari and Chrome on actual devices, including landscape, low-power mode and reduced motion. Check video availability, touch scrubbing, keyboard focus and WhatsApp handoff.
4. Before a business launch, obtain the exact location, authorised imagery, membership terms, staff approval for messaging and an accurate schedule. Replace the demo notices only after approval.
