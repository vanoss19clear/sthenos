import type { Article, CoachEnquiry, CoachPlan, CoachProfile, CoachReview, CommunityPost, EventItem, PaymentOrder, PaymentSettings } from '../types'

export const articles: Article[] = [
  {
    id: 'ar-first-pull-up',
    slug: 'complete-guide-first-pull-up',
    title: 'The Complete Guide to Your First Pull-Up',
    excerpt:
      'Most people fail their first pull-up because they train the wrong part of it. This guide breaks the movement into three jobs and gives you eight weeks to do each one well.',
    category: 'Beginner',
    author: 'Moussaab Mehri',
    image_url: '',
    read_time: 9,
    featured: true,
    premium: false,
    published_at: '2026-11-04',
    content: `A pull-up is not one movement. It is three jobs stacked on top of each other: holding the bar, setting the shoulder, and pulling the elbow down. If you cannot do one yet, one of those jobs is missing. Find it, train it, and the rep arrives.

## Job one: hold the bar

Grip fails before the back does for most beginners. A bar that is too thick, hands that are too dry, or a nervous grip that spends all its energy in the first five seconds. Start with a dead hang. Two sets of 20 seconds, three times a week. Add five seconds each week until you reach 40. Use chalk if you have it. Do not use straps; the point is to build the hand.

## Job two: set the shoulder

The shoulder blade has to move before the elbow bends. This is the difference between a pull-up and a hanging shrug. Stand under the bar, hang with straight arms, then pull the shoulder blades down and back without bending the elbows. Your chest rises two or three centimeters. Hold for a second. Do three sets of six. This small movement protects the shoulder and gives the lat a base to pull from.

Most beginners skip it. Then they try to pull with the biceps from a passive hang, the shoulder rolls forward, and the rep never comes.

## Job three: pull the elbow down

The cue that works is not "pull your chin over the bar". It is "pull your elbows to your ribs". The chin arrives because the elbows move. Try it on a low bar first: an Australian row, body straight, chest to the bar, elbows close. Three sets of eight. When that is easy, put your feet on a box and row at a steeper angle.

For the top half of the rep, use negatives. Jump or step up so your chin is over the bar, then lower yourself for five seconds. Three to five reps, twice a week. Negatives build strength quickly, but they also irritate elbows if you do too many. Keep the volume low and the descent slow.

## The eight-week order

Weeks one to three: hangs, scapular pulls, rows, negatives. Weeks four to six: fewer negatives, short band-assisted singles, one test attempt each week. Weeks seven and eight: clusters of singles, then doubles. Do not test every session. Do not add a new exercise every week. The plan is boring on purpose.

## What to stop doing

Stop kipping to get your chin over the bar. You are training a different movement and measuring nothing. Stop adding bands you do not need. Stop doing 50 reps with a heavy band; it builds fatigue, not strength. And stop training pull-ups after a full push session, when your grip and shoulders are already tired.

## When it feels wrong

Sharp elbow pain on the inside of the joint is a warning, not a challenge. Reduce negatives, add wrist and forearm prep, and give it a week. Shoulder pinching at the top usually means the shoulder blade is not set. Go back to scapular pulls for two weeks.

The first rep is a skill you build, not a test you pass. Follow the order, log the numbers, and give it eight honest weeks.`,
  },
  {
    id: 'ar-planche',
    slug: 'how-to-build-a-planche',
    title: 'How to Build a Planche: A Step-by-Step Roadmap',
    excerpt:
      'The planche is a straight-arm skill built on leans, protraction and patience. Here is the order of progressions, the weekly structure and the signs that tell you to stop.',
    category: 'Statics',
    author: 'Moussaab Mehri',
    image_url: '',
    read_time: 11,
    featured: false,
    premium: true,
    published_at: '2026-10-21',
    content: `The planche looks like a strength feat. It is mostly a straight-arm skill with a long adaptation period for the elbows, wrists and biceps tendon. Athletes who rush it get pain, not progress. Athletes who respect the order get the hold.

## What the position asks for

Three things happen at once. The shoulder blades protract, so the chest pushes away from the floor. The shoulder joint extends, so the arms travel behind the body. The hips extend, so the legs lift behind the torso. When any one of those is missing, the hold collapses.

## Step one: the lean

Start in a push-up position with the arms locked. Shift the shoulders forward past the wrists, keeping the hips level and the ribs down. This is a planche lean. Hold 15 to 20 seconds for five sets, three times a week. It is the least exciting drill and the most important one.

The wrists will complain. Prepare them every session: palm rocking, rotations, and a slow build in lean angle. A wrist that hurts is not a wrist that is getting stronger.

## Step two: the tuck

Pull the knees to the chest and lift the hips above the shoulders. The elbows stay locked. The shoulders stay ahead of the hands. Five sets of 10 seconds with two minutes of rest. If the elbows bend, the hips drop, or the wrists collapse inward, the hold is not ready.

The tuck is not a checkpoint. It is home for a while. Some athletes stay there for months.

## Step three: advanced tuck

Open the knees back until the thighs are close to vertical. Leverage changes sharply here. Expect your hold time to fall by half. That is normal. Hold for five seconds, six sets, and only add time when every rep is clean. Do not open the hips further just because the calendar says so.

## Step four: straddle

Open the legs wide before you extend them back. The straddle shortens the lever and makes the full planche reachable. Two to three second holds are enough at first. Add a second every two weeks, not every session.

## The weekly structure

Two planche days are enough. Start each with wrist preparation and a planche lean. Then the main hold, fresh. Then one pressing movement, such as a pseudo planche push-up. Finish with straight-arm support work: dips or L-sits. Keep the total planche time under ten minutes per session. Quality drops fast, and bad reps teach bad positions.

Do not train planche after a heavy push session. Do not train it when the wrists are sore from yesterday.

## What progress actually looks like

Month one: a 20-second lean and a shaky tuck. Month three: a 15-second tuck and a five-second advanced tuck. Month six: a straddle measured in seconds. Some athletes move faster. Most do not. Neither fact changes your next session.

## When to stop

Stop the set when the elbows bend, the hips drop, or the wrists roll inward. Stop the week if you feel sharp pain at the front of the shoulder or the inner elbow. Take three easy days, keep the wrist and shoulder mobility, and return at the previous level. A planche built on an injured elbow is not a planche. It is a long recovery.`,
  },
  {
    id: 'ar-handstand',
    slug: 'handstand-balance-five-drills',
    title: 'Handstand Balance: 5 Drills That Actually Work',
    excerpt:
      'Balance is a set of small corrections, not a long hold. These five drills train the wrist, the line and the bail so the handstand stops being a lottery.',
    category: 'Handstand',
    author: 'Lina Haddad',
    image_url: '',
    read_time: 7,
    featured: false,
    premium: false,
    published_at: '2026-10-09',
    content: `Most handstand advice is about holding longer. That is the result, not the method. Balance improves when you train the corrections that keep the body over the hands. These five drills do that, and they fit into fifteen minutes.

## 1. Wrist shifts

Stand facing a wall, hands on the floor at shoulder width, body in a plank. Shift the shoulders forward until the fingers press hard, then back until the heel of the hand presses. Move slowly, 20 shifts. This teaches the exact pressure change you use to stop a fall forward. Do it before every handstand session.

## 2. Chest-to-wall holds

Face the wall, walk the feet up, and bring the chest close to the wall. This is the opposite of the usual back-to-wall position. It forces a straighter line and stops the arch that most beginners live in. Start with 20 seconds, three sets. Keep the ribs down and push the floor away.

## 3. Kick-up calibration

Put a line on the floor. Kick up with the same force ten times and note where the feet land. Balance starts with a predictable kick-up. If you always kick too hard, you will always meet the wall. If you always kick too soft, you never reach vertical. Aim for a kick that arrives just short of vertical and let the fingers finish the job.

## 4. Finger tap holds

Kick up near a wall and hold a handstand for as long as you can, but tap one finger at a time on the floor while you hold. It sounds small. It teaches the hand to make continuous corrections instead of one big save. Ten seconds is enough.

## 5. The bail

Practice coming down. A handstand you cannot exit is a handstand you will not attempt. Learn to turn the hips and step down to one side, or to pirouette out. Ten repetitions per session, from a wall handstand at first. Once bailing is boring, balance gets braver.

## How to put it together

Five minutes of wrist prep and shifts. Ten kick-ups. Three chest-to-wall holds. Five attempts at a freestanding hold, each stopped before failure. Two bails. That is the session.

Do it five days a week for six weeks. Short and frequent beats long and rare. Record your best hold, but do not chase it daily. The number moves in steps, not in a straight line.`,
  },
  {
    id: 'ar-nutrition',
    slug: 'nutrition-for-calisthenics',
    title: 'Nutrition for Calisthenics: Fuel Without the Bulk',
    excerpt:
      'Relative strength rewards a light, strong body. That does not mean eating less. It means eating enough protein, enough carbohydrate and enough food to recover.',
    category: 'Nutrition',
    author: 'Sara M.',
    image_url: '',
    read_time: 8,
    featured: false,
    premium: false,
    published_at: '2026-09-18',
    content: `Calisthenics rewards strength per kilogram. Every extra kilo has to be pulled over the bar. That fact pushes some athletes into undereating, which is a mistake: low energy, poor recovery and stalled skills follow. The goal is not the lightest body. It is the strongest body at a weight you can maintain.

## Protein first

Aim for 1.6 to 2.0 grams of protein per kilogram of body weight per day. For a 70 kg athlete that is 112 to 140 grams. Spread it across three or four meals. Eggs, chicken, fish, lentils, chickpeas, yoghurt and cheese all count. You do not need powder, but it is a convenient way to reach the number on a busy day.

## Carbohydrate is training fuel

Skills sessions and strength sessions both run on glycogen. Rice, bread, potatoes, couscous, fruit and dates are your friends. Put carbohydrate around training: a meal two to three hours before, and a meal or snack within a couple of hours after. Athletes who cut carbohydrate usually report heavy legs and worse holds before they lose any weight.

## Fat for hormones and satiety

Keep fat at roughly 0.8 to 1 gram per kilogram. Olive oil, nuts, eggs, fish and dairy. It makes food satisfying and supports normal hormone function. Very low fat diets are a bad idea for a hard-training athlete.

## The bulk question

If you want to add muscle, add 200 to 300 calories per day above maintenance and watch the scale. A gain of 0.25 to 0.5 kg per week is enough. Faster than that and most of the extra weight is fat you will have to lose before your pull-ups feel right again.

If you want to lose fat, cut 300 to 500 calories per day and keep protein high. Do not cut both calories and training volume at the same time. Keep strength work heavy, reduce conditioning, and accept that some skill progress will slow.

## Around a session

Two to three hours before: a normal meal with protein and carbohydrate. Thirty to sixty minutes before: fruit or a small snack if you are hungry. During: water. After: a meal with 30 to 40 grams of protein and carbohydrate. There is no magic window. There is a habit of eating consistently.

## What to ignore

Do not buy a fat burner. Do not fast before skill work and expect a good handstand. Do not copy a bodybuilder's diet if you train statics, and do not copy an endurance athlete's diet if you train strength. Your sport is specific. Your food should support it.

## The simple plate

Half the plate vegetables and fruit. A quarter protein. A quarter carbohydrate. A thumb of fat. Three meals a day, one snack if training is long. Water through the day. That is most of it. The rest is consistency, and consistency beats optimisation every time.`,
  },
  {
    id: 'ar-recovery',
    slug: 'recovery-and-mobility',
    title: 'Recovery and Mobility: The Missing Piece',
    excerpt:
      'You do not get stronger in the session. You get stronger in the hours after it. Sleep, load management and five minutes of joint work are the real program.',
    category: 'Recovery',
    author: 'Moussaab Mehri',
    image_url: '',
    read_time: 6,
    featured: false,
    premium: false,
    published_at: '2026-08-27',
    content: `Most athletes at STHENOS do not fail because their program is wrong. They fail because they add volume every week and never subtract it. Recovery is not a supplement. It is the other half of the training.

## Sleep is the first tool

Seven to nine hours. A dark, cool room. A consistent bedtime, including weekends. If you sleep five hours, your strength, coordination and mood all drop, and no mobility routine fixes it. Treat sleep as a training session you cannot skip.

## Load management

Track your weekly pulling and pressing volume. When it goes up by more than about ten percent, expect a bad week. Deload every fourth or fifth week: keep the movements, cut the sets by forty percent. You will not lose strength in a deload. You will probably test better after it.

## The five-minute joint routine

Wrists: palm rocking and rotations. Shoulders: band dislocates and a German hang if you have one. Thoracic spine: slow rotations on the floor. Hips: a deep squat hold and a half-kneeling stretch. Ankles: knee-to-wall rocks.

Do this before training, not only on rest days. It is preparation, not a punishment for sitting at a desk.

## Mobility is strength in range

A stretch you cannot control is not useful. If you want a deeper handstand line, build shoulder strength at the end of the range: wall slides, dislocates, slow overhead presses. If you want a deeper squat, spend time in the bottom position with load. Range that is loaded becomes range you keep.

## Active recovery

Walk. Twenty to forty minutes, most days. It costs nothing, it helps blood flow, and it clears the head. Swim if you have access. Ride a bike slowly. Do not turn recovery into another hard session.

## Signs you need a lighter week

Morning resting heart rate up by more than five beats for three days. Grip weaker than usual. Sleep worse. Skills that were easy last week feel uncertain. Sore elbows or wrists that do not settle in two days. Any two of these and you take a deload. That is not weakness. That is coaching.

## What to keep

Keep one hard session per week during a deload. Keep the mobility routine. Keep walking. Cut the rest. Then return to the plan with the same numbers and better quality.

The athletes who reach straddle planche and full front lever are rarely the ones who trained the hardest in any single week. They are the ones who trained for three years without breaking.`,
  },
  {
    id: 'ar-front-lever',
    slug: 'front-lever-progression',
    title: 'Front Lever Progression: From Tuck to Full',
    excerpt:
      'The front lever is a lat exercise disguised as a core exercise. Here is the progression order, the hold standards and the mistakes that keep athletes stuck in the tuck.',
    category: 'Statics',
    author: 'Karim Belkacem',
    image_url: '',
    read_time: 9,
    featured: false,
    premium: true,
    published_at: '2026-08-12',
    content: `The front lever looks like a core hold. Pull an athlete out of a tuck and the first thing that fails is not the abs; it is the straight-arm pull. The lats have to hold the shoulders down while the body hangs horizontal. Train that, and the lever follows.

## The standards that matter

Straight arms at all times. Shoulders pulled down and back, not shrugged. Body horizontal, hips level with the shoulders. Back flat, ribs down. Toes pointed. If any of those breaks, the hold is over, even if the clock says five more seconds.

## The order

Tuck lever: knees to chest, 15 seconds clean. Advanced tuck: thighs vertical, 8 to 10 seconds. Straddle: legs wide, 5 seconds. Full lever: 3 to 5 seconds. Do not skip a step. Each step roughly doubles the leverage at the shoulder.

## How to get out of the tuck

Most athletes add time instead of opening the tuck. That builds endurance for the tuck, not strength for the lever. Once you can hold a tuck for 15 seconds, stop adding time and start opening the knees. Five seconds of an open position is worth more than thirty seconds of a closed one.

Use two tools. First, advanced tuck holds: six sets of five seconds, three minutes of rest. Second, dynamic raises: from a hang to a horizontal tuck, slow on the way down. Straight arms on both. If the elbows bend, reduce the difficulty.

## Pulling support

Add heavy pulling once a week. Weighted pull-ups, four sets of four, or archer pull-ups. The lever is a pulling strength skill, and the lats respond to load. Do not replace lever practice with pull-ups; add them.

## The mistakes I see most

Bending the elbows. It makes the hold possible and teaches you nothing. Arching the back to lift the legs. It shifts the work to the spine. Shrugging the shoulders. It takes the lats out of the equation. Training the lever after a long pulling session, when the shoulders are already tired. And testing every session: the lever is a skill, and a fresh attempt once a week tells you more than five tired ones.

## The weekly plan

Two lever days. Day one: skill holds, fresh, six sets of the hardest clean variation. Day two: dynamic raises and pulling strength. Keep the total lever time under ten minutes per session. Finish with hanging knee raises or hollow body work for the front of the body.

## The timeline

A tuck lever in one to three months for a decent athlete. A straddle in six to twelve. A full lever in a year or two of consistent work. The numbers vary with body proportions and pulling strength. Your job is not the timeline. Your job is the next clean set.`,
  },
]

export const events: EventItem[] = [
  {
    id: 'ev-pullup-meetup',
    slug: 'community-meetup-pull-up-edition',
    title: 'Community Meetup: Pull-Up Edition',
    description:
      'Our first open meetup at our home bars in Sétif. A short technique session, a friendly max pull-up test and enough time to meet the people you train with online. All levels, no entry fee.',
    event_date: '2026-10-03T09:00:00',
    end_date: '2026-10-03T12:00:00',
    location: 'Pull-Up Park, Sétif',
    category: 'meetup',
    image_url: '',
    capacity: 60,
    price: 0,
    registration_link: '/events/community-meetup-pull-up-edition',
    status: 'completed',
    organizer: 'STHENOS',
  },
  {
    id: 'ev-beginner-bootcamp',
    slug: 'beginner-bootcamp',
    title: 'Beginner Bootcamp',
    description:
      'Two days for people who have never trained on bars. We cover the first pull-up, the push-up, safe hangs and a simple three-day plan to take home. Bands and chalk provided.',
    event_date: '2026-09-19T08:00:00',
    end_date: '2026-09-20T12:00:00',
    location: 'Sétif Sports Complex, Sétif',
    category: 'workshop',
    image_url: '',
    capacity: 24,
    price: 2000,
    registration_link: '/events/beginner-bootcamp',
    status: 'completed',
    organizer: 'STHENOS',
  },
  {
    id: 'ev-planche-online',
    slug: 'online-planche-masterclass',
    title: 'Online Planche Masterclass',
    description:
      'A three-hour online session on planche progressions, wrist preparation and programming. Includes the recorded session, a written roadmap and a follow-up Q&A two weeks later.',
    event_date: '2026-07-11T18:00:00',
    end_date: '2026-07-11T21:00:00',
    location: 'Online',
    category: 'online',
    image_url: '',
    capacity: 100,
    price: 1500,
    registration_link: '/events/online-planche-masterclass',
    status: 'completed',
    organizer: 'STHENOS',
  },
  {
    id: 'ev-street-workout',
    slug: 'sthenos-street-workout-competition',
    title: 'STHENOS Street Workout Competition',
    description:
      'The first STHENOS street workout competition. Weighted pull-up and weighted dip, judged to streetlifting rules, with a freestyle category between rounds. Spectators free.',
    event_date: '2027-02-20T09:00:00',
    end_date: '2027-02-20T18:00:00',
    location: 'Central Sports Hall, Sétif',
    category: 'competition',
    image_url: '',
    capacity: 80,
    price: 0,
    registration_link: '/events/sthenos-street-workout-competition',
    status: 'upcoming',
    organizer: 'STHENOS',
  },
  {
    id: 'ev-winter-workshop',
    slug: 'winter-calisthenics-workshop',
    title: 'Winter Calisthenics Workshop',
    description:
      'A full day indoors: handstand line work, front lever progressions and a mobility screen. Small group, individual corrections, lunch included. Sétif.',
    event_date: '2027-01-16T09:00:00',
    end_date: '2027-01-16T16:00:00',
    location: 'Training Studio, Sétif',
    category: 'workshop',
    image_url: '',
    capacity: 30,
    price: 2500,
    registration_link: '/events/winter-calisthenics-workshop',
    status: 'upcoming',
    organizer: 'STHENOS',
  },
  {
    id: 'ev-statics-camp',
    slug: 'skills-camp-statics-intensive',
    title: 'Skills Camp: Statics Intensive',
    description:
      'Three days in Oran for athletes chasing planche, front lever and handstand. Two sessions per day, video review and individual programming notes to take home.',
    event_date: '2027-03-12T09:00:00',
    end_date: '2027-03-14T16:00:00',
    location: 'Oran Sports Centre, Oran',
    category: 'camp',
    image_url: '',
    capacity: 20,
    price: 6000,
    registration_link: '/events/skills-camp-statics-intensive',
    status: 'upcoming',
    organizer: 'STHENOS',
  },
]

export const coaches: CoachProfile[] = [
  {
    id: 'coach-adam',
    slug: 'moussaab-mehri',
    full_name: 'Moussaab Mehri',
    email: 'coach@sthenos.dz',
    account_type: 'Head coach and founder, STHENOS · Sétif',
    social_media: { instagram: '@adam_sw19', youtube: 'STHENOS Training', website: 'sthenos.dz' },
    video_url: 'https://www.youtube.com/watch?v=4J2y7B7kY2g',
    experience: '10+ years coaching, national competitor',
    specialties: ['Statics', 'Planche', 'Handstand'],
    bio: 'I am Moussaab Mehri, known online as Adam_sw19. I coach from Sétif, where I started on the outdoor bars and still train four days a week. I have coached for more than ten years and competed nationally in streetlifting and static holds. I built STHENOS because the training advice most athletes receive is either vague or copied from bodybuilding. My work is simple: assess the position, build the strength that the position needs, then add range. I have worked with over five hundred athletes, from a first pull-up to straddle planche. Sétif is home for STHENOS, and the events start here.',
    image_url: '/images/sthenos/coach-adam.jpg',
    city: 'Sétif',
    verified: 'approved',
    user_id: 'u-coach',
    rating: 5.0,
    review_count: 3,
    services: [
      { name: 'Online coaching, monthly', price: 9000, duration: '4 weeks' },
      { name: 'Technique review, 45 minutes', price: 3500, duration: '45 min' },
      { name: 'Planche assessment', price: 4500, duration: '60 min' },
    ],
    hourly_rate: 4500,
    created_at: '2025-02-11',
  },
  {
    id: 'coach-lina',
    slug: 'lina-haddad',
    full_name: 'Lina Haddad',
    email: 'lina@sthenos.dz',
    account_type: 'Movement coach',
    social_media: { instagram: '@lina.moves', website: 'linahaddad.dz' },
    video_url: 'https://www.youtube.com/watch?v=8f1xZ2nF6xQ',
    experience: '6 years coaching, movement screening certified',
    specialties: ['Mobility', 'Beginners', 'Handstand'],
    bio: 'I work with people who are new to training or returning after injury. My sessions start with a movement screen, because a handstand built on a stiff shoulder is a handstand you will lose. I am certified in movement screening and have six years of coaching experience in Oran. I keep groups small and the cues few. Most of my clients are beginners chasing a first pull-up, or desk workers who want to move well again.',
    image_url: '',
    city: 'Oran',
    verified: 'approved',
    user_id: null,
    rating: 5.0,
    review_count: 3,
    services: [
      { name: 'Beginner assessment', price: 2500, duration: '45 min' },
      { name: 'Mobility program, monthly', price: 5500, duration: '4 weeks' },
      { name: 'Handstand basics, 6 sessions', price: 12000, duration: '6 weeks' },
    ],
    hourly_rate: 3000,
    created_at: '2025-06-02',
  },
  {
    id: 'coach-karim',
    slug: 'karim-belkacem',
    full_name: 'Karim Belkacem',
    email: 'karim@sthenos.dz',
    account_type: 'Strength coach',
    social_media: { instagram: '@karim.lifts', youtube: 'Karim Streetlifting' },
    video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    experience: '8 years coaching, streetlifting national medalist',
    specialties: ['Weighted', 'Endurance', 'Statics'],
    bio: 'I competed in streetlifting for eight years and took a national bronze in the 75 kg class. I coach weighted pull-ups and dips, competition preparation and endurance blocks for athletes who want to move from ten reps to twenty. My approach is grounded in load management: add weight slowly, keep the range full, and test rarely. Based in Constantine, I work online and in person at the university sports hall.',
    image_url: '/images/sthenos/coach-karim.jpg',
    city: 'Constantine',
    verified: 'approved',
    user_id: null,
    rating: 4.7,
    review_count: 3,
    services: [
      { name: 'Streetlifting competition prep', price: 12000, duration: '8 weeks' },
      { name: 'Weighted pull-up technique', price: 3000, duration: '45 min' },
      { name: 'Endurance block, monthly', price: 7000, duration: '4 weeks' },
    ],
    hourly_rate: 3500,
    created_at: '2025-09-20',
  },
]

export const coachReviews: CoachReview[] = [
  { id: 'rev-1', coach_id: 'coach-adam', author_name: 'Karim T.', author_id: null, rating: 5, content: 'Adam fixed my planche lean in one session. Three months later I held a straddle for four seconds. He is direct and he does not sell you a shortcut.', created_at: '2026-09-02' },
  { id: 'rev-2', coach_id: 'coach-adam', author_name: 'Sara M.', author_id: null, rating: 5, content: 'Clear programming, quick answers, honest feedback on video. My handstand went from a wall hold to twelve seconds free.', created_at: '2026-08-14' },
  { id: 'rev-3', coach_id: 'coach-adam', author_name: 'Nabil K.', author_id: null, rating: 5, content: 'The monthly plan adapts to my shift work. I added 20 kg to my pull-up and stayed pain free.', created_at: '2026-06-30' },
  { id: 'rev-4', coach_id: 'coach-lina', author_name: 'Rania A.', author_id: null, rating: 5, content: 'Lina started me at the right level and never rushed. I did my first ten push-ups in nine weeks.', created_at: '2026-10-11' },
  { id: 'rev-5', coach_id: 'coach-lina', author_name: 'Amine D.', author_id: null, rating: 5, content: 'The movement screen found a hip issue two other coaches missed. My squat and my handstand both improved.', created_at: '2026-07-22' },
  { id: 'rev-6', coach_id: 'coach-lina', author_name: 'Hadjer B.', author_id: null, rating: 5, content: 'Patient, precise and easy to understand. Sessions are calm and well structured.', created_at: '2026-05-19' },
  { id: 'rev-7', coach_id: 'coach-karim', author_name: 'Yacine B.', author_id: null, rating: 5, content: 'Karim built my weighted pull-up from 10 kg to 25 kg. The load progression was slow and it worked.', created_at: '2026-09-28' },
  { id: 'rev-8', coach_id: 'coach-karim', author_name: 'Mehdi R.', author_id: null, rating: 5, content: 'Competition prep was detailed: attempts, warm-up timing, rules. I hit a personal best on both lifts.', created_at: '2026-08-05' },
  { id: 'rev-9', coach_id: 'coach-karim', author_name: 'Sofiane L.', author_id: null, rating: 4, content: 'Good programming and honest feedback. I wanted more frequent check-ins, but the results came.', created_at: '2026-04-17' },
]

export const communityPosts: CommunityPost[] = [
  {
    id: 'post-1',
    content: 'Held a 12-second tuck planche today, up from 6 in September. Same program, no changes, just patience with the leans.',
    author_name: 'Karim T.',
    author_id: 'seed-karim',
    post_type: 'milestone',
    likes: 34,
    image_url: '',
    created_at: '2026-12-11T18:40:00',
  },
  {
    id: 'post-2',
    content: 'Question for the coaches: my wrists ache after planche leans but not during. Should I reduce the lean angle or add more prep before the session?',
    author_name: 'Rania A.',
    author_id: 'seed-rania',
    post_type: 'question',
    likes: 12,
    image_url: '',
    created_at: '2026-12-10T09:15:00',
  },
  {
    id: 'post-3',
    content: 'First strict pull-up this morning. Eight weeks, three sessions a week, lots of negatives. If you are close, keep going.',
    author_name: 'Sofiane L.',
    author_id: 'seed-sofiane',
    post_type: 'milestone',
    likes: 57,
    image_url: '',
    created_at: '2026-12-09T07:30:00',
  },
  {
    id: 'post-4',
    content: 'Weighted pull-up at 25 kg for three clean reps. The rule that changed everything: stop the set when the pull slows down, not when it fails.',
    author_name: 'Nabil K.',
    author_id: 'seed-nabil',
    post_type: 'progress',
    likes: 41,
    image_url: '',
    created_at: '2026-12-08T20:05:00',
  },
  {
    id: 'post-5',
    content: 'A small technique note from the winter workshop: if your handstand line breaks at the ribs, the problem is usually the overhead range, not the core. Test your shoulder extension before you blame your abs.',
    author_name: 'Lina Haddad',
    author_id: 'seed-lina',
    post_type: 'technique',
    likes: 29,
    image_url: '',
    created_at: '2026-12-06T13:22:00',
  },
  {
    id: 'post-6',
    content: 'Anyone training in Oran on weekday mornings? Looking for a partner for lever sessions, 7am at the sports centre.',
    author_name: 'Yacine B.',
    author_id: 'seed-yacine',
    post_type: 'question',
    likes: 8,
    image_url: '',
    created_at: '2026-12-04T17:48:00',
  },
]

export const paymentSettings: PaymentSettings = {
  setting_key: 'default',
  ccp_number: '0023456789 clé 45',
  rip_number: '00799999002345678945',
  account_holder_name: 'STHENOS SARL',
  bank_name: 'CPA Bank, Agence Hydra, Algiers',
  baridi_phone: '0550 12 34 56',
  paypal_email: 'payments@sthenos.dz',
  chargily_enabled: 1,
  stripe_enabled: 0,
  payment_notes:
    'Send the transfer to the CCP or BaridiMob account, then upload the receipt on the order page. Orders are checked by hand within one working day. Use your order number as the transfer reference.',
}

const demoReceipt =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640"><rect width="480" height="640" fill="#fbfaf6"/><rect x="24" y="24" width="432" height="592" fill="none" stroke="#d8d3c6" stroke-width="2"/><text x="48" y="88" font-family="monospace" font-size="22" fill="#14130f">CCP TRANSFER RECEIPT</text><text x="48" y="132" font-family="monospace" font-size="14" fill="#5b574d">STHENOS SARL · CCP 0023456789 clé 45</text><line x1="48" y1="154" x2="432" y2="154" stroke="#d8d3c6"/><text x="48" y="200" font-family="monospace" font-size="14" fill="#14130f">ORDER: STH-2026-0412</text><text x="48" y="228" font-family="monospace" font-size="14" fill="#14130f">PROGRAM: Planche Roadmap</text><text x="48" y="256" font-family="monospace" font-size="14" fill="#14130f">AMOUNT: 12 000 DZD</text><text x="48" y="284" font-family="monospace" font-size="14" fill="#14130f">CLIENT: Yacine Belkacem</text><text x="48" y="312" font-family="monospace" font-size="14" fill="#14130f">DATE: 12/12/2026 14:08</text><text x="48" y="360" font-family="monospace" font-size="14" fill="#5b574d">Reference: STH-2026-0412</text><text x="48" y="520" font-family="monospace" font-size="12" fill="#8b8677">Demo receipt generated for the preview.</text></svg>`,
  )

export const orders: PaymentOrder[] = [
  {
    id: 'order-1',
    user_id: 'u-athlete',
    program_id: 'pr-planche-roadmap',
    program_title: 'Planche Roadmap',
    amount: 12000,
    currency: 'DZD',
    payment_method: 'ccp',
    status: 'pending',
    client_name: 'Yacine Belkacem',
    client_email: 'athlete@sthenos.dz',
    client_phone: '0551 22 33 44',
    receipt_url: demoReceipt,
    notes: 'Transfer sent on 12 December, reference STH-2026-0412.',
    admin_notes: '',
    stripe_session_id: '',
    created_at: '2026-12-12T14:10:00',
  },
  {
    id: 'order-2',
    user_id: 'u-athlete',
    program_id: 'pr-foundation-strength',
    program_title: 'Foundation Strength',
    amount: 4500,
    currency: 'DZD',
    payment_method: 'baridimob',
    status: 'paid',
    client_name: 'Yacine Belkacem',
    client_email: 'athlete@sthenos.dz',
    client_phone: '0551 22 33 44',
    receipt_url: demoReceipt,
    notes: 'BaridiMob transfer.',
    admin_notes: 'Verified against the BaridiMob statement on 3 December.',
    stripe_session_id: '',
    created_at: '2026-12-02T10:25:00',
  },
]

export const coachPlans: CoachPlan[] = [
  {
    id: 'coach',
    name: 'Coach',
    tagline: 'Be found by athletes in your city.',
    monthly_price: 1500,
    yearly_price: 15000,
    service_limit: 3,
    pro: false,
    features: ['plan.f.directory', 'plan.f.verified', 'plan.f.services3', 'plan.f.enquiries'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Top placement and more room to sell.',
    monthly_price: 3000,
    yearly_price: 30000,
    service_limit: 6,
    pro: true,
    features: ['plan.f.top', 'plan.f.badge', 'plan.f.services6', 'plan.f.stats', 'plan.f.everything'],
  },
]

export const coachEnquiries: CoachEnquiry[] = [
  {
    id: 'enq-1',
    coach_id: 'coach-adam',
    program_focus: 'Planche',
    message: 'I hold a 20 second advanced tuck planche and train four days a week. I want a straddle planche by spring. Do you take online clients who train at home with rings?',
    client_name: 'Sofiane B.',
    client_email: 'sofiane.b@example.dz',
    status: 'new',
    created_at: '2026-12-11T19:24:00.000Z',
  },
  {
    id: 'enq-2',
    coach_id: 'coach-adam',
    program_focus: 'General coaching',
    message: 'I am returning after a wrist injury. My physiotherapist cleared me for pulling but not for pressing. Can you build a block around that?',
    client_name: 'Meriem K.',
    client_email: 'meriem.k@example.dz',
    status: 'replied',
    created_at: '2026-12-06T10:05:00.000Z',
  },
  {
    id: 'enq-3',
    coach_id: 'coach-lina',
    program_focus: 'Mobility',
    message: 'I sit at a desk nine hours a day and my shoulders are stiff. I want to start handstand work without pain. Do you work with complete beginners?',
    client_name: 'Anis R.',
    client_email: 'anis.r@example.dz',
    status: 'new',
    created_at: '2026-12-09T16:40:00.000Z',
  },
]
