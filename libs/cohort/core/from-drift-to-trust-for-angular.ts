import {
  cohortRouterHelper,
  externalLinks,
} from '@marmicode/shared/router-helpers';
import { createCohort } from './cohort';
import pictureUri from './from-drift-to-trust-for-angular.webp';
import shareImageUri from './from-drift-to-trust-for-angular.og.jpg';
import thumbnailUri from './from-drift-to-trust-for-angular-thumbnail.webp';

/**
 * The six weeks of the cohort: the schedule and the agenda are both derived from them.
 */
const WEEKS = [
  {
    emoji: '✅',
    title: "Tests Agents Can't Cheat",
    items: [
      'Why almost-right code erodes trust, and what a test must do to stop it.',
      'A test strategy for agent-written code: how wide each test goes, what to fake, and how a contract keeps the fake honest.',
    ],
    outcome:
      "You leave with tests you can read and your agent can't game, and a test strategy you can take back to your team.",
  },
  {
    emoji: '👀',
    title: 'Runtime Truth',
    items: [
      'Hand the agent your testing judgment as a skill, then compare its tests with yours.',
      'Let it inspect runtime values in the running test with Wallaby instead of guessing from the source.',
      'Give your agent fast and precise feedback through the Chrome DevTools Protocol and WebMCP.',
    ],
    outcome:
      'You leave with techniques that make even a cheaper model debug faster than a frontier one: tests and runtime inspection instead of guesswork and console.log calls.',
  },
  {
    emoji: '🧭',
    title: 'The Charted Coding Cycle',
    items: [
      'Chart the intent with a design doc, then plot the waypoints: small PRs that let agents and humans focus, work in parallel, and reduce the cost of context switching.',
      'Go scaffold, red, green: each step has a precise intent, so you steer while the change is still small instead of untangling one big diff at the end.',
      'Make the agent keep behavioral and structural changes apart, so you focus on what matters and a deterministic check finds the needle in the haystack.',
    ],
    outcome:
      'You leave with a methodology that means less back and forth, less context switching, more collective ownership, more trust, and more continuous delivery.',
  },
  {
    emoji: '⚓',
    title: 'The Harness',
    items: [
      "Back pressure and guardrails the agent can't quietly bypass.",
      'The agent catches its own mistakes before it hands control back to you.',
      "Architecture boundaries the agent can't quietly cross, enforced with Nx even if your project doesn't use Nx.",
    ],
    outcome:
      'You leave with checks wired into your agent that run on every change, including your architecture boundaries.',
  },
  {
    emoji: '🔬',
    title: 'Learn From the Drift',
    items: [
      'Detect when you steer the agent, and compound the learnings as you go.',
      'Extract agent sessions and analyze where the trajectories drifted.',
      'Turn the patterns into skills, then evaluate them so the fix survives the next model update.',
    ],
    outcome:
      'You leave with a repeatable retrospective on your agent sessions, and one skill with an eval behind it.',
  },
  {
    emoji: '🔁',
    title: 'The Charted Loop',
    items: [
      'Loop engineering: let the agent run a whole PR on its own, with a loop that knows when it is done and when it is stuck.',
      'Get back a PR whose commits tell the story, so you review intents instead of a wall of diff.',
      'Turn the autonomy dial, from hands on helm to autopilot, so each task gets the oversight it deserves.',
    ],
    outcome:
      'You leave with a loop you can run unattended, and an autonomy dial to set how far to trust it.',
  },
];

export const FROM_DRIFT_TO_TRUST_FOR_ANGULAR = createCohort({
  id: cohortRouterHelper.FROM_DRIFT_TO_TRUST_FOR_ANGULAR_ID,
  title: 'From Drift to Trust: Test-First Agentic Engineering for Angular',
  shortTitle: 'From Drift to Trust',
  location: 'online',
  nextCohort: 'Early 2027',
  schedule: {
    videoCourse: {
      emoji: '🎬',
      when: 'Before week 1',
      label: 'Video course',
      description: 'Pragmatic Angular Testing, at your own pace',
    },
    liveSession: { when: 'Every week', label: 'Live session', duration: '3 h' },
    weeks: WEEKS,
    community: {
      emoji: '💬',
      when: 'Between sessions',
      label: 'Discord',
      description: 'Private community, open all week',
    },
  },
  pictureUri,
  thumbnailUri,
  shareImageUri,
  shareSubtitle: 'Test-First Agentic Engineering for Angular',
  pictureAltText:
    'The instructor in a kitchen apron, holding a cooking pot with the Angular logo between a compass and a green check, with Vitest, Claude Code, Cursor, GitHub Copilot and a loop arrow going in as ingredients.',
  offer: {
    type: 'early-bird',
    price: 1570,
    originalPrice: 1870,
  },
  subheading: `Ship AI-written Angular code you can trust.
Six weeks to build the tests, the harness
and the team practices that keep your agents on course.`,
  waitlist: {
    /* Google Form "From Drift to Trust with Angular - English - Waitlist". */
    url: 'https://docs.google.com/forms/d/1rQfN5CjQnxDJs6yoSKVMahPOVeYEX9DjDC7vEeRB-eU/viewform',
  },
  language: 'en',
  description: `
Coding agents write Angular code faster than any team can review it. The code is almost right, the tests are green because the agent edited them until they passed, and you either review every line or merge on faith. **That is drift.**

This cohort is six weeks to replace it with **trust you can explain**: tests the agent can't game, a harness it can't quietly bypass, changes organized in small charted steps so you can focus on what matters, and a team habit of learning from every agent session.

**The format: a course, a live session every week, and a community.**

- **Six live sessions**: one a week, three hours, hands-on. 3 pm to 6 pm CET, usually 9 am to noon ET. You leave each one with something working, ready to take back to your team.
- **The video course**: [Pragmatic Angular Testing](${externalLinks.pragmaticAngularTestingCourseUrl}) is included: 53 lessons, 4.5 hours, with exercises, a tutor and solutions. You watch the testing fundamentals before week 1, so live time goes to building the whole workflow around your agent: tests, harness, evals and loop engineering.
- **A private Discord**: I'm there between sessions to answer your questions, and you compare notes with the rest of the cohort.
`,
  benefits: [
    {
      icon: 'theater_comedy',
      title: 'Tests That Survive Change',
      description:
        'One change, and the agent rewrites dozens of tests to get back to green. With fakes over mocks, tests change only when the behavior does.',
    },
    {
      icon: 'fact_check',
      title: "Tests Agents Can't Game",
      description:
        'The agent edits the test until it passes. Precise assertions, and contracts that keep the fakes honest, put an end to that.',
    },
    {
      icon: 'visibility',
      title: 'Runtime Truth',
      description:
        'The agent guesses at bugs from the source code, or scatters console.log calls and goes in circles. Teach it to analyze runtime values and the real state of your app instead.',
    },
    {
      icon: 'route',
      title: 'Small Charted Steps',
      description:
        'You review every line, or you merge on faith. Small charted steps, each with a precise intent, let you review what matters.',
    },
    {
      icon: 'rule',
      title: 'Skills You Evaluate',
      description:
        'A prompt tweak works until the next model update. Evaluate your skills so you know the fix holds, and drop a skill once it stops helping.',
    },
    {
      icon: 'groups',
      title: 'A Team That Learns Once',
      description:
        'Every developer on the team types the same correction. Review your agent sessions as a team and fix the pattern once.',
    },
  ],
  agenda: {
    sections: WEEKS.map(({ emoji, title, items, outcome }, index) => ({
      title: `${emoji} Week ${index + 1}: ${title}`,
      items: [...items, outcome],
    })),
  },
  requiredSkills: [
    'Comfortable with Angular and TypeScript',
    'A coding agent you already use at work (Claude Code, Cursor, Copilot or similar)',
    'No testing experience required: the video course starts from zero',
  ],
  faqs: [
    {
      question: 'Who is this cohort for?',
      answer:
        'Angular teams already working with an agent: developers and tech leads using Claude Code, Cursor, Copilot or similar; teams whose review queue grew faster than their trust; and developers who want to run agents without babysitting every step.',
    },
    {
      question: 'When does it start?',
      answer:
        'The first cohort is planned for early 2027. The dates are not confirmed yet. Join the waitlist to be the first to know.',
    },
    {
      question: 'What time are the sessions?',
      answer:
        '3 pm to 6 pm CET, which is usually 9 am to noon ET. In March, the US changes clocks two weeks before Europe, so sessions in between start at 10 am ET.',
    },
    {
      question: 'How much time does it take each week?',
      answer:
        'Three hours live, plus practice between sessions. Plan for the 4.5 hours of video course before week 1.',
    },
    {
      question: 'Can I join with my team?',
      answer:
        'Yes. Weeks 5 and 6 are built around team practices, so they work best with at least one teammate.',
    },
    {
      question: 'Is the waitlist a commitment?',
      answer: 'No. You only receive an email when the dates are confirmed.',
    },
  ],
  callToAction: {
    title: 'Get on the list.',
    description:
      'Join the waitlist to be the first to know when the dates are confirmed. It is not a commitment.',
  },
});
