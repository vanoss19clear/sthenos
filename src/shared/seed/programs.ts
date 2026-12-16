import type { Program } from '../types'

export const programs: Program[] = [
  {
    id: 'pr-first-pull-up',
    slug: 'first-pull-up',
    title: 'First Pull-Up',
    subtitle: 'From zero to one strict rep in eight weeks',
    description:
      'A complete program for the athlete who cannot yet do a pull-up. It builds grip, scapular control and pulling volume in the right order, then converts that strength into one clean rep. Three sessions a week, thirty minutes each, one bar.',
    difficulty: 'Beginner',
    duration: '8 weeks',
    equipment: ['Pull-up bar', 'Resistance band', 'Chair or box'],
    prerequisites: ['A dead hang of 20 seconds', 'Five incline push-ups'],
    category: 'Beginner',
    tags: ['pull-up', 'beginner', 'free'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    pdf_url: '/downloads/first-pull-up.pdf',
    premium: false,
    featured: true,
    price: 0,
    workout_blocks: [
      {
        title: 'Block 1 — Grip and shoulder position',
        weeks: 'Weeks 1–3',
        focus: 'Learn to hang and to move the shoulder blade before the elbow bends.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Hang and row',
            focus: 'Grip endurance and horizontal pulling',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Dead Hang', sets: '3', reps: '20–30 sec', rest: '60 sec' },
              { exercise: 'Scapular Pull-Up', sets: '3', reps: '6', rest: '90 sec', notes: 'One second hold at the top.' },
              { exercise: 'Australian Row', sets: '3', reps: '8–10', rest: '90 sec', notes: 'Chest to the bar.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '20 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Lowering practice',
            focus: 'Eccentric strength',
            items: [
              { exercise: 'Scapular Pull-Up', sets: '2', reps: '8', rest: '60 sec' },
              { exercise: 'Negative Pull-Up', sets: '4', reps: '3', rest: '2 min', notes: 'Five seconds down.' },
              { exercise: 'Australian Row', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Push-Up', sets: '3', reps: '6–10', rest: '90 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Volume day',
            focus: 'Pull volume without failure',
            items: [
              { exercise: 'Dead Hang', sets: '3', reps: '25 sec', rest: '60 sec' },
              { exercise: 'Band-Assisted Pull-Up', sets: '5', reps: '3', rest: '2 min' },
              { exercise: 'Australian Row', sets: '4', reps: '8', rest: '75 sec' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '8', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — The first rep',
        weeks: 'Weeks 4–6',
        focus: 'Convert eccentrics into a full range pull.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Strength',
            focus: 'Heavier negatives, fewer reps',
            items: [
              { exercise: 'Scapular Pull-Up', sets: '3', reps: '8', rest: '60 sec' },
              { exercise: 'Negative Pull-Up', sets: '5', reps: '2', rest: '2 min', notes: 'Seven seconds down.' },
              { exercise: 'Band-Assisted Pull-Up', sets: '3', reps: '4', rest: '2 min' },
              { exercise: 'Australian Row', sets: '3', reps: '10', rest: '90 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Skill',
            focus: 'Short singles with the lightest band',
            items: [
              { exercise: 'Band-Assisted Pull-Up', sets: '6', reps: '1–2', rest: '2 min', notes: 'Stop each set before the pull slows.' },
              { exercise: 'Australian Row', sets: '3', reps: '10', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
              { exercise: 'Push-Up', sets: '3', reps: '10', rest: '90 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Test day',
            focus: 'One attempt. Then stop.',
            items: [
              { exercise: 'Dead Hang', sets: '2', reps: '30 sec', rest: '60 sec' },
              { exercise: 'Pull-Up', sets: '5', reps: '1 attempt', rest: '3 min', notes: 'Fresh, no band. Record the result.' },
              { exercise: 'Australian Row', sets: '3', reps: '10', rest: '90 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Own the rep',
        weeks: 'Weeks 7–8',
        focus: 'Build from one rep to three clean reps.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Reps',
            focus: 'Clusters of singles',
            items: [
              { exercise: 'Pull-Up', sets: '6', reps: '1', rest: '90 sec', notes: 'Full hang each rep.' },
              { exercise: 'Australian Row', sets: '4', reps: '10', rest: '75 sec' },
              { exercise: 'Push-Up', sets: '3', reps: '12', rest: '90 sec' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Doubles',
            focus: 'Two reps while fresh',
            items: [
              { exercise: 'Pull-Up', sets: '4', reps: '2', rest: '2 min' },
              { exercise: 'Negative Pull-Up', sets: '2', reps: '3', rest: '90 sec' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '75 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-handstand-basics',
    slug: 'handstand-basics',
    title: 'Handstand Basics',
    subtitle: 'The line, the wrists and the first ten seconds',
    description:
      'Six weeks of daily short practice. No strength prerequisites beyond a comfortable plank. You will build a straight wall handstand, learn to bail safely and take the first freestanding holds. Twenty minutes per session.',
    difficulty: 'Beginner',
    duration: '6 weeks',
    equipment: ['Wall', 'Floor space'],
    prerequisites: ['30-second plank', 'No wrist pain'],
    category: 'Skills',
    tags: ['handstand', 'beginner', 'free'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=8f1xZ2nF6xQ',
    pdf_url: '/downloads/handstand-basics.pdf',
    premium: false,
    featured: false,
    price: 0,
    workout_blocks: [
      {
        title: 'Block 1 — The line',
        weeks: 'Weeks 1–3',
        focus: 'Straight arms, open shoulders, flat back against the wall.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Wall line',
            focus: 'Find the position',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Wall Walk', sets: '3', reps: '3', rest: '90 sec' },
              { exercise: 'Wall Handstand', sets: '5', reps: '20 sec', rest: '60 sec', notes: 'Chest to wall. Ribs down.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '20 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Shoulder endurance',
            focus: 'Hold longer with a clean line',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Wall Handstand', sets: '6', reps: '30 sec', rest: '60 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '6', rest: '90 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Balance',
        weeks: 'Weeks 4–6',
        focus: 'Finger corrections and short freestanding holds.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Kick-ups',
            focus: 'Find the balance point',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Wall Handstand', sets: '3', reps: '30 sec', rest: '60 sec' },
              { exercise: 'Freestanding Handstand', sets: '12', reps: '3–5 sec', rest: '45 sec', notes: 'Bail out early.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Freestanding practice',
            focus: 'Quality kick-ups, not long holds',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Freestanding Handstand', sets: '15', reps: 'max 10 sec', rest: '60 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-mobility-reset',
    slug: 'mobility-reset',
    title: 'Mobility Reset',
    subtitle: 'Four weeks for shoulders, wrists and hips',
    description:
      'A low-volume mobility program for athletes who train hard and skip preparation. Four sessions a week, fifteen minutes each. It targets the joints calisthenics loads most: wrists, shoulders, thoracic spine and hips.',
    difficulty: 'Beginner',
    duration: '4 weeks',
    equipment: ['Resistance band', 'Floor space'],
    prerequisites: ['None'],
    category: 'Conditioning',
    tags: ['mobility', 'recovery', 'free'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=m4L5f4bJ4pA',
    pdf_url: '/downloads/mobility-reset.pdf',
    premium: false,
    featured: false,
    price: 0,
    workout_blocks: [
      {
        title: 'Block 1 — Shoulders and wrists',
        weeks: 'Weeks 1–2',
        focus: 'Open the overhead range and prepare the wrist for load.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Upper body mobility',
            focus: 'Shoulders and wrists',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Shoulder Dislocates', sets: '3', reps: '10', rest: '45 sec' },
              { exercise: 'German Hang', sets: '3', reps: '20 sec', rest: '60 sec' },
              { exercise: 'Hollow Body Hold', sets: '2', reps: '20 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Lower body mobility',
            focus: 'Hips and ankles',
            items: [
              { exercise: 'Pistol Squat', sets: '3', reps: '4 each side', rest: '90 sec', notes: 'Hold the bottom for two seconds.' },
              { exercise: 'Shrimp Squat', sets: '2', reps: '4 each side', rest: '90 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Load and control',
        weeks: 'Weeks 3–4',
        focus: 'Take the new range into loaded positions.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Loaded range',
            focus: 'Shoulders under tension',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Wall Handstand', sets: '4', reps: '30 sec', rest: '60 sec' },
              { exercise: 'German Hang', sets: '3', reps: '30 sec', rest: '60 sec' },
              { exercise: 'Shoulder Dislocates', sets: '3', reps: '10', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Hips under load',
            focus: 'Single-leg strength at end range',
            items: [
              { exercise: 'Pistol Squat', sets: '3', reps: '5 each side', rest: '90 sec' },
              { exercise: 'Nordic Curl', sets: '3', reps: '4', rest: '2 min', notes: 'Slow descent, hands ready.' },
              { exercise: 'Hollow Body Hold', sets: '2', reps: '30 sec', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-beginner-full-body',
    slug: 'beginner-full-body',
    title: 'Beginner Full Body',
    subtitle: 'Three days a week. Every pattern, properly.',
    description:
      'The program to start with when you are new to training. Three full-body sessions a week with push, pull, legs and core. It builds the base for every skill later. Eight weeks, then repeat at a harder variation.',
    difficulty: 'Beginner',
    duration: '8 weeks',
    equipment: ['Pull-up bar', 'Chair or bench'],
    prerequisites: ['None'],
    category: 'Beginner',
    tags: ['beginner', 'strength', 'full body'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
    pdf_url: '/downloads/beginner-full-body.pdf',
    premium: true,
    featured: false,
    price: 3500,
    workout_blocks: [
      {
        title: 'Block 1 — Learn the patterns',
        weeks: 'Weeks 1–4',
        focus: 'Clean reps, no failure.',
        sessions: [
          {
            day: 'Day A',
            title: 'Push and squat',
            focus: 'Pressing and legs',
            items: [
              { exercise: 'Incline Push-Up', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Australian Row', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Pistol Squat', sets: '3', reps: '5 each side', rest: '90 sec', notes: 'Use a box if needed.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '20 sec', rest: '45 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
          {
            day: 'Day B',
            title: 'Pull and hinge',
            focus: 'Pulling and hamstrings',
            items: [
              { exercise: 'Scapular Pull-Up', sets: '3', reps: '6', rest: '60 sec' },
              { exercise: 'Negative Pull-Up', sets: '3', reps: '3', rest: '2 min' },
              { exercise: 'Nordic Curl', sets: '2', reps: '5', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '8', rest: '60 sec' },
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Add reps',
        weeks: 'Weeks 5–8',
        focus: 'One more rep per set each week, then harder variations.',
        sessions: [
          {
            day: 'Day A',
            title: 'Push and squat',
            focus: 'Progress the push',
            items: [
              { exercise: 'Push-Up', sets: '4', reps: '6–8', rest: '90 sec' },
              { exercise: 'Australian Row', sets: '4', reps: '10', rest: '90 sec' },
              { exercise: 'Pistol Squat', sets: '3', reps: '6 each side', rest: '2 min' },
              { exercise: 'L-Sit', sets: '3', reps: '15 sec', rest: '60 sec' },
            ],
          },
          {
            day: 'Day B',
            title: 'Pull and hinge',
            focus: 'Progress the pull',
            items: [
              { exercise: 'Band-Assisted Pull-Up', sets: '4', reps: '4', rest: '2 min' },
              { exercise: 'Push-Up', sets: '3', reps: '8–10', rest: '90 sec' },
              { exercise: 'Nordic Curl', sets: '3', reps: '4', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-foundation-strength',
    slug: 'foundation-strength',
    title: 'Foundation Strength',
    subtitle: 'Twelve weeks to 15 pull-ups and 30 dips',
    description:
      'A structured strength block for the athlete past the beginner stage. It uses undulating volume across push and pull, adds single-leg and core work, and tracks two test days. Twelve weeks, four sessions a week, forty-five minutes.',
    difficulty: 'Beginner',
    duration: '12 weeks',
    equipment: ['Pull-up bar', 'Parallel bars or two chairs', 'Dip belt'],
    prerequisites: ['3 strict pull-ups', '10 push-ups', '20-second wall handstand'],
    category: 'Strength',
    tags: ['strength', 'pull-up', 'dip', 'foundation'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    pdf_url: '/downloads/foundation-strength.pdf',
    premium: true,
    featured: false,
    price: 4500,
    workout_blocks: [
      {
        title: 'Block 1 — Volume base',
        weeks: 'Weeks 1–4',
        focus: 'Build work capacity with clean reps.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Pull volume',
            focus: 'Strict pull-ups and rows',
            items: [
              { exercise: 'Pull-Up', sets: '5', reps: '3', rest: '2 min' },
              { exercise: 'Australian Row', sets: '4', reps: '10', rest: '90 sec' },
              { exercise: 'Negative Pull-Up', sets: '3', reps: '2', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Push volume',
            focus: 'Dips and push-ups',
            items: [
              { exercise: 'Parallel Bar Dip', sets: '4', reps: '5', rest: '2 min' },
              { exercise: 'Push-Up', sets: '4', reps: '12', rest: '90 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '6', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Legs',
            focus: 'Single-leg strength',
            items: [
              { exercise: 'Pistol Squat', sets: '4', reps: '5 each side', rest: '2 min' },
              { exercise: 'Nordic Curl', sets: '3', reps: '5', rest: '2 min' },
              { exercise: 'Shrimp Squat', sets: '2', reps: '5 each side', rest: '90 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Intensity',
        weeks: 'Weeks 5–8',
        focus: 'Higher pulls per set, added load on dips.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Pull strength',
            focus: 'Reps and weighted negatives',
            items: [
              { exercise: 'Pull-Up', sets: '6', reps: '4', rest: '2 min' },
              { exercise: 'Weighted pull-up negative', sets: '3', reps: '2', rest: '2 min', notes: 'Add 5 to 10 kg.' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '90 sec' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Push strength',
            focus: 'Weighted dips',
            items: [
              { exercise: 'Weighted Dip', sets: '4', reps: '5', rest: '3 min', notes: 'Add 5 kg when all reps are clean.' },
              { exercise: 'Diamond Push-Up', sets: '3', reps: '10', rest: '90 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '8', rest: '90 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Test and consolidate',
        weeks: 'Weeks 9–12',
        focus: 'Peak the reps, then test.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Cluster work',
            focus: 'High quality reps',
            items: [
              { exercise: 'Pull-Up', sets: '8', reps: '2', rest: '75 sec' },
              { exercise: 'Parallel Bar Dip', sets: '5', reps: '5', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '12', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test day',
            focus: 'One maximum set each',
            items: [
              { exercise: 'Pull-Up', sets: '1', reps: 'max', rest: '—', notes: 'Record in the progress tracker.' },
              { exercise: 'Parallel Bar Dip', sets: '1', reps: 'max', rest: '—', notes: 'Record in the progress tracker.' },
              { exercise: 'Hollow Body Hold', sets: '1', reps: 'max hold', rest: '—' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-handstand-mastery',
    slug: 'handstand-mastery',
    title: 'Handstand Mastery',
    subtitle: 'Sixty seconds, controlled, every attempt',
    description:
      'For the athlete with a wall handstand who wants a reliable freestanding hold. Twelve weeks of daily practice blocks with strength support for the shoulders and wrists. Includes bailing drills, line work and handstand walking.',
    difficulty: 'Intermediate',
    duration: '12 weeks',
    equipment: ['Wall', 'Floor space', 'Resistance band'],
    prerequisites: ['60-second wall handstand', '30-second hollow body hold'],
    category: 'Skills',
    tags: ['handstand', 'balance', 'skill'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=8f1xZ2nF6xQ',
    pdf_url: '/downloads/handstand-mastery.pdf',
    premium: true,
    featured: false,
    price: 7500,
    workout_blocks: [
      {
        title: 'Block 1 — Consistency',
        weeks: 'Weeks 1–4',
        focus: 'Daily short practice with a clear bail.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Practice',
            focus: 'Kick-up quality',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Freestanding Handstand', sets: '15', reps: 'max 10 sec', rest: '60 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Line work',
            focus: 'Position under fatigue',
            items: [
              { exercise: 'Wall Handstand', sets: '4', reps: '45 sec', rest: '60 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
              { exercise: 'Freestanding Handstand', sets: '10', reps: 'max 8 sec', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Strength support',
            focus: 'Overhead pressing',
            items: [
              { exercise: 'Pike Push-Up', sets: '4', reps: '8', rest: '2 min' },
              { exercise: 'Parallel Bar Dip', sets: '3', reps: '8', rest: '2 min' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Balance under pressure',
        weeks: 'Weeks 5–8',
        focus: 'Add corrections and longer sets.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Corrections',
            focus: 'Finger pressure drills',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Freestanding Handstand', sets: '12', reps: 'max 20 sec', rest: '75 sec' },
              { exercise: 'Wall Walk', sets: '3', reps: '3', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '40 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Endurance',
            focus: 'Time under tension',
            items: [
              { exercise: 'Wall Handstand', sets: '5', reps: '60 sec', rest: '90 sec' },
              { exercise: 'Freestanding Handstand', sets: '8', reps: 'max 30 sec', rest: '90 sec' },
              { exercise: 'Shoulder Dislocates', sets: '3', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Walk',
        weeks: 'Weeks 9–12',
        focus: 'Turn the hold into movement.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Wall to free',
            focus: 'Exit the wall',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Freestanding Handstand', sets: '12', reps: 'max 30 sec', rest: '90 sec' },
              { exercise: 'Freestanding handstand walk', sets: '6', reps: '3 steps', rest: '60 sec' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '10', rest: '90 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test',
            focus: 'Record the best hold',
            items: [
              { exercise: 'Wall Handstand', sets: '2', reps: '30 sec', rest: '60 sec' },
              { exercise: 'Freestanding Handstand', sets: '5', reps: 'max hold', rest: '2 min', notes: 'Record the best time.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-front-lever-blueprint',
    slug: 'front-lever-blueprint',
    title: 'Front Lever Blueprint',
    subtitle: 'From tuck to straddle in twelve weeks',
    description:
      'A lever program built on holds and dynamic raises. It develops the lats in the straight-arm position, keeps the ribs down and progresses only when a hold is clean for the full time. Three lever sessions a week with pulling support.',
    difficulty: 'Intermediate',
    duration: '12 weeks',
    equipment: ['Pull-up bar', 'Resistance band', 'Rings (optional)'],
    prerequisites: ['8 strict pull-ups', '30-second hollow body hold', '20-second tuck front lever'],
    category: 'Skills',
    tags: ['front lever', 'statics', 'straight-arm'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=J4b3z8lQ7d0',
    pdf_url: '/downloads/front-lever-blueprint.pdf',
    premium: true,
    featured: false,
    price: 8500,
    workout_blocks: [
      {
        title: 'Block 1 — Tuck strength',
        weeks: 'Weeks 1–4',
        focus: 'Own the tuck for fifteen seconds.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Holds',
            focus: 'Tuck quality',
            items: [
              { exercise: 'Scapular Pull-Up', sets: '3', reps: '8', rest: '60 sec' },
              { exercise: 'Tuck Front Lever', sets: '6', reps: '10 sec', rest: '2 min' },
              { exercise: 'Front lever raises', sets: '3', reps: '5', rest: '2 min' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Pull support',
            focus: 'Lat strength',
            items: [
              { exercise: 'Pull-Up', sets: '4', reps: '5', rest: '2 min' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '90 sec' },
              { exercise: 'Tuck Front Lever', sets: '4', reps: '10 sec', rest: '2 min' },
              { exercise: 'Toes-to-Bar', sets: '3', reps: '6', rest: '90 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Open the tuck',
        weeks: 'Weeks 5–8',
        focus: 'Advanced tuck holds and slower lowers.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Advanced tuck',
            focus: 'Longer lever',
            items: [
              { exercise: 'Advanced Tuck Front Lever', sets: '6', reps: '6 sec', rest: '2 min' },
              { exercise: 'Tuck Front Lever', sets: '3', reps: '15 sec', rest: '90 sec' },
              { exercise: 'Weighted Pull-Up', sets: '3', reps: '4', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Raises',
            focus: 'Dynamic control',
            items: [
              { exercise: 'Front lever raises', sets: '5', reps: '3', rest: '2 min', notes: 'Straight arms only.' },
              { exercise: 'Tuck Front Lever', sets: '3', reps: '12 sec', rest: '90 sec' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Straddle',
        weeks: 'Weeks 9–12',
        focus: 'Introduce the straddle and test.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Straddle work',
            focus: 'New leverage',
            items: [
              { exercise: 'Advanced Tuck Front Lever', sets: '4', reps: '10 sec', rest: '2 min' },
              { exercise: 'Straddle front lever', sets: '6', reps: '4 sec', rest: '2 min' },
              { exercise: 'Front lever raises', sets: '3', reps: '4', rest: '2 min' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '40 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test',
            focus: 'Record the best hold',
            items: [
              { exercise: 'Tuck Front Lever', sets: '3', reps: '10 sec', rest: '90 sec' },
              { exercise: 'Straddle front lever', sets: '3', reps: 'max hold', rest: '3 min', notes: 'Record the best time.' },
              { exercise: 'Pull-Up', sets: '3', reps: '6', rest: '2 min' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-weighted-pull-up',
    slug: 'weighted-pull-up-protocol',
    title: 'Weighted Pull-Up Protocol',
    subtitle: 'Add load without losing range',
    description:
      'An eight-week block for athletes who own ten strict pull-ups. It uses heavy triples, back-off volume and a strict standard: chin over the bar, full hang, no kipping. The program ends with a tested three-rep max.',
    difficulty: 'Intermediate',
    duration: '8 weeks',
    equipment: ['Pull-up bar', 'Dip belt or weight vest', 'Plates'],
    prerequisites: ['10 strict pull-ups', 'Healthy elbows and shoulders'],
    category: 'Strength',
    tags: ['weighted', 'streetlifting', 'strength'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    pdf_url: '/downloads/weighted-pull-up.pdf',
    premium: true,
    featured: false,
    price: 6500,
    workout_blocks: [
      {
        title: 'Block 1 — Base load',
        weeks: 'Weeks 1–4',
        focus: 'Find a clean working weight.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Heavy triples',
            focus: 'Low reps, full range',
            items: [
              { exercise: 'Pull-Up', sets: '3', reps: '5', rest: '2 min' },
              { exercise: 'Weighted Pull-Up', sets: '5', reps: '3', rest: '3 min', notes: 'Add 5 kg from last week if all clean.' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '90 sec' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Back-off volume',
            focus: 'Bodyweight quality',
            items: [
              { exercise: 'Pull-Up', sets: '6', reps: '4', rest: '2 min' },
              { exercise: 'Chin-Up', sets: '3', reps: '6', rest: '2 min' },
              { exercise: 'Weighted Dip', sets: '3', reps: '5', rest: '3 min' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Peak',
        weeks: 'Weeks 5–8',
        focus: 'Heavy doubles and a tested three-rep max.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Doubles',
            focus: 'Peak strength',
            items: [
              { exercise: 'Weighted Pull-Up', sets: '6', reps: '2', rest: '3 min' },
              { exercise: 'Pull-Up', sets: '3', reps: '8', rest: '2 min' },
              { exercise: 'Diamond Push-Up', sets: '3', reps: '12', rest: '90 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test',
            focus: 'Three clean reps',
            items: [
              { exercise: 'Weighted Pull-Up', sets: '5', reps: '3', rest: '4 min', notes: 'Ramp up to the heaviest clean triple.' },
              { exercise: 'Pull-Up', sets: '2', reps: 'max', rest: '3 min', notes: 'Record the number.' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-muscle-up-transition',
    slug: 'muscle-up-transition',
    title: 'Muscle-Up Transition',
    subtitle: 'The pull, the turn and the press',
    description:
      'Eight weeks for the athlete who can pull high but cannot turn the wrists over. It trains the transition in parts: explosive pulls, false grip rows, straight-bar dips and low-bar muscle-ups. Two skill days and one strength day per week.',
    difficulty: 'Intermediate',
    duration: '8 weeks',
    equipment: ['Straight pull-up bar', 'Low bar', 'Resistance band'],
    prerequisites: ['8 strict pull-ups', '8 straight-bar dips'],
    category: 'Skills',
    tags: ['muscle-up', 'skill', 'transition'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=GBQhP1hFq7c',
    pdf_url: '/downloads/muscle-up-transition.pdf',
    premium: true,
    featured: false,
    price: 7000,
    workout_blocks: [
      {
        title: 'Block 1 — The parts',
        weeks: 'Weeks 1–4',
        focus: 'Build the pull and the dip separately.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Explosive pull',
            focus: 'Pull height',
            items: [
              { exercise: 'Scapular Pull-Up', sets: '3', reps: '8', rest: '60 sec' },
              { exercise: 'Explosive pull-up', sets: '5', reps: '3', rest: '2 min', notes: 'Chest to bar height.' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Transition drill',
            focus: 'Turn the wrists',
            items: [
              { exercise: 'Muscle-up transition drill', sets: '5', reps: '3', rest: '2 min', notes: 'Feet on the floor, low bar.' },
              { exercise: 'Straight-bar dip', sets: '4', reps: '6', rest: '2 min' },
              { exercise: 'False grip row', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Full skill',
        weeks: 'Weeks 5–8',
        focus: 'Singles with a band, then without.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Band muscle-up',
            focus: 'Full range with help',
            items: [
              { exercise: 'Band-assisted muscle-up', sets: '5', reps: '2', rest: '2 min' },
              { exercise: 'Straight-bar dip', sets: '3', reps: '8', rest: '2 min' },
              { exercise: 'Explosive pull-up', sets: '3', reps: '3', rest: '2 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Attempts',
            focus: 'Fresh singles',
            items: [
              { exercise: 'Muscle-up', sets: '6', reps: '1 attempt', rest: '3 min', notes: 'Stop when the pull slows.' },
              { exercise: 'Pull-Up', sets: '3', reps: '6', rest: '2 min' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-planche-roadmap',
    slug: 'planche-roadmap',
    title: 'Planche Roadmap',
    subtitle: 'Sixteen weeks of honest straight-arm work',
    description:
      'A long, careful plan for the planche. It starts with planche leans and tuck holds, builds to advanced tuck and straddle, and never adds range before the current hold is clean and pain-free. Four sessions a week, wrists prepared every time. This is not a shortcut.',
    difficulty: 'Advanced',
    duration: '16 weeks',
    equipment: ['Parallettes or floor', 'Resistance band', 'Weight vest (optional)'],
    prerequisites: ['20-second tuck planche', '12 dips', '10 pull-ups'],
    category: 'Skills',
    tags: ['planche', 'statics', 'straight-arm', 'advanced'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=4J2y7B7kY2g',
    pdf_url: '/downloads/planche-roadmap.pdf',
    premium: true,
    featured: true,
    price: 12000,
    workout_blocks: [
      {
        title: 'Block 1 — Lean and tuck',
        weeks: 'Weeks 1–4',
        focus: 'Protract, lean and hold the tuck.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Straight-arm strength',
            focus: 'Lean and tuck',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Planche lean hold', sets: '5', reps: '20 sec', rest: '2 min' },
              { exercise: 'Tuck Planche', sets: '5', reps: '10 sec', rest: '2 min' },
              { exercise: 'Pseudo Planche Push-Up', sets: '3', reps: '6', rest: '2 min' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Support',
            focus: 'Elbow and shoulder tissue',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Planche lean hold', sets: '4', reps: '15 sec', rest: '90 sec' },
              { exercise: 'Parallel Bar Dip', sets: '4', reps: '8', rest: '2 min' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' },
              { exercise: 'Shoulder Dislocates', sets: '3', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Advanced tuck',
        weeks: 'Weeks 5–10',
        focus: 'Open the hips without losing the lean.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Longer holds',
            focus: 'Advanced tuck',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Advanced tuck planche', sets: '6', reps: '5 sec', rest: '2 min' },
              { exercise: 'Tuck Planche', sets: '3', reps: '15 sec', rest: '90 sec' },
              { exercise: 'Pseudo Planche Push-Up', sets: '3', reps: '8', rest: '2 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Dynamic',
            focus: 'Lean strength under control',
            items: [
              { exercise: 'Planche lean hold', sets: '4', reps: '20 sec', rest: '90 sec' },
              { exercise: 'Tuck planche push-up', sets: '3', reps: '4', rest: '2 min' },
              { exercise: 'Weighted Dip', sets: '3', reps: '5', rest: '2 min' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '40 sec', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Straddle and test',
        weeks: 'Weeks 11–16',
        focus: 'Open to straddle and test the hold.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Straddle',
            focus: 'New leverage, small holds',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Advanced tuck planche', sets: '4', reps: '8 sec', rest: '2 min' },
              { exercise: 'Straddle planche', sets: '8', reps: '2–3 sec', rest: '2 min' },
              { exercise: 'Pseudo Planche Push-Up', sets: '3', reps: '8', rest: '2 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test',
            focus: 'Record the best hold',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Tuck Planche', sets: '3', reps: '10 sec', rest: '90 sec' },
              { exercise: 'Straddle planche', sets: '5', reps: 'max hold', rest: '3 min', notes: 'Record the best time.' },
              { exercise: 'Parallel Bar Dip', sets: '3', reps: '8', rest: '2 min' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-statics-intensive',
    slug: 'statics-intensive',
    title: 'Statics Intensive',
    subtitle: 'Planche, front lever and back lever in one block',
    description:
      'A demanding sixteen-week block for the advanced athlete with several statics already. Holds are trained fresh, strength work supports them, and every fourth week is a deload. It includes wrist and elbow protocols and a test week.',
    difficulty: 'Advanced',
    duration: '16 weeks',
    equipment: ['Pull-up bar', 'Parallettes', 'Rings (optional)', 'Dip belt'],
    prerequisites: ['10-second straddle planche', '10-second straddle front lever', '15 dips'],
    category: 'Skills',
    tags: ['statics', 'planche', 'front lever', 'advanced'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=4J2y7B7kY2g',
    pdf_url: '/downloads/statics-intensive.pdf',
    premium: true,
    featured: false,
    price: 15000,
    workout_blocks: [
      {
        title: 'Block 1 — Straight-arm base',
        weeks: 'Weeks 1–4',
        focus: 'Holds first, fresh, with full rest.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Planche focus',
            focus: 'Planche holds and pressing',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Straddle planche', sets: '6', reps: '5 sec', rest: '3 min' },
              { exercise: 'Pseudo Planche Push-Up', sets: '4', reps: '6', rest: '2 min' },
              { exercise: 'Weighted Dip', sets: '3', reps: '5', rest: '3 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Lever focus',
            focus: 'Front and back lever',
            items: [
              { exercise: 'Advanced Tuck Front Lever', sets: '5', reps: '8 sec', rest: '2 min' },
              { exercise: 'Back Lever', sets: '4', reps: '10 sec', rest: '2 min' },
              { exercise: 'Weighted Pull-Up', sets: '4', reps: '4', rest: '3 min' },
              { exercise: 'Toes-to-Bar', sets: '3', reps: '8', rest: '90 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Density',
        weeks: 'Weeks 5–10',
        focus: 'More total hold time at the same quality.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Planche density',
            focus: 'Four sets, short rest',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Straddle planche', sets: '8', reps: '4 sec', rest: '90 sec' },
              { exercise: 'Tuck planche push-up', sets: '4', reps: '5', rest: '2 min' },
              { exercise: 'L-Sit', sets: '3', reps: '30 sec', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Lever density',
            focus: 'Front lever volume',
            items: [
              { exercise: 'Straddle front lever', sets: '8', reps: '4 sec', rest: '90 sec' },
              { exercise: 'Back lever', sets: '4', reps: '15 sec', rest: '90 sec' },
              { exercise: 'Pull-Up', sets: '4', reps: '6', rest: '2 min' },
              { exercise: 'German Hang', sets: '3', reps: '30 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Peak and test',
        weeks: 'Weeks 11–16',
        focus: 'Reduce volume, raise intensity, test.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Peak holds',
            focus: 'Maximum quality',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Straddle planche', sets: '5', reps: 'max 8 sec', rest: '3 min' },
              { exercise: 'Straddle front lever', sets: '5', reps: 'max 10 sec', rest: '3 min' },
              { exercise: 'Parallel Bar Dip', sets: '3', reps: '8', rest: '2 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Test week',
            focus: 'Record everything',
            items: [
              { exercise: 'Tuck Planche', sets: '3', reps: 'max hold', rest: '3 min', notes: 'Record the best time.' },
              { exercise: 'Front lever', sets: '3', reps: 'max hold', rest: '3 min', notes: 'Record the best time.' },
              { exercise: 'Weighted Pull-Up', sets: '3', reps: '3', rest: '4 min' },
              { exercise: 'Weighted Dip', sets: '3', reps: '3', rest: '4 min' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-streetlifting-prep',
    slug: 'streetlifting-competition-prep',
    title: 'Streetlifting Competition Prep',
    subtitle: 'Two lifts, twelve weeks, one platform',
    description:
      'A competition block for the weighted pull-up and weighted dip. It peaks both lifts, teaches attempt selection and includes a meet-week taper. Written from streetlifting rules: full range, no kipping, locked-out elbows.',
    difficulty: 'Advanced',
    duration: '12 weeks',
    equipment: ['Pull-up bar', 'Parallel bars', 'Dip belt', 'Plates'],
    prerequisites: ['Weighted pull-up at 25 percent bodyweight', 'Weighted dip at 35 percent bodyweight'],
    category: 'Strength',
    tags: ['streetlifting', 'weighted', 'competition', 'advanced'],
    image_url: '',
    video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    pdf_url: '/downloads/streetlifting-prep.pdf',
    premium: true,
    featured: false,
    price: 10000,
    workout_blocks: [
      {
        title: 'Block 1 — Strength base',
        weeks: 'Weeks 1–4',
        focus: 'Heavy triples and clean technique.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Weighted pull-up',
            focus: 'Heavy triples',
            items: [
              { exercise: 'Pull-Up', sets: '2', reps: '6', rest: '2 min' },
              { exercise: 'Weighted Pull-Up', sets: '5', reps: '3', rest: '4 min' },
              { exercise: 'Australian Row', sets: '3', reps: '12', rest: '90 sec' }
            ],
          },
          {
            day: 'Day 2',
            title: 'Weighted dip',
            focus: 'Heavy triples',
            items: [
              { exercise: 'Parallel Bar Dip', sets: '2', reps: '8', rest: '2 min' },
              { exercise: 'Weighted Dip', sets: '5', reps: '3', rest: '4 min' },
              { exercise: 'Pike Push-Up', sets: '3', reps: '8', rest: '90 sec' }
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Peak',
        weeks: 'Weeks 5–10',
        focus: 'Doubles and singles at competition weight.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Pull singles',
            focus: 'Openers',
            items: [
              { exercise: 'Weighted Pull-Up', sets: '6', reps: '1–2', rest: '4 min' },
              { exercise: 'Chin-Up', sets: '3', reps: '6', rest: '2 min' },
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' }
            ],
          },
          {
            day: 'Day 2',
            title: 'Dip singles',
            focus: 'Openers',
            items: [
              { exercise: 'Weighted Dip', sets: '6', reps: '1–2', rest: '4 min' },
              { exercise: 'Diamond Push-Up', sets: '3', reps: '10', rest: '90 sec' },
              { exercise: 'L-Sit', sets: '3', reps: '20 sec', rest: '60 sec' }
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Taper',
        weeks: 'Weeks 11–12',
        focus: 'Reduce volume, keep speed, arrive fresh.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Openers',
            focus: 'Two singles at 90 percent',
            items: [
              { exercise: 'Weighted Pull-Up', sets: '3', reps: '1', rest: '4 min' },
              { exercise: 'Weighted Dip', sets: '3', reps: '1', rest: '4 min' }
            ],
          },
          {
            day: 'Day 2',
            title: 'Meet day',
            focus: 'Attempts',
            items: [
              { exercise: 'Weighted Pull-Up', sets: '3', reps: '1', rest: '5 min', notes: 'Opener at 90 percent. Third attempt only if the second was clean.' },
              { exercise: 'Weighted Dip', sets: '3', reps: '1', rest: '5 min', notes: 'Same plan.' }
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-ring-strength-foundations',
    slug: 'ring-strength-foundations',
    title: 'Ring Strength Foundations',
    subtitle: 'Twelve weeks from ring rows to ring dips',
    description:
      'A structured ring program for athletes who can do a few pull-ups and push-ups but have never trained on rings. It builds ring rows, ring push-ups and ring dips in order, then introduces the false grip and the muscle-up transition. Three sessions a week, forty minutes each. The rings make every movement harder; the program adds load only when the position is clean.',
    difficulty: 'Intermediate',
    duration: '12 weeks',
    equipment: ['Rings', 'Pull-up bar'],
    prerequisites: ['5 strict pull-ups', '10 push-ups', '20-second dead hang'],
    category: 'Strength',
    tags: ['rings', 'strength', 'pull', 'push'],
    image_url: '',
    video_url: '',
    pdf_url: '/downloads/ring-strength-foundations.pdf',
    premium: true,
    featured: false,
    price: 6000,
    workout_blocks: [
      {
        title: 'Block 1 — Ring basics',
        weeks: 'Weeks 1–4',
        focus: 'Learn to stabilise the rings on rows and push-ups.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Ring pull',
            focus: 'Rows and grip',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Ring Row', sets: '4', reps: '8', rest: '90 sec', notes: 'Feet on the floor, body straight.' },
              { exercise: 'Active Hang', sets: '3', reps: '20 sec', rest: '60 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '20 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Ring push',
            focus: 'Push-ups and shoulder control',
            items: [
              { exercise: 'Ring Push-Up', sets: '4', reps: '6', rest: '90 sec' },
              { exercise: 'Parallel Bar Dip', sets: '3', reps: '6', rest: '2 min' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Volume',
            focus: 'Clean reps across both patterns',
            items: [
              { exercise: 'Ring Row', sets: '3', reps: '10', rest: '90 sec' },
              { exercise: 'Ring Push-Up', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'L-Sit', sets: '3', reps: '15 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Dips and false grip',
        weeks: 'Weeks 5–8',
        focus: 'Build the ring dip and the false grip position.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Ring dip strength',
            focus: 'Pressing on unstable rings',
            items: [
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Ring Dip', sets: '5', reps: '3', rest: '3 min' },
              { exercise: 'Ring Push-Up', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'False grip rows',
            focus: 'Grip for the muscle-up',
            items: [
              { exercise: 'False Grip Row', sets: '4', reps: '6', rest: '2 min' },
              { exercise: 'Ring Row', sets: '3', reps: '8', rest: '90 sec' },
              { exercise: 'Active Hang', sets: '3', reps: '25 sec', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 3 — Transition and test',
        weeks: 'Weeks 9–12',
        focus: 'Turn the pull into a muscle-up.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Transition drill',
            focus: 'Low-bar muscle-up parts',
            items: [
              { exercise: 'Muscle-Up Transition Drill', sets: '5', reps: '3', rest: '2 min' },
              { exercise: 'Ring Dip', sets: '4', reps: '5', rest: '2 min' },
              { exercise: 'Explosive Pull-Up', sets: '3', reps: '3', rest: '2 min' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Attempts',
            focus: 'Full skill with help',
            items: [
              { exercise: 'Band-Assisted Muscle-Up', sets: '5', reps: '2', rest: '2 min' },
              { exercise: 'Ring Muscle-Up', sets: '6', reps: '1 attempt', rest: '3 min', notes: 'Stop when the pull slows.' },
              { exercise: 'Ring Row', sets: '3', reps: '10', rest: '90 sec' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-core-compression-builder',
    slug: 'core-compression-builder',
    title: 'Core & Compression Builder',
    subtitle: 'Eight weeks to a stronger hollow and L-sit',
    description:
      'A core-focused program for athletes who can hold a plank but lack compression. It trains the hollow body, hanging raises and seated compression in a clear order, and ends with a tested L-sit and toes-to-bar. Three sessions a week, twenty-five minutes each. No equipment beyond a bar.',
    difficulty: 'Beginner',
    duration: '8 weeks',
    equipment: ['Pull-up bar', 'Floor space'],
    prerequisites: ['30-second plank', '10 hollow body rocks'],
    category: 'Conditioning',
    tags: ['core', 'compression', 'l-sit'],
    image_url: '',
    video_url: '',
    pdf_url: '/downloads/core-compression-builder.pdf',
    premium: true,
    featured: false,
    price: 4000,
    workout_blocks: [
      {
        title: 'Block 1 — Hollow and hang',
        weeks: 'Weeks 1–4',
        focus: 'Build the hollow shape and hanging control.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Hollow work',
            focus: 'Anti-extension strength',
            items: [
              { exercise: 'Hollow Body Rock', sets: '3', reps: '20 sec', rest: '45 sec' },
              { exercise: 'Hollow Body Hold', sets: '4', reps: '20 sec', rest: '45 sec' },
              { exercise: 'Side Plank', sets: '3', reps: '20 sec each side', rest: '45 sec' },
              { exercise: 'V-Up', sets: '3', reps: '8', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Hanging raises',
            focus: 'Compression on the bar',
            items: [
              { exercise: 'Dead Hang', sets: '2', reps: '20 sec', rest: '60 sec' },
              { exercise: 'Hanging Knee Raise', sets: '4', reps: '8', rest: '60 sec' },
              { exercise: 'Compression Drill', sets: '3', reps: '8', rest: '60 sec' },
              { exercise: 'Hollow Body Hold', sets: '2', reps: '20 sec', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Compression and test',
        weeks: 'Weeks 5–8',
        focus: 'L-sit, toes-to-bar and rotation.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Compression',
            focus: 'Seated and hanging',
            items: [
              { exercise: 'Compression Drill', sets: '4', reps: '10', rest: '60 sec' },
              { exercise: 'L-Sit', sets: '5', reps: '10 sec', rest: '90 sec' },
              { exercise: 'V-Up', sets: '3', reps: '10', rest: '60 sec' },
              { exercise: 'Side Plank', sets: '3', reps: '30 sec each side', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Hanging test',
            focus: 'Toes-to-bar and wipers',
            items: [
              { exercise: 'Hanging Knee Raise', sets: '3', reps: '10', rest: '60 sec' },
              { exercise: 'Toes-to-Bar', sets: '4', reps: '5', rest: '90 sec' },
              { exercise: 'Windshield Wipers', sets: '3', reps: '6', rest: '90 sec' },
              { exercise: 'Hollow Body Hold', sets: '3', reps: '30 sec', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Test day',
            focus: 'Record the best holds',
            items: [
              { exercise: 'L-Sit', sets: '3', reps: 'max hold', rest: '2 min', notes: 'Record the best time.' },
              { exercise: 'Toes-to-Bar', sets: '2', reps: 'max reps', rest: '2 min', notes: 'Record the number.' },
              { exercise: 'Hollow Body Hold', sets: '2', reps: 'max hold', rest: '2 min' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-lower-body-calisthenics',
    slug: 'lower-body-calisthenics',
    title: 'Lower Body Calisthenics',
    subtitle: 'Eight weeks of single-leg strength without weights',
    description:
      'A leg program for upper-body athletes who skip legs. It builds squats, split squats and single-leg control in a clear progression, and adds hamstring and glute work. Three sessions a week, thirty-five minutes each. The goal is strong, mobile legs that support every skill.',
    difficulty: 'Beginner',
    duration: '8 weeks',
    equipment: ['Chair or bench', 'Floor space'],
    prerequisites: ['None'],
    category: 'Beginner',
    tags: ['legs', 'strength', 'single-leg'],
    image_url: '',
    video_url: '',
    pdf_url: '/downloads/lower-body-calisthenics.pdf',
    premium: true,
    featured: false,
    price: 3500,
    workout_blocks: [
      {
        title: 'Block 1 — Squat base',
        weeks: 'Weeks 1–4',
        focus: 'Squat pattern and hip mobility.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Squat and lunge',
            focus: 'Basic patterns',
            items: [
              { exercise: 'Bodyweight Squat', sets: '4', reps: '12', rest: '60 sec' },
              { exercise: 'Split Squat', sets: '3', reps: '8 each side', rest: '90 sec' },
              { exercise: 'Glute Bridge', sets: '3', reps: '12', rest: '60 sec' },
              { exercise: 'Back Extension', sets: '2', reps: '10', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Single-leg strength',
            focus: 'One leg at a time',
            items: [
              { exercise: 'Bodyweight Squat', sets: '3', reps: '15', rest: '60 sec' },
              { exercise: 'Bulgarian Split Squat', sets: '3', reps: '8 each side', rest: '90 sec' },
              { exercise: 'Glute Bridge', sets: '3', reps: '12', rest: '60 sec' },
              { exercise: 'Side Plank', sets: '2', reps: '20 sec each side', rest: '45 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Mobility',
            focus: 'Hips and ankles',
            items: [
              { exercise: 'Cossack Squat', sets: '3', reps: '6 each side', rest: '90 sec' },
              { exercise: 'Pistol Squat', sets: '3', reps: '4 each side', rest: '2 min', notes: 'Use a box if needed.' },
              { exercise: 'Back Extension', sets: '3', reps: '10', rest: '60 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Single-leg power',
        weeks: 'Weeks 5–8',
        focus: 'Pistols, cossacks and hamstring control.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Pistol focus',
            focus: 'Single-leg squat',
            items: [
              { exercise: 'Pistol Squat', sets: '4', reps: '5 each side', rest: '2 min' },
              { exercise: 'Bulgarian Split Squat', sets: '3', reps: '10 each side', rest: '90 sec' },
              { exercise: 'Glute Bridge', sets: '3', reps: '15', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Hamstrings',
            focus: 'Posterior chain',
            items: [
              { exercise: 'Nordic Curl', sets: '4', reps: '4', rest: '2 min', notes: 'Slow descent, hands ready.' },
              { exercise: 'Reverse Hyper', sets: '3', reps: '10', rest: '60 sec' },
              { exercise: 'Bodyweight Squat', sets: '3', reps: '20', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 3',
            title: 'Test day',
            focus: 'Record the best reps',
            items: [
              { exercise: 'Pistol Squat', sets: '3', reps: 'max each side', rest: '2 min', notes: 'Record the number.' },
              { exercise: 'Cossack Squat', sets: '2', reps: '8 each side', rest: '90 sec' },
              { exercise: 'Nordic Curl', sets: '2', reps: 'max reps', rest: '2 min' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'pr-mobility-recovery-reset',
    slug: 'mobility-recovery-reset',
    title: 'Mobility & Recovery Reset',
    subtitle: 'Four weeks for wrists, shoulders, hips and spine',
    description:
      'A low-volume mobility and recovery program for athletes who train hard and skip preparation. Four sessions a week, fifteen minutes each. It targets the joints calisthenics loads most: wrists, shoulders, thoracic spine, hips and hamstrings. Free to use between blocks or during a deload.',
    difficulty: 'Beginner',
    duration: '4 weeks',
    equipment: ['Resistance band', 'Floor space'],
    prerequisites: ['None'],
    category: 'Conditioning',
    tags: ['mobility', 'recovery', 'deload'],
    image_url: '',
    video_url: '',
    pdf_url: '/downloads/mobility-recovery-reset.pdf',
    premium: false,
    featured: false,
    price: 0,
    workout_blocks: [
      {
        title: 'Block 1 — Upper body',
        weeks: 'Weeks 1–2',
        focus: 'Wrists, shoulders and thoracic spine.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Wrists and shoulders',
            focus: 'Upper body mobility',
            items: [
              { exercise: 'Wrist Rocks', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Wrist Preparation', sets: '1', reps: '5 min', rest: '—' },
              { exercise: 'Shoulder Dislocates', sets: '3', reps: '10', rest: '45 sec' },
              { exercise: 'German Hang', sets: '3', reps: '20 sec', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Thoracic spine',
            focus: 'Rotation and extension',
            items: [
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
              { exercise: 'Wall Handstand', sets: '3', reps: '20 sec', rest: '60 sec' },
              { exercise: 'Hollow Body Hold', sets: '2', reps: '20 sec', rest: '45 sec' },
            ],
          },
        ],
      },
      {
        title: 'Block 2 — Lower body',
        weeks: 'Weeks 3–4',
        focus: 'Hips, hamstrings and ankles.',
        sessions: [
          {
            day: 'Day 1',
            title: 'Hips',
            focus: 'Hip mobility and compression',
            items: [
              { exercise: 'Pancake Stretch', sets: '3', reps: '45 sec', rest: '30 sec' },
              { exercise: 'Pike Compression', sets: '3', reps: '45 sec', rest: '30 sec' },
              { exercise: 'Cossack Squat', sets: '3', reps: '6 each side', rest: '60 sec' },
            ],
          },
          {
            day: 'Day 2',
            title: 'Legs and spine',
            focus: 'Posterior chain and decompression',
            items: [
              { exercise: 'Bodyweight Squat', sets: '2', reps: '15', rest: '60 sec', notes: 'Hold the bottom for two seconds.' },
              { exercise: 'Back Extension', sets: '2', reps: '12', rest: '60 sec' },
              { exercise: 'Reverse Hyper', sets: '2', reps: '10', rest: '60 sec' },
              { exercise: 'Shoulder Dislocates', sets: '2', reps: '10', rest: '45 sec' },
            ],
          },
        ],
      },
    ],
  },
]
