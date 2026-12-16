import type { Difficulty, Locale } from '../../shared/types'

export type ContentLocale = Locale

export type LocalizedText = { fr: string; ar: string }

export const exerciseNames: Record<string, LocalizedText> = {
  'ex-push-up': { fr: 'Pompes', ar: 'ضغطات' },
  'ex-incline-push-up': { fr: 'Pompes inclinées', ar: 'ضغطات مائلة' },
  'ex-diamond-push-up': { fr: 'Pompes diamant', ar: 'ضغطات ماسة' },
  'ex-archer-push-up': { fr: 'Pompes archer', ar: 'ضغطات آرتشر' },
  'ex-pseudo-planche-push-up': { fr: 'Pompes pseudo planche', ar: 'ضغطات شبه بلانش' },
  'ex-pike-push-up': { fr: 'Pompes en pike', ar: 'ضغطات بايك' },
  'ex-dip': { fr: 'Dips aux barres parallèles', ar: 'غطسات على قضبان' },
  'ex-weighted-dip': { fr: 'Dip lesté', ar: 'غطسات بأثقال' },
  'ex-dead-hang': { fr: 'Suspension passive', ar: 'تعليق ميت' },
  'ex-scapular-pull-up': { fr: 'Traction scapulaire', ar: 'عقلات كتفية' },
  'ex-australian-row': { fr: 'Rowing australien', ar: 'تجديف أسترالي' },
  'ex-negative-pull-up': { fr: 'Traction négative', ar: 'عقلات سلبية' },
  'ex-pull-up': { fr: 'Traction', ar: 'عقلات' },
  'ex-chin-up': { fr: 'Traction supination', ar: 'عقلات قبضة سفلية' },
  'ex-weighted-pull-up': { fr: 'Traction lestée', ar: 'عقلات بأثقال' },
  'ex-muscle-up': { fr: 'Muscle-up', ar: 'ماسل-أب' },
  'ex-hollow-body-hold': { fr: 'Hollow body', ar: 'ثبات hollow body' },
  'ex-l-sit': { fr: 'L-Sit', ar: 'جلوس L' },
  'ex-hanging-knee-raise': { fr: 'Montée de genoux suspendue', ar: 'رفع ركب معلق' },
  'ex-toes-to-bar': { fr: 'Orteils à la barre', ar: 'أصابع إلى البار' },
  'ex-dragon-flag': { fr: 'Dragon flag', ar: 'علم التنين' },
  'ex-tuck-planche': { fr: 'Planche regroupée', ar: 'بلانش مطوي' },
  'ex-straddle-planche': { fr: 'Planche écartée', ar: 'بلانش مفتوح' },
  'ex-tuck-front-lever': { fr: 'Front lever regroupé', ar: 'فرونت ليفر مطوي' },
  'ex-advanced-tuck-front-lever': { fr: 'Front lever regroupé avancé', ar: 'فرونت ليفر مطوي متقدم' },
  'ex-back-lever': { fr: 'Back lever', ar: 'باك ليفر' },
  'ex-wall-handstand': { fr: 'Équilibre au mur', ar: 'وقوف على اليدين على الحائط' },
  'ex-freestanding-handstand': { fr: 'Équilibre libre', ar: 'وقوف على اليدين حر' },
  'ex-wall-walk': { fr: 'Marche au mur', ar: 'مشي على الحائط' },
  'ex-handstand-push-up': { fr: 'Pompes en équilibre', ar: 'ضغطات على اليدين' },
  'ex-pistol-squat': { fr: 'Squat pistolet', ar: 'سكوات مسدس' },
  'ex-shrimp-squat': { fr: 'Shrimp squat', ar: 'سكوات جمبري' },
  'ex-nordic-curl': { fr: 'Nordic curl', ar: 'كيرل نورديك' },
  'ex-wrist-prep': { fr: 'Préparation des poignets', ar: 'تهيئة الرسغين' },
  'ex-shoulder-dislocate': { fr: 'Désarticulations d’épaule', ar: 'فك الكتف' },
  'ex-german-hang': { fr: 'German hang', ar: 'تعليق ألماني' },
  'ex-ring-push-up': { fr: 'Pompes aux anneaux', ar: 'ضغطات على الحلقات' },
  'ex-planche-lean': { fr: 'Inclinaison de planche', ar: 'إمالة بلانش' },
  'ex-advanced-tuck-planche': { fr: 'Planche regroupée avancée', ar: 'بلانش مطوي متقدم' },
  'ex-tuck-planche-push-up': { fr: 'Pompe planche regroupée', ar: 'ضغطات بلانش مطوي' },
  'ex-straddle-front-lever': { fr: 'Front lever écarté', ar: 'فرونت ليفر مفتوح' },
  'ex-front-lever': { fr: 'Front lever', ar: 'فرونت ليفر' },
  'ex-front-lever-raises': { fr: 'Montées en front lever', ar: 'رفعات فرونت ليفر' },
  'ex-explosive-pull-up': { fr: 'Traction explosive', ar: 'عقلات انفجارية' },
  'ex-muscle-up-drill': { fr: 'Exercice de transition muscle-up', ar: 'تدريب انتقال ماسل-أب' },
  'ex-straight-bar-dip': { fr: 'Dip à la barre fixe', ar: 'غطسات على بار مستقيم' },
  'ex-false-grip-row': { fr: 'Rowing en false grip', ar: 'تجديف قبضة كاذبة' },
  'ex-band-muscle-up': { fr: 'Muscle-up assisté par élastique', ar: 'ماسل-أب بمساعدة شريط' },
  'ex-band-pull-up': { fr: 'Traction assistée par élastique', ar: 'عقلات بمساعدة شريط' },
  'ex-freestanding-handstand-walk': { fr: 'Marche en équilibre', ar: 'مشي على اليدين' },
  'ex-ring-row': { fr: 'Rowing aux anneaux', ar: 'تجديف على الحلقات' },
  'ex-ring-dip': { fr: 'Dip aux anneaux', ar: 'غطسات على الحلقات' },
  'ex-ring-muscle-up': { fr: 'Muscle-up aux anneaux', ar: 'ماسل-أب على الحلقات' },
  'ex-ring-handstand-push-up': { fr: 'Pompe en équilibre aux anneaux', ar: 'ضغطات على اليدين على الحلقات' },
  'ex-korean-dip': { fr: 'Dip coréen', ar: 'غطسات كورية' },
  'ex-russian-dip': { fr: 'Dip russe', ar: 'غطسات روسية' },
  'ex-straddle-planche-push-up': { fr: 'Pompe planche écartée', ar: 'ضغطات بلانش مفتوح' },
  'ex-handstand-hold-on-parallettes': { fr: 'Équilibre sur parallettes', ar: 'ثبات على اليدين على متوازيات' },
  'ex-pike-handstand-push-up': { fr: 'Pompe en pike équilibre', ar: 'ضغطات بايك على اليدين' },
  'ex-box-handstand-push-up': { fr: 'Pompe en équilibre sur box', ar: 'ضغطات على اليدين على صندوق' },
  'ex-front-lever-pull-up-tuck': { fr: 'Traction front lever regroupé', ar: 'عقلات فرونت ليفر (مطوي)' },
  'ex-front-lever-rows-tuck': { fr: 'Rowing front lever regroupé', ar: 'تجديف فرونت ليفر (مطوي)' },
  'ex-weighted-muscle-up': { fr: 'Muscle-up lesté', ar: 'ماسل-أب بأثقال' },
  'ex-dead-hang-one-arm-assisted': { fr: 'Suspension à un bras assistée', ar: 'تعليق بيد واحدة (بمساعدة)' },
  'ex-active-hang': { fr: 'Suspension active', ar: 'تعليق نشط' },
  'ex-explosive-muscle-up': { fr: 'Muscle-up explosif', ar: 'ماسل-أب انفجاري' },
  'ex-vertical-row': { fr: 'Rowing vertical', ar: 'تجديف عمودي' },
  'ex-bodyweight-squat': { fr: 'Squat au poids du corps', ar: 'سكوات وزن الجسم' },
  'ex-cossack-squat': { fr: 'Squat cosaque', ar: 'سكوات قوزاق' },
  'ex-split-squat': { fr: 'Fente avant', ar: 'سكوات منقسم' },
  'ex-bulgarian-split-squat': { fr: 'Fente bulgare', ar: 'سكوات بلغاري' },
  'ex-glute-bridge': { fr: 'Pont fessier', ar: 'جسر الأرداف' },
  'ex-back-extension': { fr: 'Extension du dos', ar: 'تمديد الظهر' },
  'ex-reverse-hyper': { fr: 'Reverse hyper', ar: 'هايبر عكسي' },
  'ex-hollow-body-rock': { fr: 'Hollow body rocking', ar: 'تأرجح hollow body' },
  'ex-side-plank': { fr: 'Planche latérale', ar: 'لوح جانبي' },
  'ex-v-up': { fr: 'V-Up', ar: 'V-Up' },
  'ex-windshield-wipers': { fr: 'Essuie-glaces', ar: 'ماسحات الزجاج' },
  'ex-compression-drill': { fr: 'Exercice de compression', ar: 'تدريب الضغط' },
  'ex-pancake-stretch': { fr: 'Étirement pancake', ar: 'تمدد بانكيك' },
  'ex-pike-compression': { fr: 'Compression en pike', ar: 'ضغط بايك' },
  'ex-wrist-rocks': { fr: 'Mobilisation des poignets', ar: 'تأرجح الرسغين' },
}

export const programNames: Record<string, LocalizedText> = {
  'pr-first-pull-up': { fr: 'Première traction', ar: 'أول عقلة' },
  'pr-handstand-basics': { fr: 'Bases de l’équilibre', ar: 'أساسيات الوقوف على اليدين' },
  'pr-mobility-reset': { fr: 'Remise en mobilité', ar: 'إعادة ضبط الحركة' },
  'pr-beginner-full-body': { fr: 'Corps entier débutant', ar: 'جسم كامل للمبتدئين' },
  'pr-foundation-strength': { fr: 'Force fondamentale', ar: 'قوة أساسية' },
  'pr-handstand-mastery': { fr: 'Maîtrise de l’équilibre', ar: 'إتقان الوقوف على اليدين' },
  'pr-front-lever-blueprint': { fr: 'Plan front lever', ar: 'خطة فرونت ليفر' },
  'pr-weighted-pull-up': { fr: 'Protocole traction lestée', ar: 'بروتوكول العقلة بأثقال' },
  'pr-muscle-up-transition': { fr: 'Transition muscle-up', ar: 'انتقال ماسل-أب' },
  'pr-planche-roadmap': { fr: 'Feuille de route planche', ar: 'خارطة بلانش' },
  'pr-statics-intensive': { fr: 'Statiques intensifs', ar: 'ثابتات مكثفة' },
  'pr-streetlifting-prep': { fr: 'Préparation streetlifting', ar: 'تحضير ستريت ليفتينغ' },
  'pr-ring-strength-foundations': { fr: 'Bases force aux anneaux', ar: 'أساسيات القوة على الحلقات' },
  'pr-core-compression-builder': { fr: 'Gainage et compression', ar: 'بناء الضغط والمركز' },
  'pr-lower-body-calisthenics': { fr: 'Bas du corps calisthenics', ar: 'جسم سفلي كاليستينكس' },
  'pr-mobility-recovery-reset': { fr: 'Mobilité et récupération', ar: 'حركة وتعافٍ' },
}

export const categoryNames: Record<string, LocalizedText> = {
  Push: { fr: 'Poussée', ar: 'ضغط' },
  Pull: { fr: 'Traction', ar: 'سحب' },
  Core: { fr: 'Centre du corps', ar: 'مركز الجسم' },
  Statics: { fr: 'Statiques', ar: 'ثابتات' },
  Handstand: { fr: 'Équilibre', ar: 'وقوف على اليدين' },
  Legs: { fr: 'Jambes', ar: 'أرجل' },
  Mobility: { fr: 'Mobilité', ar: 'حركة' },
  Beginner: { fr: 'Débutant', ar: 'مبتدئ' },
  Strength: { fr: 'Force', ar: 'قوة' },
  Skills: { fr: 'Habiletés', ar: 'مهارات' },
  Conditioning: { fr: 'Conditionnement', ar: 'تكييف' },
}

export const difficultyLabels: Record<Difficulty, LocalizedText> = {
  Beginner: { fr: 'Débutant', ar: 'مبتدئ' },
  Intermediate: { fr: 'Intermédiaire', ar: 'متوسط' },
  Advanced: { fr: 'Avancé', ar: 'متقدم' },
}

export const muscleNames: Record<string, LocalizedText> = {
  Abs: { fr: 'Abdos', ar: 'بطن' },
  Adductors: { fr: 'Adducteurs', ar: 'مقربات' },
  Biceps: { fr: 'Biceps', ar: 'بايسبس' },
  'Biceps tendon': { fr: 'Tendon du biceps', ar: 'وتر البايسبس' },
  Calves: { fr: 'Mollets', ar: 'بطة الساق' },
  Chest: { fr: 'Pectoraux', ar: 'صدر' },
  Core: { fr: 'Sangle abdominale', ar: 'مركز الجسم' },
  Forearms: { fr: 'Avant-bras', ar: 'ساعدان' },
  'Front delts': { fr: 'Deltoïdes antérieurs', ar: 'أكتاف أمامية' },
  Glutes: { fr: 'Fessiers', ar: 'أرداف' },
  Grip: { fr: 'Prise', ar: 'قبضة' },
  Hamstrings: { fr: 'Ischio-jambiers', ar: 'أوتار الركبة' },
  'Hip flexors': { fr: 'Fléchisseurs de hanche', ar: 'ثني الورك' },
  Hips: { fr: 'Hanches', ar: 'ورك' },
  'Knee stabilizers': { fr: 'Stabilisateurs du genou', ar: 'مثبتات الركبة' },
  Lats: { fr: 'Grands dorsaux', ar: 'ظهر عريض' },
  'Lower back': { fr: 'Lombaires', ar: 'أسفل الظهر' },
  'Lower traps': { fr: 'Trapèzes inférieurs', ar: 'شبه منحرف سفلي' },
  'Mid back': { fr: 'Dos moyen', ar: 'وسط الظهر' },
  Obliques: { fr: 'Obliques', ar: 'مائلة' },
  Quads: { fr: 'Quadriceps', ar: 'رباعية' },
  'Rear delts': { fr: 'Deltoïdes postérieurs', ar: 'أكتاف خلفية' },
  'Rectus abdominis': { fr: 'Droit abdominal', ar: 'مستقيم البطن' },
  Rhomboids: { fr: 'Rhomboïdes', ar: 'معينية' },
  Serratus: { fr: 'Dentelé', ar: 'منشارية' },
  Shoulders: { fr: 'Épaules', ar: 'أكتاف' },
  Triceps: { fr: 'Triceps', ar: 'ترايسبس' },
  'Upper back': { fr: 'Haut du dos', ar: 'أعلى الظهر' },
  'Upper chest': { fr: 'Haut de la poitrine', ar: 'أعلى الصدر' },
  Wrists: { fr: 'Poignets', ar: 'رسغان' },
}

export function contentName(
  kind: 'exercise' | 'program',
  item: { id?: string; slug?: string; name?: string; title?: string },
  locale: Locale,
): string {
  if (locale === 'en') return kind === 'exercise' ? item.name ?? '' : item.title ?? ''
  const map = kind === 'exercise' ? exerciseNames : programNames
  const key = item.id ?? item.slug ?? ''
  const entry = map[key] ?? (item.slug ? map[item.slug] : undefined)
  if (entry && (locale === 'fr' || locale === 'ar')) return entry[locale]
  return kind === 'exercise' ? item.name ?? '' : item.title ?? ''
}

export function contentCategory(name: string, locale: Locale): string {
  if (locale === 'en') return name
  const entry = categoryNames[name]
  return entry ? entry[locale] : name
}

export function contentDifficulty(difficulty: Difficulty, locale: Locale): string {
  if (locale === 'en') return difficulty
  const entry = difficultyLabels[difficulty]
  return entry ? entry[locale] : difficulty
}

export function contentMuscle(muscle: string, locale: Locale): string {
  if (locale === 'en') return muscle
  const entry = muscleNames[muscle]
  return entry ? entry[locale] : muscle
}
