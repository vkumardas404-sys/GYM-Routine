import {
  DietType,
  Language,
  MealSlot,
  RecoveryRule,
  ShiftPhase,
  TimelineBlock,
  TransitionStep,
  WorkoutDay,
} from '../types';

function normalizeMinutes(totalMinutes: number): number {
  return ((totalMinutes % 1440) + 1440) % 1440;
}

function formatHourMinute(totalMinutes: number): string {
  const normalized = normalizeMinutes(totalMinutes);
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function getNextUpcomingBlock(
  blocks: TimelineBlock[],
  disabledBlockIds: Record<string, boolean>,
  now: Date
): { block: TimelineBlock; secondsUntil: number } | null {
  const activeBlocks = blocks.filter(
    (b) => typeof b.startMinutes === 'number' && !disabledBlockIds[b.id]
  );
  if (activeBlocks.length === 0) return null;

  const currentSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  let best: { block: TimelineBlock; secondsUntil: number } | null = null;
  for (const block of activeBlocks) {
    const targetSeconds = (block.startMinutes ?? 0) * 60;
    let diff = targetSeconds - currentSeconds;
    if (diff <= 0) {
      diff += 86400; // tomorrow
    }
    if (!best || diff < best.secondsUntil) {
      best = { block, secondsUntil: diff };
    }
  }
  return best;
}

export function formatCountdown(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function getSummaryMetrics(
  phase: ShiftPhase,
  shiftStartMinutes: number,
  diet: DietType,
  lang: Language
) {
  const dutyEnd = shiftStartMinutes + 9 * 60;
  const gymStart = dutyEnd + 20;
  const gymEnd = gymStart + 50;
  const sleepStart = dutyEnd + 3 * 60 + 45; // ~3h45m after duty ends (gym + dinner + wind-down)
  const sleepEnd = sleepStart + 7 * 60 + 45;

  const proteinRange =
    diet === 'veg' ? '85–95 g' : diet === 'egg' ? '95–105 g' : '105–115 g';

  return {
    dutyWindow:
      phase === 'transition'
        ? lang === 'hinglish'
          ? 'Off / Swap Day'
          : 'Off / Swap Day'
        : `${formatHourMinute(shiftStartMinutes)} – ${formatHourMinute(dutyEnd)}`,
    gymSlot:
      phase === 'transition'
        ? lang === 'hinglish'
          ? 'Rest ya 25m Walk'
          : 'Rest or 25m Walk'
        : `${formatHourMinute(gymStart)} – ${formatHourMinute(gymEnd)}`,
    sleepWindow:
      phase === 'transition'
        ? lang === 'hinglish'
          ? 'Anchor Reset (7.5h)'
          : 'Anchor Reset (7.5h)'
        : `${formatHourMinute(sleepStart)} – ${formatHourMinute(sleepEnd)}`,
    dailyTargets:
      lang === 'hinglish'
        ? `3.5L Paani · ${proteinRange} Protein`
        : `3.5L Water · ${proteinRange} Protein`,
  };
}

export function buildTimeline(
  phase: ShiftPhase,
  shiftStartMinutes: number,
  diet: DietType,
  lang: Language
): TimelineBlock[] {
  const h = lang === 'hinglish';

  const proteinOption =
    diet === 'veg'
      ? h
        ? '100g Paneer / 40g Soya Chunks / 1 katori Dahi'
        : '100g Paneer / 40g Soya Chunks / 1 bowl Curd'
      : diet === 'egg'
      ? h
        ? '3–4 Boiled Eggs (ya 2 Whole + 3 Whites) + 1 katori Dahi'
        : '3–4 Boiled Eggs (or 2 Whole + 3 Whites) + 1 bowl Curd'
      : h
      ? '120g Grilled/Home Chicken ya 3 Boiled Eggs + Dahi'
      : '120g Home-style Chicken or 3 Boiled Eggs + Curd';

  if (phase === 'transition') {
    return [
      {
        id: 'tr-1',
        timeRange: 'Day → Night Swap',
        durationLabel: 'Wk 2 Sat–Sun',
        category: 'sleep',
        title: h
          ? 'Day se Night Shift me Shift Hone ka Tarika'
          : 'Transitioning from Day Shift to Night Shift',
        subtitle: h
          ? 'Achanak poori raat mat jaago — sleep ko step-by-step aage badhao'
          : 'Avoid an abrupt 24-hour pull — push sleep forward in two steps',
        details: h
          ? [
              'Saturday raat ko normal se 2–3 ghante late soyein (approx 1:30 AM – 9:30 AM).',
              'Sunday ko light ghar ka khana (Daal-Chawal-Salad) aur 20–30 min walk karein; heavy gym skip karein.',
              'Sunday dopahar ko 2:30 PM – 5:30 PM (3 ghante) ka power nap zaroor lein taaki pehli night shift me thakaan na ho.',
            ]
          : [
              'Saturday night: stay up 2–3 hours later than usual (sleep ~1:30 AM – 9:30 AM).',
              'Sunday: eat light home meals (Daal-Chawal-Salad) and take a 20–30 min walk; skip heavy lifting.',
              'Take a mandatory 3-hour pre-shift nap on Sunday (2:30 PM – 5:30 PM) before your first night duty.',
            ],
        tip: h
          ? 'Transition day par heavy workout mat karein — body ko circadian shift adjust karne dein.'
          : 'Skip heavy gym training on swap days so cortisol stays low during the clock shift.',
      },
      {
        id: 'tr-2',
        timeRange: 'Night → Day Swap',
        durationLabel: 'Wk 4 Sat–Sun',
        category: 'recovery',
        title: h
          ? 'Night se Day Shift me Wapas Aane ka Tarika'
          : 'Transitioning from Night Shift back to Day Shift',
        subtitle: h
          ? 'Subah duty khatam hone ke baad short nap lo, taaki raat ko neend aa sake'
          : 'Use a short anchor nap after your last night duty to restore nighttime sleep',
        details: h
          ? [
              'Last Night Shift khatam hone ke baad subah sirf 3.5–4 ghante soyein (e.g. 9:00 AM – 1:00 PM).',
              '1:00 PM uthne ke baad 15 min sunlight lein, light lunch (Daal-Roti-Dahi) karein, aur shaam ko 30 min walk karein.',
              'Raat 10:30 PM tak sone ki koshish karein — Monday subah Day Shift ke liye body fresh reset ho jayegi.',
            ]
          : [
              'After your final night shift, take only a 3.5–4 hr morning anchor nap (e.g., 9:00 AM – 1:00 PM).',
              'Upon waking at 1:00 PM, get 15 mins of bright daylight, eat a normal Daal-Roti lunch, and walk 30 mins in the evening.',
              'Sleep by 10:30 PM so your biological clock aligns cleanly for Monday morning Day Shift.',
            ],
        tip: h
          ? 'Last night duty ke baad poora din sone ki galti na karein, warna Sunday raat ko neend nahi aayegi.'
          : 'Avoid sleeping 8 hours after the final night shift or you will stay awake all Sunday night.',
      },
      {
        id: 'tr-3',
        timeRange: 'Swap Day Diet',
        durationLabel: 'Digestion',
        category: 'meal',
        title: h
          ? 'Transition Day par Pet aur Skin Light Rakhein'
          : 'Gut & Skin Reset on Transition Days',
        subtitle: h
          ? 'Shift badalte waqt digestion slow hota hai — simple ghar ka khana best hai'
          : 'Digestion slows during shift swaps — stick to light, probiotic home meals',
        details: h
          ? [
              'Moong Daal Khichdi ya 2 Roti + Patli Daal + Chaas (Buttermilk) rakhein.',
              'Bahar ka oily/spicy khana bilkul avoid karein taaki face par puffiness ya pimples na hon.',
              '3.5L paani + 1 glass Nimbu Paani (pinch of black salt) se electrolytes balance rakhein.',
            ]
          : [
              'Prefer Moong Daal Khichdi or 2 Roti + light Daal + Chaas (buttermilk).',
              'Avoid oily/restaurant food on swap days to prevent facial puffiness and acidity.',
              'Keep 3.5L hydration + 1 glass lemon water with a pinch of salt for electrolyte balance.',
            ],
      },
    ];
  }

  const isNight = phase === 'night';
  const wakeMin = shiftStartMinutes - 2 * 60 - 45; // wake 2h45m before duty
  const breakfastMin = wakeMin + 50;
  const dutyEndMin = shiftStartMinutes + 9 * 60;
  const midMealMin = shiftStartMinutes + 4 * 60;
  const caffeineCutoffMin = dutyEndMin - 3 * 60 - 30; // ~7.5 hrs before sleep
  const preGymMin = dutyEndMin - 35;
  const gymStartMin = dutyEndMin + 20;
  const gymEndMin = gymStartMin + 50;
  const postGymMealMin = gymEndMin + 30;
  const windDownMin = postGymMealMin + 75;
  const sleepMin = windDownMin + 40;

  return [
    {
      id: `${phase}-wake`,
      timeRange: `${formatHourMinute(wakeMin)} – ${formatHourMinute(breakfastMin)}`,
      startMinutes: normalizeMinutes(wakeMin),
      durationLabel: '50 min',
      category: 'wake',
      title: isNight
        ? h
          ? 'Uthna, Paani & Fresh Air'
          : 'Wake Up, Hydration & Fresh Air'
        : h
        ? 'Subah Uthna, Paani & Sunlight'
        : 'Wake Up, Hydration & Sunlight',
      subtitle: h
        ? '500ml paani + 5 bheege badam + 10 min bahar ki roshni'
        : '500ml lukewarm water + 5 soaked almonds + 10 mins natural light',
      details: h
        ? [
            'Uthne ke turant baad 500ml paani piyein (skin glow aur digestion ke liye best).',
            '5 bheege badam + 2 akhrot (walnuts) — healthy fats jo face aur joints ko healthy rakhte hain.',
            isNight
              ? 'Shaam ki light me 10 min walk karein taaki body ko wake-up signal mile.'
              : 'Subah 10 min sunlight lein — Vitamin D aur circadian rhythm set hota hai.',
          ]
        : [
            'Drink 500ml water immediately on waking for gut motility and skin freshness.',
            'Eat 5 soaked almonds + 2 walnuts for healthy fats and joint/skin health.',
            isNight
              ? 'Step outside for 10 mins of evening air/light to signal wakefulness.'
              : 'Get 10 mins of morning sunlight to anchor Vitamin D and alertness.',
          ],
    },
    {
      id: `${phase}-meal1`,
      timeRange: `${formatHourMinute(breakfastMin)} – ${formatHourMinute(breakfastMin + 35)}`,
      startMinutes: normalizeMinutes(breakfastMin),
      durationLabel: '35 min',
      category: 'meal',
      title: isNight
        ? h
          ? 'Pre-Shift Main Meal (Shaam ka Khana)'
          : 'Pre-Shift Main Meal'
        : h
        ? 'Morning Breakfast (Duty se Pehle)'
        : 'Morning Breakfast (Pre-Duty)',
      subtitle: h
        ? 'Balanced carbs + protein taaki duty ke shuruat me energy stable rahe'
        : 'Balanced home carbs + protein for steady energy during early shift hours',
      details: h
        ? [
            isNight
              ? `2 Roti + 1 katori Gaadhi Daal + Sabzi + ${proteinOption}.`
              : `2 Besan Chilla / Poha / 2 Roti + ${proteinOption}.`,
            '1 katori Salad (Kheera + Gajar + Tamatar) khane se pehle khayein — sugar spike nahi hoga.',
            'Agar chai/coffee peeni hai toh isi time lein, khaali pet bilkul nahi.',
          ]
        : [
            isNight
              ? `2 Roti + 1 bowl thick Daal + Sabzi + ${proteinOption}.`
              : `2 Besan Chilla / Poha / 2 Roti + ${proteinOption}.`,
            'Eat 1 bowl of cucumber-carrot-tomato salad first to steady blood sugar.',
            'Have your tea/coffee after eating — never on an empty stomach.',
          ],
    },
    {
      id: `${phase}-duty1`,
      timeRange: `${formatHourMinute(shiftStartMinutes)} – ${formatHourMinute(midMealMin)}`,
      startMinutes: normalizeMinutes(shiftStartMinutes),
      durationLabel: '4h 00m',
      category: 'duty',
      title: isNight
        ? h
          ? '9-Hr Night Duty (First Half)'
          : '9-Hr Night Duty (First Half)'
        : h
        ? '9-Hr Day Duty (First Half)'
        : '9-Hr Day Duty (First Half)',
      subtitle: h
        ? 'Har 60 min me 200ml paani + 2 min neck/back stretch'
        : 'Sip 200ml water every hour + 2 min posture stretch',
      details: h
        ? [
            'Desk/standing kaam ke beech har 1 ghante me 2 min walk ya shoulder roll karein.',
            'Biscuits, namkeen ya meethi chai se bachein — isse face par fat aur dullness aati hai.',
          ]
        : [
            'Take a 2-minute posture break or short walk every 60 minutes.',
            'Skip biscuits, fried snacks, and sugary tea — they cause mid-shift sluggishness.',
          ],
    },
    {
      id: `${phase}-midmeal`,
      timeRange: `${formatHourMinute(midMealMin)} – ${formatHourMinute(midMealMin + 35)}`,
      startMinutes: normalizeMinutes(midMealMin),
      durationLabel: '35 min',
      category: 'meal',
      title: isNight
        ? h
          ? 'Mid-Night Tiffin (Light Daal-Chawal)'
          : 'Mid-Shift Night Tiffin (Light Daal-Chawal)'
        : h
        ? 'Afternoon Lunch (Ghar ka Thali)'
        : 'Mid-Shift Lunch (Home Thali)',
      subtitle: isNight
        ? h
          ? 'Raat me heavy tala-bhuna nahi — light khana jo neend aur pet kharab na kare'
          : 'Light, easy-to-digest meal so night digestion stays calm'
        : h
        ? '2 Roti + Thoda Chawal + Daal + Sabzi + Dahi/Chaas'
        : '2 Roti + Measured Rice + Daal + Sabzi + Curd/Buttermilk',
      details: h
        ? [
            isNight
              ? '1 bowl Chawal + Patli Moong/Toor Daal + Hara Sabzi + 100g Paneer ya 2 Boiled Eggs + Salad.'
              : '2 Roti + 1/2 bowl Chawal + 1 bowl Daal + Sabzi + 1 katori Dahi + Salad.',
            isNight
              ? `Caffeine Cutoff (${formatHourMinute(caffeineCutoffMin)}): Iske baad chai/coffee bilkul band, warna subah sone me dikkat hogi.`
              : 'Lunch ke turant baad 5 min walk karein, isse afternoon neend nahi aayegi.',
          ]
        : [
            isNight
              ? '1 bowl Rice + light Moong/Toor Daal + green Sabzi + 100g Paneer or 2 Boiled Eggs + Salad.'
              : '2 Roti + 1/2 bowl Rice + 1 bowl Daal + Sabzi + 1 bowl Curd + Salad.',
            isNight
              ? `Caffeine Cutoff (${formatHourMinute(caffeineCutoffMin)}): No tea/coffee after this time so morning sleep stays deep.`
              : 'Walk 5 minutes right after lunch to prevent post-meal drowsiness.',
          ],
      tip: isNight
        ? h
          ? `Last Chai/Coffee: ${formatHourMinute(caffeineCutoffMin)} se pehle khatam karein.`
          : `Finish last tea/coffee before ${formatHourMinute(caffeineCutoffMin)}.`
        : undefined,
    },
    {
      id: `${phase}-pregym`,
      timeRange: `${formatHourMinute(preGymMin)} – ${formatHourMinute(dutyEndMin)}`,
      startMinutes: normalizeMinutes(preGymMin),
      durationLabel: '35 min',
      category: 'meal',
      title: h
        ? 'Duty End + Pre-Gym Instant Fuel'
        : 'Shift Wrap-Up + Pre-Gym Fuel',
      subtitle: h
        ? '9 ghante duty ki thakaan utaarne ke liye light carbs'
        : 'Quick natural energy before hitting the gym after 9 hours of work',
      details: h
        ? [
            '1 Kela (Banana) + Mutthi bhar Bhuna Chana (ya 4 Khajoor).',
            '1 glass Paani me chutki bhar Namak + Nimbu — gym me pump aur stamina badhega.',
            isNight
              ? 'Night shift ke baad Pre-workout supplement ya Black Coffee BILKUL mat lein (warna din ki neend ud jayegi).'
              : 'Agar neend me dikkat nahi hoti toh 1 small cup Black Coffee le sakte hain, warna sirf Banana + Nimbu Paani best hai.',
          ]
        : [
            '1 Banana + a handful of roasted chana (or 4 dates).',
            '1 glass water with a pinch of salt and lemon for hydration and gym stamina.',
            isNight
              ? 'Do NOT take pre-workout or black coffee after night duty — it will ruin daytime sleep.'
              : 'Optional small black coffee only if it does not disturb sleep; otherwise banana + lemon water is ideal.',
          ],
    },
    {
      id: `${phase}-gym`,
      timeRange: `${formatHourMinute(gymStartMin)} – ${formatHourMinute(gymEndMin)}`,
      startMinutes: normalizeMinutes(gymStartMin),
      durationLabel: '50 min',
      category: 'gym',
      title: h
        ? 'Post-Duty Focused Gym Session'
        : 'Post-Duty Focused Gym Session',
      subtitle: h
        ? '5 min Warmup + 40 min Weight Training + 5 min Stretch (No Overtraining)'
        : '5 min Warmup + 40 min Strength Training + 5 min Cooldown',
      details: h
        ? [
            '9 ghante kaam ke baad 1.5–2 ghante gym karne se body recover nahi kar payegi. 45–50 min sharp workout best hai.',
            '4–5 main exercises per session, har set me 1–2 reps reserve rakhein (Failure par har set mat le jayein).',
            'Aakhri 5 min deep breathing aur stretching — isse heart rate aur cortisol neeche aata hai.',
          ]
        : [
            'Keep sessions to 45–50 mins sharp. Marathon 90-min workouts after 9h duty cause burnout.',
            'Perform 4–5 quality exercises per session leaving 1–2 reps in reserve on compound lifts.',
            'Finish with 5 mins of static stretching and slow breathing to lower cortisol.',
          ],
    },
    {
      id: `${phase}-postgym`,
      timeRange: `${formatHourMinute(postGymMealMin)} – ${formatHourMinute(postGymMealMin + 40)}`,
      startMinutes: normalizeMinutes(postGymMealMin),
      durationLabel: '40 min',
      category: 'meal',
      title: h
        ? 'Post-Workout Recovery Meal (Ghar ka Khana)'
        : 'Post-Workout Recovery Meal (Home Food)',
      subtitle: h
        ? 'Muscle repair aur healthy skin ke liye sabse zaroori meal'
        : 'Primary muscle repair meal built from normal Daal, Roti, and Chawal',
      details: h
        ? [
            `1.5–2 Roti (ya 1 bowl Chawal) + 1.5 katori Gaadhi Daal + ${proteinOption}.`,
            'Is meal me tel/ghee kam aur protein + salad zyada rakhein taaki pet halka rahe aur sone me aasani ho.',
            'Agar non-veg/egg nahi khate toh Daal ke sath Paneer ya Soya Chunks zaroor add karein — sirf daal-chawal me protein kam hota hai.',
          ]
        : [
            `1.5–2 Roti (or 1 bowl Rice) + 1.5 bowls thick Daal + ${proteinOption}.`,
            'Keep oil/ghee moderate so digestion feels light before sleep.',
            'Always pair Daal with Paneer, Soya, Curd, or Eggs — plain Daal-Chawal alone lacks sufficient post-gym protein.',
          ],
    },
    {
      id: `${phase}-sleep`,
      timeRange: `${formatHourMinute(sleepMin)} – ${formatHourMinute(sleepMin + 7 * 60 + 45)}`,
      startMinutes: normalizeMinutes(sleepMin),
      durationLabel: '7h 45m',
      category: 'sleep',
      title: isNight
        ? h
          ? 'Protected Daytime Sleep (Blackout Room)'
          : 'Protected Daytime Sleep (Blackout Room)'
        : h
        ? 'Protected Night Sleep (Deep Recovery)'
        : 'Protected Night Sleep (Deep Recovery)',
      subtitle: h
        ? 'Sone se 30 min pehle phone screen band + thanda aur andhera kamra'
        : 'Screens off 30 mins prior + cool, dark room for growth hormone & skin repair',
      details: h
        ? [
            isNight
              ? 'Khidki par dark curtains ya eye mask zaroor lagayein aur phone silent/DND par rakhein.'
              : 'Sone se 30 min pehle Instagram/reels band karein — blue light deep sleep kharab karti hai.',
            'Asli fitness aur chehre par glow gym me nahi, in 7.5 ghante ki neend me banta hai.',
          ]
        : [
            isNight
              ? 'Use blackout curtains or an eye mask and switch phone to DND during daytime sleep.'
              : 'Put your phone away 30 mins before bed to protect melatonin and deep sleep.',
            'Muscle repair, hormonal balance, and a fresh healthy face happen during these 7.5 hours.',
          ],
    },
  ];
}

export function getWorkoutSplit(lang: Language): WorkoutDay[] {
  const h = lang === 'hinglish';
  return [
    {
      id: 'mon',
      dayLabel: h ? 'Day 1 · Upper Body (Push Focus)' : 'Day 1 · Upper Body (Push Focus)',
      focus: h ? 'Chest, Shoulders & Triceps' : 'Chest, Shoulders & Triceps',
      duration: '45–50 min',
      isRestDay: false,
      rpeTarget: 'RPE 7.5–8 (1–2 reps in tank)',
      warmup: h
        ? '5 min: Arm circles, band pull-aparts, 2 light sets of Push-ups'
        : '5 min: Arm circles, shoulder dislocations, 2 light warm-up sets',
      exercises: [
        {
          name: 'Incline Dumbbell Press (or Flat Bench)',
          setsReps: '3 × 8–10',
          rest: '90s',
          note: h ? 'Control ke sath neeche layein, upper chest shape ke liye best' : 'Controlled eccentric for upper chest shape',
        },
        {
          name: 'Seated Dumbbell Shoulder Press',
          setsReps: '3 × 10',
          rest: '90s',
          note: h ? 'Back support rakhein taaki 9h duty ke baad lower back safe rahe' : 'Seated with back support to spare lower back fatigue',
        },
        {
          name: 'Pec Deck Fly / Cable Chest Fly',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Slow squeeze' : 'Controlled stretch and squeeze',
        },
        {
          name: 'Dumbbell Lateral Raises',
          setsReps: '3 × 12–15',
          rest: '60s',
          note: h ? 'Broad shoulders look ke liye' : 'Builds shoulder width and athletic posture',
        },
        {
          name: 'Rope Tricep Pushdown',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Elbows lock na karein, smooth reps' : 'Keep elbows tucked at sides',
        },
      ],
      recoveryNote: h
        ? 'Workout ke baad 5 min chest & shoulder stretch karein.'
        : 'Finish with 5 mins chest doorway stretch and slow nasal breathing.',
    },
    {
      id: 'tue',
      dayLabel: h ? 'Day 2 · Upper Body (Pull & Posture)' : 'Day 2 · Upper Body (Pull & Posture)',
      focus: h ? 'Back, Rear Delts & Biceps' : 'Back, Rear Delts & Biceps',
      duration: '45–50 min',
      isRestDay: false,
      rpeTarget: 'RPE 7.5–8',
      warmup: h
        ? '5 min: Thoracic spine twists, scapular pull-ups, light lat pulldown'
        : '5 min: Thoracic rotations, scapular hangs, 2 light pulldown sets',
      exercises: [
        {
          name: 'Lat Pulldown (Wide / Neutral Grip)',
          setsReps: '3 × 10–12',
          rest: '90s',
          note: h ? 'Chest up, V-taper back aur posture sudhaarne ke liye' : 'Chest tall; builds V-taper and reverses desk slouch',
        },
        {
          name: 'Chest-Supported Machine / Dumbbell Row',
          setsReps: '3 × 10',
          rest: '90s',
          note: h ? 'Chest support se 9h shift ki back fatigue bachati hai' : 'Chest-supported keeps lower back fresh after 9h duty',
        },
        {
          name: 'Face Pulls (Rope)',
          setsReps: '3 × 15',
          rest: '60s',
          note: h ? 'Slouching posture theek karta hai aur healthy look deta hai' : 'Fixes rounded shoulders for upright athletic look',
        },
        {
          name: 'Incline Dumbbell Curl / Barbell Curl',
          setsReps: '3 × 10–12',
          rest: '60s',
          note: h ? 'Body swing mat karein' : 'Strict form, no swinging',
        },
        {
          name: 'Hammer Curls',
          setsReps: '2 × 12',
          rest: '60s',
          note: h ? 'Forearms aur arm thickness ke liye' : 'Forearm and brachialis strength',
        },
      ],
      recoveryNote: h
        ? 'Posture seedha hone se aadmi turant fit aur healthy dikhta hai.'
        : 'Strong upper-back posture immediately improves how fit and energetic you look.',
    },
    {
      id: 'wed',
      dayLabel: h ? 'Day 3 · Active Recovery / Rest' : 'Day 3 · Active Recovery / Rest',
      focus: h ? 'Joint Mobility, Walk & Sleep Catch-up' : 'Mobility, Walk & Nervous System Reset',
      duration: '20 min (Home)',
      isRestDay: true,
      rpeTarget: 'Easy / Restorative',
      warmup: h ? 'Gym jaane ki zaroorat nahi' : 'No gym visit required today',
      exercises: [
        {
          name: h ? 'Brisk Walk (Open Air / Park)' : 'Brisk Outdoor Walk',
          setsReps: '20–25 min',
          rest: '—',
          note: h ? 'Blood flow aur fresh glow ke liye' : 'Boosts circulation and reduces shift stiffness',
        },
        {
          name: h ? 'Cat-Cow + Hip Flexor Stretch + Child Pose' : 'Cat-Cow + Hip Flexor + Child’s Pose',
          setsReps: '10 min',
          rest: '—',
          note: h ? '9 ghante baithne/khade rehne ki stiffness door karega' : 'Releases lower back & hip tightness from 9h work',
        },
      ],
      recoveryNote: h
        ? 'Aaj extra 30–45 min neend lene ki koshish karein — muscle isi din grow karti hai.'
        : 'Use the extra evening/morning hour for deeper sleep — recovery happens today.',
    },
    {
      id: 'thu',
      dayLabel: h ? 'Day 4 · Lower Body & Core' : 'Day 4 · Lower Body & Core',
      focus: h ? 'Legs, Glutes & Abs' : 'Quads, Hamstrings, Glutes & Core',
      duration: '45–50 min',
      isRestDay: false,
      rpeTarget: 'RPE 7.5 (Stop 2 reps shy of failure)',
      warmup: h
        ? '5 min: Bodyweight squats, leg swings, hip circles'
        : '5 min: Bodyweight squats, leg swings, hip openers',
      exercises: [
        {
          name: 'Goblet Squat / Leg Press',
          setsReps: '3 × 10–12',
          rest: '90s',
          note: h ? 'Night shift week me Leg Press zyada safe aur less tiring hai' : 'Use Leg Press during Night Shift weeks to manage fatigue',
        },
        {
          name: 'Dumbbell Romanian Deadlift (RDL)',
          setsReps: '3 × 10',
          rest: '90s',
          note: h ? 'Hamstrings aur lower back ko mazboot banata hai' : 'Strengthens hamstrings & posterior chain',
        },
        {
          name: 'Seated Leg Curl',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Smooth tempo' : 'Controlled 2-second lowering',
        },
        {
          name: 'Standing Calf Raises',
          setsReps: '3 × 15',
          rest: '45s',
          note: h ? 'Full stretch neeche aur hold upar' : 'Full pause at top and bottom',
        },
        {
          name: 'Plank + Hanging Knee Raises',
          setsReps: '3 × 40s / 12 reps',
          rest: '45s',
          note: h ? 'Core tight aur waist lean rakhne ke liye' : 'Core stability and waist control',
        },
      ],
      recoveryNote: h
        ? 'Legs day ke baad extra 500ml paani + 1 katori dahi ya banana zaroor lein.'
        : 'Add 500ml extra water and electrolytes after leg training.',
    },
    {
      id: 'fri',
      dayLabel: h ? 'Day 5 · Full Body Pump & Cardio' : 'Day 5 · Full Body Conditioning & Arms',
      focus: h ? 'Shoulders, Arms, Back & Light Cardio' : 'Full-Body Athletic Tone & Heart Health',
      duration: '45–50 min',
      isRestDay: false,
      rpeTarget: 'RPE 7–7.5',
      warmup: h ? '5 min brisk treadmill / cycling' : '5 min brisk walk or stationary cycle',
      exercises: [
        {
          name: 'Push-ups / Machine Chest Press',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Clean pump' : 'Smooth controlled reps',
        },
        {
          name: 'Seated Cable Row',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Shoulder blades peeche squeeze karein' : 'Squeeze shoulder blades together',
        },
        {
          name: 'Walking Lunges (Bodyweight / Light DB)',
          setsReps: '2 × 10 each leg',
          rest: '60s',
          note: h ? 'Balance aur stamina ke liye' : 'Hip mobility and lower-body endurance',
        },
        {
          name: 'Dumbbell Lateral Raise + Curl Superset',
          setsReps: '3 × 12',
          rest: '60s',
          note: h ? 'Time bachane ke liye superset' : 'Time-efficient arm & shoulder finisher',
        },
        {
          name: 'Incline Treadmill Walk (12% / 4.5 kmph)',
          setsReps: '12–15 min',
          rest: '—',
          note: h ? 'Fat loss, stamina aur chehre ke glow ke liye best' : 'Low-impact cardio for heart health and lean definition',
        },
      ],
      recoveryNote: h
        ? 'Week me 4 gym days + 1 active walk day = best results without burnout!'
        : '4 focused gym sessions + 1 active recovery day delivers steady progress without burnout.',
    },
    {
      id: 'sat',
      dayLabel: h ? 'Day 6 · Full Body Mobility / Optional Light Gym' : 'Day 6 · Optional Light Conditioning or Rest',
      focus: h ? 'Cardio / Core / Flexibility (Night Shift me Rest)' : 'Optional 30m Cardio & Core (Rest during Night Weeks)',
      duration: '30 min',
      isRestDay: true,
      rpeTarget: 'RPE 6 (Optional)',
      warmup: h ? '5 min joint mobility' : '5 min joint mobility',
      exercises: [
        {
          name: h ? 'Cycling / Brisk Walk + Stretching' : 'Light Cycling / Incline Walk + Stretching',
          setsReps: '25–30 min',
          rest: '—',
          note: h
            ? 'Day shift me ja sakte hain; Night shift ke 2 hafton me aaj poora rest lein.'
            : 'Optional during Day Shift weeks; take full rest during Night Shift weeks.',
        },
      ],
      recoveryNote: h
        ? 'Night shift weeks me 4 days gym + 3 days rest rakhna recovery ke liye golden rule hai.'
        : 'During Night Shift weeks, stick to 4 gym days and 3 full recovery days.',
    },
    {
      id: 'sun',
      dayLabel: h ? 'Day 7 · Complete Rest & Meal Prep' : 'Day 7 · Complete Rest & Shift Reset',
      focus: h ? 'Sleep, Family Time & Shift Transition' : 'Full Sleep, Hydration & Shift Transition Prep',
      duration: 'Rest Day',
      isRestDay: true,
      rpeTarget: 'Recovery Priority',
      warmup: h ? 'Zero gym stress' : 'No structured workout',
      exercises: [
        {
          name: h ? '15 min Morning/Evening Sunlight + Hydration' : '15 min Sunlight + Hydration Reset',
          setsReps: '15 min',
          rest: '—',
          note: h ? 'Week 2 aur Week 4 ke Sunday ko Transition Protocol follow karein.' : 'Follow the Transition Protocol on Week 2 and Week 4 Sundays.',
        },
      ],
      recoveryNote: h
        ? 'Agle hafte ke liye chana, badam, paneer aur dahi ready rakhein.'
        : 'Prep soaked almonds, roasted chana, curd, and paneer for the upcoming week.',
    },
  ];
}

export function getDesiDietPlan(
  phase: ShiftPhase,
  shiftStartMinutes: number,
  diet: DietType,
  lang: Language
): MealSlot[] {
  const h = lang === 'hinglish';
  const isNight = phase === 'night';

  const wakeMin = shiftStartMinutes - 165;
  const breakfastMin = wakeMin + 50;
  const midMealMin = shiftStartMinutes + 240;
  const dutyEndMin = shiftStartMinutes + 540;
  const preGymMin = dutyEndMin - 35;
  const postGymMealMin = dutyEndMin + 100;

  const proteinMorning =
    diet === 'veg'
      ? h
        ? '50g Paneer bhurji ya 1 katori Sprouted Moong/Chana'
        : '50g Paneer bhurji or 1 bowl sprouted Moong/Chana'
      : diet === 'egg'
      ? h
        ? '2 Whole Eggs + 2 Egg Whites (Omelette / Boiled)'
        : '2 Whole Eggs + 2 Egg Whites (Omelette or Boiled)'
      : h
      ? '2 Boiled Eggs + 1 katori Dahi'
      : '2 Boiled Eggs + 1 bowl Curd';

  const proteinMid =
    diet === 'veg'
      ? h
        ? '1 katori Dahi/Chaas + 40g Soya Chunks ya 80g Paneer sabzi'
        : '1 bowl Curd/Buttermilk + 40g Soya Chunks or 80g Paneer'
      : diet === 'egg'
      ? h
        ? '2 Boiled Eggs + 1 katori Dahi'
        : '2 Boiled Eggs + 1 bowl Curd'
      : h
      ? '100g Home Chicken Curry + 1 katori Dahi'
      : '100g Home-style Chicken + 1 bowl Curd';

  const proteinPostGym =
    diet === 'veg'
      ? h
        ? '100g Paneer (tikka/bhurji/sabzi) ya 50g Soya Chunks + 1 glass Sattu/Doodh'
        : '100g Paneer or 50g Soya Chunks + 1 glass Milk/Sattu'
      : diet === 'egg'
      ? h
        ? '3–4 Boiled Eggs (ya Egg Bhurji) + 1.5 katori Gaadhi Daal'
        : '3–4 Boiled Eggs + 1.5 bowls thick Daal'
      : h
      ? '120–150g Home Chicken Breast/Curry + 1 katori Daal'
      : '120–150g Home Chicken + 1 bowl Daal';

  return [
    {
      id: 'diet-1',
      slotName: isNight
        ? h
          ? '1. Wake-Up & Pre-Shift Meal'
          : '1. Wake-Up & Pre-Shift Meal'
        : h
        ? '1. Morning Breakfast (Duty se Pehle)'
        : '1. Morning Breakfast (Pre-Duty)',
      time: formatHourMinute(breakfastMin),
      caloriesEstimate: '480–540 kcal',
      proteinEstimate: diet === 'veg' ? '22–26 g' : '26–30 g',
      baseDesiPlate: h
        ? '2 Roti / 2 Besan Chilla / Poha + 5 Bheege Badam + 2 Akhrot'
        : '2 Roti / 2 Besan Chilla / Poha + 5 Soaked Almonds + 2 Walnuts',
      proteinUpgrade: proteinMorning,
      glowBenefit: h
        ? 'Badam-Akhrot aur Besan/Roti se subah ka energy steady rehta hai aur skin dry nahi hoti.'
        : 'Soaked nuts + complex carbs prevent dull skin and early-shift energy crashes.',
      avoidNote: h
        ? 'Khaali pet meethi chai ya fried paratha roz na khayein.'
        : 'Avoid sugary tea on an empty stomach or daily deep-fried parathas.',
    },
    {
      id: 'diet-2',
      slotName: isNight
        ? h
          ? '2. Mid-Night Duty Tiffin (Light & Balanced)'
          : '2. Mid-Night Duty Tiffin (Light & Balanced)'
        : h
        ? '2. Afternoon Duty Lunch (Daal-Roti-Chawal)'
        : '2. Mid-Shift Lunch (Daal-Roti-Chawal)',
      time: formatHourMinute(midMealMin),
      caloriesEstimate: '580–650 kcal',
      proteinEstimate: diet === 'veg' ? '25–30 g' : '30–35 g',
      baseDesiPlate: isNight
        ? h
          ? '1 Katori Chawal (ya 2 Roti) + Patli Moong/Toor Daal + Hari Sabzi + Kheera-Gajar Salad'
          : '1 Bowl Rice (or 2 Roti) + Light Moong/Toor Daal + Green Sabzi + Cucumber-Carrot Salad'
        : h
        ? '2 Roti + 1/2 Katori Chawal + 1 Katori Gaadhi Daal + Sabzi + Salad'
        : '2 Roti + 1/2 Bowl Rice + 1 Bowl Thick Daal + Sabzi + Salad',
      proteinUpgrade: proteinMid,
      glowBenefit: h
        ? 'Pehle Salad phir Daal-Roti-Chawal khane se pet nahi niklega, bloating nahi hogi aur gut clean rahega.'
        : 'Eating raw salad before Daal-Roti-Chawal prevents belly bloat and keeps digestion clear.',
      avoidNote: isNight
        ? h
          ? 'Raat 12–3 AM ke beech samosa, maggi ya meethi chai bilkul band rakhein.'
          : 'Skip midnight samosas, instant noodles, or heavy gravies during night duty.'
        : h
        ? 'Lunch me sirf safed chawal ka pahaad mat banayein — chawal half bowl aur daal/sabzi zyada rakhein.'
        : 'Keep rice measured to half a bowl and double up on thick daal and sabzi.',
    },
    {
      id: 'diet-3',
      slotName: h ? '3. Pre-Gym Fuel (Duty Khatam Hote Hi)' : '3. Pre-Gym Fuel (End of Duty)',
      time: formatHourMinute(preGymMin),
      caloriesEstimate: '180–220 kcal',
      proteinEstimate: '6–8 g',
      baseDesiPlate: h
        ? '1 Banana + 30g Bhuna Chana (Roasted Chana) + Nimbu Paani (pinch of salt)'
        : '1 Banana + 30g Roasted Chana + Lemon Water with a pinch of salt',
      proteinUpgrade: h
        ? 'Roasted Chana + 1 tsp Peanut Butter (optional)'
        : 'Roasted Chana + optional 1 tsp Peanut Butter',
      glowBenefit: h
        ? '9 ghante duty ke baad gym me chakkar ya kamzori nahi aayegi; pump aur focus strong rahega.'
        : 'Restores blood glucose and electrolytes after 9h duty without weighing down your stomach.',
      avoidNote: h
        ? 'Night shift ke baad subah Pre-workout powder ya Black Coffee mat lein.'
        : 'Avoid pre-workout caffeine after night shift so morning sleep is unaffected.',
    },
    {
      id: 'diet-4',
      slotName: h ? '4. Post-Gym Recovery Dinner (Ghar ka Khana)' : '4. Post-Gym Recovery Meal (Home Food)',
      time: formatHourMinute(postGymMealMin),
      caloriesEstimate: '550–620 kcal',
      proteinEstimate: diet === 'veg' ? '32–36 g' : '38–44 g',
      baseDesiPlate: h
        ? '1.5–2 Roti (ya 1 Bowl Chawal) + 1.5 Katori Gaadhi Daal + Halka Salad (Tamatar/Kheera)'
        : '1.5–2 Roti (or 1 Bowl Rice) + 1.5 Bowls Thick Daal + Light Salad',
      proteinUpgrade: proteinPostGym,
      glowBenefit: h
        ? 'Gym ke 45 min baad protein + daal-roti lene se muscle tight hoti hai aur face dull nahi padta.'
        : 'Combines fast-digesting home carbs with complete protein to rebuild muscle overnight.',
      avoidNote: h
        ? 'Sone se pehle heavy ghee/butter ya extra mirch-masala mat khayein taaki neend kharab na ho.'
        : 'Keep dinner low in excess oil/spices so acid reflux never disturbs your sleep block.',
    },
  ];
}

export function getRecoveryRules(phase: ShiftPhase, lang: Language): RecoveryRule[] {
  const h = lang === 'hinglish';
  const isNight = phase === 'night';

  return [
    {
      id: 'rec-1',
      title: h ? '1. 7.5 Ghante ki Non-Negotiable Neend' : '1. 7.5-Hour Protected Sleep Block',
      timing: isNight ? 'Daytime Blackout' : 'Night Routine',
      description: h
        ? isNight
          ? 'Night shift me sabse badi galti hoti hai tukdon me sona. Subah ghar aakar khane ke 45 min baad blackout curtains lagake ek saath 7.5 ghante soyein.'
          : '10:30 PM se pehle light off karein. 6 ghante se kam neend me gym karne se muscle toot-ti hai, banti nahi — aur aankhon ke neeche dark circles aate hain.'
        : isNight
        ? 'Avoid broken naps during Night Shift weeks. Use blackout curtains, cool room temp, and DND mode for one continuous 7.5-hour daytime sleep block.'
        : 'Protect a single 7.5-hour sleep window. Training after 9h duty on <6 hours of sleep spikes cortisol and causes under-eye dullness.',
    },
    {
      id: 'rec-2',
      title: h ? '2. Daal-Roti-Chawal ko High-Protein Kaise Banayein' : '2. Upgrading Daal-Roti-Chawal for Muscle & Glow',
      timing: h ? 'Har Main Meal' : 'Every Main Meal',
      description: h
        ? 'Ghar ke daal-roti-chawal me carbs aur fiber acche hote hain, par protein ~12-15g hi milta hai. Har meal me 1 cheez zaroor jodein: Paneer (80–100g) / Soya Chunks / Dahi / Boiled Eggs / Bhuna Chana / Sattu.'
        : 'Standard Daal-Roti-Chawal is great for clean energy, but only gives ~12-15g protein per plate. Pair every meal with Paneer, Soya Chunks, Curd, Eggs, or Roasted Chana to hit 90g+ daily protein.',
    },
    {
      id: 'rec-3',
      title: h ? '3. Healthy & Fresh Dikhne ka 3-Step Formula' : '3. Looking Fresh & Healthy on Rotational Shifts',
      timing: h ? 'Rozana' : 'Daily Habit',
      description: h
        ? 'Face par glow aur lean look 3 cheezon se aata hai: (a) 3.5L Paani + 1 glass Nimbu Paani, (b) Khaane se pehle 1 katori kachha Salad (Kheera, Gajar, Chukandar), (c) Raat ki chai/coffee aur bahar ke maida/fried snacks band.'
        : 'Looking vibrant on shift work comes down to: (a) 3.5L hydration + 1 glass lemon water, (b) raw cucumber/carrot/beet salad before meals for micronutrients, and (c) cutting late-shift fried snacks & excess sugar.',
    },
    {
      id: 'rec-4',
      title: h ? '4. Post-Duty Gym me "Less is More"' : '4. Post-Duty Gym Fatigue Rule',
      timing: '45–50 min max',
      description: h
        ? 'Aap 9 ghante duty karke gym ja rahe hain, isliye 90 minute gym nahi karna hai. 45–50 minute me 4–5 compound/machine exercises karein. Night shift ke 2 hafton me heavy squats/deadlifts ki jagah Leg Press aur Chest-Supported Rows use karein.'
        : 'Since you train after a 9-hour shift, cap workouts at 45–50 minutes. During Night Shift weeks, swap taxing axial barbell lifts for Leg Press and Chest-Supported Rows to safeguard recovery.',
    },
  ];
}

export function getTransitionPlaybook(lang: Language): TransitionStep[] {
  const h = lang === 'hinglish';
  return [
    {
      phase: h ? 'Week 1 & 2 · Day Shift Mode' : 'Week 1 & 2 · Day Shift Mode',
      title: h ? 'Strength Push & 5-Day Gym Rhythm' : 'Strength Progression & 5-Day Rhythm',
      plan: h
        ? [
            'Body naturally subah active hoti hai, isliye Day Shift ke 2 hafton me thoda heavy weight (RPE 8) push kar sakte hain.',
            '4–5 din gym + 2 din rest/walk rakhein.',
            'Subah 10 min sunlight aur shaam ko duty ke turant baad 50 min gym fix rakhein.',
          ]
        : [
            'Your natural circadian rhythm is aligned, making these 2 weeks ideal for progressive overload (RPE 8).',
            'Aim for 4–5 focused post-duty sessions and 2 recovery days.',
            'Get 10 mins morning sunlight and keep caffeine cutoff 6 hours before bed.',
          ],
    },
    {
      phase: h ? 'Weekend Swap · Day → Night' : 'Weekend Swap · Day → Night',
      title: h ? 'Saturday Late Sleep + Sunday 3-Hr Nap' : 'Saturday Delay + Sunday Anchor Nap',
      plan: h
        ? [
            'Saturday night ko 1:30 AM – 9:30 AM tak soyein (body ko aage shift karne ke liye).',
            'Sunday ko gym skip karein — sirf light Daal-Chawal-Chaas khayein.',
            'Sunday dopahar 2:30 PM – 5:30 PM (3 hrs) power nap lein aur phir Night Duty start karein.',
          ]
        : [
            'On Saturday night, delay sleep to 1:30 AM – 9:30 AM.',
            'Skip heavy training on Sunday; eat light Daal-Chawal and stay hydrated.',
            'Take a 3-hour pre-shift nap (2:30 PM – 5:30 PM) before starting Sunday/Monday night shift.',
          ],
    },
    {
      phase: h ? 'Week 3 & 4 · Night Shift Mode' : 'Week 3 & 4 · Night Shift Mode',
      title: h ? 'Recovery-First 4-Day Maintenance Split' : 'Recovery-First 4-Day Split',
      plan: h
        ? [
            'Night shift me sirf 4 din gym jayein (Mon, Tue, Thu, Fri) aur 3 din poora rest rakhein.',
            'Duty ke aakhri 3.5 ghante pehle chai/coffee band (e.g. 2:00 AM cutoff), aur gym ke baad pre-workout mat lein.',
            'Subah ghar aake light Daal-Roti-Paneer/Eggs khayein aur blackout room me 7.5 hrs soyein.',
          ]
        : [
            'Drop gym frequency to 4 days/week (Mon, Tue, Thu, Fri) with 3 full rest days.',
            'Enforce a strict caffeine cutoff ~3.5 hours before shift ends (no pre-workout after duty).',
            'Eat a light, digestible home meal post-gym and sleep 7.5 hours in a dark, cool room.',
          ],
    },
    {
      phase: h ? 'Weekend Swap · Night → Day' : 'Weekend Swap · Night → Day',
      title: h ? 'Short Morning Nap + Night Reset' : 'Short Morning Anchor Nap + Night Reset',
      plan: h
        ? [
            'Last night duty ke baad subah sirf 3.5–4 ghante soyein (9:00 AM – 1:00 PM).',
            'Uthne ke baad dhoop me 15 min baithein aur shaam ko 30 min walk karein.',
            'Raat 10:30 PM tak so jayein — Monday subah Day Shift ke liye neend bilkul set ho jayegi.',
          ]
        : [
            'After your last night duty, sleep only 3.5–4 hours in the morning (9:00 AM – 1:00 PM).',
            'Get bright afternoon daylight and take a 30-min evening walk to build sleep pressure.',
            'Go to sleep by 10:30 PM to lock back into Day Shift timing.',
          ],
    },
  ];
}
