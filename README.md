# IB DP Physics — Interactive Lessons

Interactive lessons for the IB Diploma Programme Physics course (first assessment 2025).
Each lesson turns a concept-formation problem into a guided learning path: essential
knowledge, a problem-solving strategy, a step-by-step solver with a hint ladder and
diagnostic feedback, a simulation lab, extension questions, a misconception self-check,
and references to the IB syllabus and to the Cambridge (Tsokos) and Oxford textbooks.

Live site: https://sevketgunduz.github.io/ib-physics/

## Chapters
- `dynamics/` — Motion Under Net Force (IB A.1, A.2, A.3)
- `circular-motion/` — Circular Motion problem book (AP/IB): scenarios, figures, solution space, worked solutions
- `concept-map/` — Interactive concept map with simulations and links to the problems
- `problems/` — Problems with simulations and step-by-step solutions, grouped by theme code (IB A.2, A.3, B.1, B.2, B.3, E.1)

## Structure
Plain HTML/CSS/JavaScript, no build step. Each lesson is a single HTML file;
`dynamics/dynamics-course.js` draws the shared contents panel. To publish a new
lesson, add its file to `dynamics/` and set `file:` on its entry in `dynamics-course.js`.
