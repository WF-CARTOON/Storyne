import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

type Who = "salem" | "noura" | "barghi" | "jad" | "man" | "woman" | "narr";
type Pose = "idle" | "walk" | "cheer" | "sad" | "point" | "push" | "hold" | "think" | "off";
type Bg = "village" | "night" | "workshop" | "road" | "valley" | "tower" | "cave" | "mountain" | "spring";
type Actor = { c: Exclude<Who, "narr">; x: number; y?: number; to?: number; ty?: number; at?: [number, number]; pose?: Pose; end?: Pose; dir?: 1 | -1 };
type Prop = { k: string; x: number; y: number; tx?: number; ty?: number; from?: number; v?: number; at?: [number, number] };
type Shot = { bg: Bg; actors?: Actor[]; props?: Prop[]; lines: [Who, string][]; sfx?: [number, string][]; shake?: [number, number]; dark?: number; light?: [number, number]; zoom?: [number, number, number, number]; lead?: number };
type Episode = { title: string; brief: string; shots: Shot[] };

const W = 960;
const H = 540;
const GY = 450;

const NAMES: Record<Who, string> = { salem: "سالم", noura: "نورة", barghi: "برغي", jad: "الجد منصور", man: "أبو حمد", woman: "أم سعد", narr: "الراوي" };
const COLORS: Record<Who, string> = { salem: "#4fc3f7", noura: "#f48fb1", barghi: "#ffd54f", jad: "#c5e1a5", man: "#ffab91", woman: "#ce93d8", narr: "#ffffff" };

const EPISODES: Episode[] = [
  {
    title: "اليوم الذي سكت فيه الماء",
    brief: "تجف بئر القرية فجأة، ويعثر سالم على رجل آلي قديم.",
    shots: [
      { bg: "village", props: [{ k: "well", x: 520, y: GY, v: 1 }], actors: [{ c: "salem", x: -60, to: 330, at: [0, 0.4], pose: "walk", end: "idle" }], lines: [["narr", "في قرية صغيرة بين الجبال، كان الناس يشربون من بئر واحدة."], ["narr", "وكان سالم يملأ منها دلوه كل صباح."]] },
      { bg: "village", zoom: [520, 380, 1.25, 1.45], props: [{ k: "well", x: 520, y: GY, from: 1, v: 0, at: [0.05, 0.5] }], actors: [{ c: "salem", x: 400, pose: "point" }, { c: "noura", x: 800, to: 650, at: [0.3, 0.6], pose: "walk", end: "idle", dir: -1 }], sfx: [[0.05, "drain"]], lines: [["salem", "نورة! تعالي بسرعة... الماء ينزل!"], ["noura", "البئر جافة! ماذا سيشرب الناس؟"], ["salem", "لنسأل جدي، فهو يعرف قصة هذه البئر."]] },
      { bg: "workshop", actors: [{ c: "jad", x: 260, pose: "think" }, { c: "salem", x: 520, dir: -1 }, { c: "noura", x: 640, dir: -1 }], lines: [["jad", "ماء بئرنا يأتي من عين بعيدة في أعلى الجبل."], ["jad", "ولا بد أن شيئاً سدّ طريقه."], ["noura", "إذن نذهب ونفتح له الطريق!"], ["jad", "ركبتاي لا تقويان على المسير... لكن عندي من يساعدكم."]] },
      { bg: "workshop", props: [{ k: "dust", x: 650, y: 390, from: 0, v: 1, at: [0.15, 0.45] }], actors: [{ c: "barghi", x: 650, pose: "off", end: "idle", at: [0.35, 0.36], dir: -1 }, { c: "salem", x: 450, pose: "push", end: "cheer", at: [0.35, 0.4] }, { c: "noura", x: 280 }], sfx: [[0.15, "creak"], [0.35, "boot"]], lead: 2.5, lines: [["barghi", "بييب... بدأ التشغيل. أنا برغي، آلة صنعها جدكم للمساعدة."], ["salem", "ما شاء الله! إنه يشتغل!"], ["barghi", "تحذير: بطاريتي قديمة. أشحنها بضوء الشمس."]] },
      { bg: "workshop", zoom: [480, 360, 1.15, 1.35], props: [{ k: "map", x: 480, y: 240, from: 0, v: 0.5, at: [0.05, 0.25] }], actors: [{ c: "jad", x: 270, pose: "hold" }, { c: "salem", x: 620, dir: -1 }, { c: "barghi", x: 740, dir: -1 }], sfx: [[0.05, "paper"]], lines: [["jad", "هذا نصف خريطة الطريق إلى العين."], ["salem", "وأين النصف الآخر؟"], ["jad", "في البرج القديم، خلف وادي الرياح."]] },
      { bg: "night", props: [{ k: "well", x: 760, y: GY, v: 0 }], actors: [{ c: "salem", x: 300 }, { c: "noura", x: 400 }, { c: "barghi", x: 500, dir: -1 }], lines: [["noura", "هل تظن أننا سنقدر يا سالم؟"], ["salem", "نتوكل على الله، ونبدأ مع الفجر."], ["narr", "لكن وادي الرياح لم يكن ينتظرهم بجسر سليم..."]] }
    ]
  },
  {
    title: "وادي الرياح",
    brief: "الجسر مقطوع، والطريق الوحيد يحتاج إلى فكرة ذكية.",
    shots: [
      { bg: "road", actors: [{ c: "salem", x: -80, to: 520, pose: "walk", end: "idle" }, { c: "noura", x: -180, to: 400, pose: "walk", end: "idle" }, { c: "barghi", x: -280, to: 280, pose: "walk", end: "idle" }], lines: [["narr", "مع الفجر انطلق سالم ونورة وبرغي."], ["noura", "أحضرت معي طائرتي الورقية، ربما نلعب في الطريق."], ["salem", "نلعب؟ والقرية تنتظر الماء!"]] },
      { bg: "valley", props: [{ k: "broken", x: 480, y: GY }], actors: [{ c: "salem", x: 120, to: 245, at: [0, 0.2], pose: "walk", end: "sad" }, { c: "noura", x: 150 }, { c: "barghi", x: 70 }], sfx: [[0.2, "creak"], [0.3, "crack"]], lines: [["salem", "لا... الجسر مقطوع!"], ["barghi", "بييب. عرض الوادي كبير. القفز: فكرة سيئة جداً."], ["salem", "إذن نرجع... انتهى الأمر."], ["noura", "انتظر. الرياح هنا قوية... وطائرتي معي!"]] },
      { bg: "valley", props: [{ k: "broken", x: 480, y: GY }, { k: "kite", x: 300, y: 380, tx: 790, ty: 190, at: [0.1, 0.6] }], actors: [{ c: "noura", x: 240, pose: "hold" }, { c: "salem", x: 150, pose: "think", end: "cheer", at: [0.65, 0.66] }, { c: "barghi", x: 70 }], sfx: [[0.1, "whoosh"], [0.35, "whoosh"], [0.6, "thud"]], lead: 1.5, lines: [["noura", "الخيط الرفيع يعبر أولاً، ثم نسحب به الحبل الغليظ."], ["barghi", "الحساب: الفكرة ممتازة."], ["salem", "علقت بالعمود! أحسنتِ يا نورة!"]] },
      { bg: "valley", props: [{ k: "broken", x: 480, y: GY }, { k: "rope", x: 280, y: 400, tx: 690, ty: 400 }], actors: [{ c: "barghi", x: 300, y: 400, to: 720, ty: 400, at: [0.1, 0.75], pose: "walk", end: "cheer" }, { c: "salem", x: 220, pose: "hold" }, { c: "noura", x: 130, pose: "hold" }], sfx: [[0.15, "creak"], [0.4, "whoosh"], [0.55, "creak"]], lines: [["barghi", "أنا أخف منكم. سأعبر وأربط الحبل جيداً."], ["noura", "تمسّك يا برغي! الريح تشتد!"], ["barghi", "بييب بييب... وصلت. اعبروا بحذر."]] },
      { bg: "tower", props: [{ k: "map", x: 480, y: 220, from: 0, v: 1, at: [0.4, 0.65] }, { k: "chest", x: 600, y: GY, from: 0, v: 1, at: [0.25, 0.35] }], actors: [{ c: "salem", x: 500, pose: "push", end: "cheer", at: [0.4, 0.41] }, { c: "noura", x: 320 }, { c: "barghi", x: 750, dir: -1 }], sfx: [[0.25, "creak"], [0.45, "paper"]], lines: [["salem", "هذا هو البرج القديم... وهنا صندوق!"], ["noura", "النصف الثاني من الخريطة!"], ["barghi", "تحليل الخريطة: الطريق يمر من داخل الكهف المظلم."]] },
      { bg: "night", props: [{ k: "cavemouth", x: 760, y: GY }], actors: [{ c: "salem", x: 260 }, { c: "noura", x: 360, pose: "think" }, { c: "barghi", x: 480 }], lines: [["noura", "كهف مظلم؟ وليس معنا فانوس."], ["barghi", "عندي مصباح... لكنه يأكل بطاريتي بسرعة."], ["salem", "ننام الليلة، وندخله في الصباح."]] }
    ]
  },
  {
    title: "الكهف المظلم",
    brief: "مصباح برغي يضيء الطريق، لكن بطاريته توشك أن تنفد.",
    shots: [
      { bg: "mountain", props: [{ k: "cavemouth", x: 720, y: GY }], actors: [{ c: "salem", x: 100, to: 600, pose: "walk" }, { c: "noura", x: 0, to: 500, pose: "walk" }, { c: "barghi", x: 200, to: 700, pose: "walk" }], lines: [["narr", "في الصباح وقف الثلاثة أمام الكهف."], ["salem", "ابقوا قريبين من بعضكم."]] },
      { bg: "cave", dark: 0.82, light: [200, 130], actors: [{ c: "barghi", x: 200, to: 640, pose: "walk" }, { c: "salem", x: 110, to: 550, pose: "walk" }, { c: "noura", x: 20, to: 460, pose: "walk" }], sfx: [[0.2, "drip"], [0.5, "drip"], [0.8, "drip"]], lines: [["noura", "اسمعوا... قطرات ماء!"], ["salem", "هذا يعني أننا نقترب من العين."], ["barghi", "البطارية: عشرون من المئة."]] },
      { bg: "cave", dark: 0.85, light: [180, 75], shake: [0.2, 0.4], props: [{ k: "falling", x: 250, y: 60, from: 0, v: 1, at: [0.2, 0.45] }], actors: [{ c: "salem", x: 520, pose: "idle", dir: -1 }, { c: "noura", x: 430, dir: -1 }, { c: "barghi", x: 650, pose: "idle", end: "off", at: [0.75, 0.76], dir: -1 }], sfx: [[0.2, "rumble"], [0.4, "thud"], [0.75, "down"]], lead: 2, lines: [["salem", "صخور تسقط خلفنا! انتبهوا!"], ["barghi", "البطارية: خمسة من المئة... لا تتوقفوا من... أجلي..."], ["noura", "برغي! برغي، رد علينا!"]] },
      { bg: "cave", dark: 0.7, light: [130, 130], props: [{ k: "beam", x: 700, y: 0 }], actors: [{ c: "salem", x: 420, pose: "sad", end: "think", at: [0.4, 0.41] }, { c: "noura", x: 300, pose: "sad" }, { c: "barghi", x: 520, pose: "off" }], lines: [["salem", "لن أتركه هنا. لقد أضاء لنا حتى آخر قوته."], ["noura", "انظر! ضوء ينزل من شق في السقف."], ["salem", "قال إنه يشحن بالشمس... لكن الضوء بعيد عنه."], ["noura", "معي مرآة صغيرة!"]] },
      { bg: "cave", dark: 0.5, light: [160, 260], props: [{ k: "beam", x: 700, y: 0 }, { k: "reflect", x: 700, y: 400, tx: 520, ty: 395, from: 0, v: 1, at: [0.15, 0.4] }], actors: [{ c: "noura", x: 735, pose: "hold", dir: -1 }, { c: "salem", x: 370, pose: "think", end: "cheer", at: [0.7, 0.71] }, { c: "barghi", x: 520, pose: "off", end: "cheer", at: [0.65, 0.66] }], sfx: [[0.4, "charge"], [0.65, "boot"]], lead: 2, lines: [["salem", "قليلاً إلى اليسار... نعم! هنا!"], ["narr", "ارتد شعاع الشمس عن المرآة إلى لوح برغي."], ["barghi", "بييب! عاد الشحن. شكراً لأنكم لم تتركوني."], ["salem", "الأصحاب لا يتركون بعضهم."]] },
      { bg: "mountain", props: [{ k: "cavemouth", x: 140, y: GY }, { k: "dam", x: 780, y: GY, v: 1 }], actors: [{ c: "salem", x: 150, to: 400, at: [0, 0.4], pose: "walk", end: "point" }, { c: "noura", x: 100, to: 300, at: [0, 0.4], pose: "walk", end: "idle" }, { c: "barghi", x: 60, to: 200, at: [0, 0.4], pose: "walk", end: "idle" }], lines: [["noura", "خرجنا! الحمد لله."], ["salem", "انظروا هناك... ما هذا الجبل من الصخور؟"], ["barghi", "هذا هو مكان العين."]] }
    ]
  },
  {
    title: "الصخرة الكبيرة",
    brief: "وجدوا سبب انقطاع الماء، لكنه أكبر من قوتهم.",
    shots: [
      { bg: "spring", props: [{ k: "dam", x: 680, y: GY, v: 1 }], actors: [{ c: "salem", x: 60, to: 450, at: [0, 0.35], pose: "walk", end: "idle" }, { c: "noura", x: -30, to: 340, at: [0, 0.35], pose: "walk", end: "idle" }, { c: "barghi", x: -120, to: 230, at: [0, 0.35], pose: "walk", end: "idle" }], sfx: [[0.5, "drip"], [0.8, "drip"]], lines: [["narr", "انهيار صخري سدّ مجرى العين تماماً."], ["noura", "الماء محبوس خلف هذه الصخور."], ["salem", "سنزيحها الآن. أنا أقوى مما تظنون!"]] },
      { bg: "spring", props: [{ k: "dam", x: 680, y: GY, v: 1 }], actors: [{ c: "salem", x: 560, pose: "push", end: "sad", at: [0.55, 0.56] }, { c: "barghi", x: 500, pose: "push", end: "idle", at: [0.55, 0.56] }, { c: "noura", x: 260, pose: "think" }], sfx: [[0.1, "thud"], [0.3, "thud"], [0.5, "creak"]], lines: [["salem", "هيّا... ادفع يا برغي!"], ["barghi", "القوة المطلوبة: أكثر من قوتنا بعشرين مرة."], ["noura", "سالم، توقف. ستؤذي نفسك."], ["salem", "لا! وعدت أهل القرية بالماء!"]] },
      { bg: "spring", shake: [0.1, 0.35], props: [{ k: "dam", x: 680, y: GY, v: 1 }, { k: "falling", x: 560, y: 80, from: 0, v: 1, at: [0.1, 0.35] }], actors: [{ c: "salem", x: 580, to: 400, at: [0.08, 0.22], pose: "push", end: "sad", dir: 1 }, { c: "noura", x: 270 }, { c: "barghi", x: 150 }], sfx: [[0.1, "rumble"], [0.33, "thud"]], lead: 2, lines: [["noura", "ابتعد!"], ["salem", "كدت أُصاب... أنتِ على حق."], ["salem", "لا أستطيع وحدي. نحتاج إلى أهل القرية."]] },
      { bg: "spring", props: [{ k: "dam", x: 760, y: GY, v: 1 }], actors: [{ c: "salem", x: 300, pose: "think" }, { c: "noura", x: 440 }, { c: "barghi", x: 570, dir: -1 }], lines: [["salem", "لو رجعنا مشياً سنحتاج يومين."], ["barghi", "القرية تُرى من قمة هذا الجبل."], ["noura", "الطائرة الورقية! نربط بها شال جدتي الأحمر."], ["salem", "سيعرفه جدي فوراً ويفهم أننا نحتاج المساعدة."]] },
      { bg: "mountain", props: [{ k: "kite", x: 380, y: 370, tx: 700, ty: 110, at: [0.05, 0.55] }, { k: "scarf", x: 380, y: 400, tx: 700, ty: 140, at: [0.05, 0.55] }], actors: [{ c: "noura", x: 320, pose: "hold" }, { c: "salem", x: 220, pose: "point" }, { c: "barghi", x: 130 }], sfx: [[0.05, "whoosh"], [0.3, "whoosh"], [0.6, "whoosh"]], lead: 1.5, lines: [["noura", "ارتفعي... ارتفعي أكثر!"], ["salem", "يا رب يراها أحد."]] },
      { bg: "village", props: [{ k: "well", x: 720, y: GY, v: 0 }, { k: "kite", x: 190, y: 90 }, { k: "scarf", x: 190, y: 118 }], actors: [{ c: "jad", x: 400, pose: "think", end: "point", at: [0.2, 0.21], dir: -1 }, { c: "man", x: 540, dir: -1 }, { c: "woman", x: 630, dir: -1 }], lines: [["jad", "ذاك الشال... إنه شال أم أبيكم!"], ["jad", "الأولاد وجدوا العين، ويحتاجون إلينا."], ["man", "هاتوا الحبال والعتلات، هيّا بنا!"]] }
    ]
  },
  {
    title: "يد واحدة لا تكفي",
    brief: "الحلقة الأخيرة: هل يعود الماء إلى القرية؟",
    shots: [
      { bg: "spring", props: [{ k: "dam", x: 680, y: GY, v: 1 }], actors: [{ c: "salem", x: 420, pose: "sad", end: "cheer", at: [0.45, 0.46], dir: -1 }, { c: "noura", x: 500, dir: -1 }, { c: "man", x: -60, to: 250, at: [0.15, 0.55], pose: "walk", end: "idle" }, { c: "woman", x: -150, to: 150, at: [0.15, 0.55], pose: "walk", end: "idle" }, { c: "jad", x: -240, to: 60, at: [0.15, 0.55], pose: "walk", end: "idle" }], lines: [["narr", "مضى يوم كامل من الانتظار..."], ["salem", "إنهم قادمون! أهل القرية كلهم!"], ["jad", "حملني الحمار نصف الطريق، ولم أكن لأتأخر عنكم."]] },
      { bg: "spring", props: [{ k: "dam", x: 680, y: GY, v: 1 }, { k: "map", x: 300, y: 170, v: 1 }], actors: [{ c: "man", x: 260, pose: "think" }, { c: "salem", x: 460, pose: "point" }, { c: "barghi", x: 540, dir: -1 }], lines: [["man", "الصخرة الكبيرة هي المشكلة. من أين نبدأ؟"], ["barghi", "تحليل: ضعوا العتلة تحت الجهة اليمنى."], ["salem", "ونربط الحبل بأعلاها، ونسحب معاً في وقت واحد."], ["man", "رأي سديد يا بني."]] },
      { bg: "spring", shake: [0.62, 0.8], props: [{ k: "dam", x: 680, y: GY, from: 1, v: 0, at: [0.6, 0.78] }, { k: "rope", x: 390, y: 395, tx: 660, ty: 330, from: 1, v: 0, at: [0.62, 0.63] }, { k: "water", x: 680, y: GY, from: 0, v: 1, at: [0.74, 0.95] }], actors: [{ c: "man", x: 370, pose: "push", end: "cheer", at: [0.8, 0.81] }, { c: "woman", x: 280, pose: "push", end: "cheer", at: [0.8, 0.81] }, { c: "salem", x: 190, pose: "push", end: "cheer", at: [0.8, 0.81] }, { c: "noura", x: 110, pose: "push", end: "cheer", at: [0.8, 0.81] }, { c: "barghi", x: 40, pose: "push", end: "cheer", at: [0.8, 0.81] }], sfx: [[0.1, "creak"], [0.3, "creak"], [0.5, "creak"], [0.6, "rumble"], [0.66, "crack"], [0.74, "splash"]], lines: [["man", "بسم الله... واحد... اثنان... اسحبوا!"], ["woman", "تحركت قليلاً! لا تتركوا الحبل!"], ["salem", "مرة أخرى! كلنا معاً!"], ["noura", "الماء! الماء يجري! الحمد لله!"]] },
      { bg: "village", props: [{ k: "well", x: 520, y: GY, from: 0, v: 1, at: [0.05, 0.45] }], actors: [{ c: "salem", x: 380, pose: "cheer" }, { c: "noura", x: 280, pose: "cheer" }, { c: "man", x: 660, dir: -1, pose: "cheer" }, { c: "woman", x: 750, dir: -1 }, { c: "barghi", x: 160 }], sfx: [[0.05, "splash"], [0.3, "splash"]], lines: [["woman", "امتلأت البئر من جديد. اللهم لك الحمد."], ["man", "ما كنا لنعرف مكان الخلل لولا هؤلاء الصغار."], ["salem", "وما كنا لنصلحه لولاكم."]] },
      { bg: "workshop", props: [{ k: "map", x: 480, y: 220, v: 1 }], actors: [{ c: "jad", x: 270, pose: "hold" }, { c: "salem", x: 590, dir: -1 }, { c: "noura", x: 690, dir: -1 }, { c: "barghi", x: 800, dir: -1 }], sfx: [[0.1, "paper"]], lines: [["jad", "هذه الخريطة صارت أمانة عندكم الآن."], ["jad", "ماذا تعلمتم من الطريق؟"], ["noura", "أن الفكرة الصغيرة قد تحل مشكلة كبيرة."], ["salem", "وأن طلب المساعدة ليس ضعفاً."], ["barghi", "وأنا تعلمت: اشحن البطارية قبل السفر."]] },
      { bg: "night", props: [{ k: "well", x: 480, y: GY, v: 1 }], actors: [{ c: "salem", x: 340, pose: "idle" }, { c: "noura", x: 620, dir: -1 }, { c: "barghi", x: 730, dir: -1 }], lines: [["narr", "وعاد صوت الماء يملأ القرية."], ["narr", "تمت الحكاية."]] }
    ]
  }
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, at?: [number, number]) => (at ? ease(clamp((p - at[0]) / Math.max(0.001, at[1] - at[0]))) : ease(clamp(p)));

const lineDur = (s: string) => Math.max(2.8, 1.4 + s.length * 0.085);
const shotLead = (s: Shot) => s.lead ?? 0.8;
const shotDur = (s: Shot) => shotLead(s) + s.lines.reduce((a, l) => a + lineDur(l[1]), 0) + 0.9;
const TITLE_TIME = 3;
const epDur = (e: Episode) => TITLE_TIME + e.shots.reduce((a, s) => a + shotDur(s), 0);

function locate(ep: Episode, time: number) {
  let t = time - TITLE_TIME;
  let i = 0;
  while (i < ep.shots.length - 1 && t >= shotDur(ep.shots[i])) {
    t -= shotDur(ep.shots[i]);
    i++;
  }
  const shot = ep.shots[i];
  const local = Math.max(0, t);
  let acc = shotLead(shot);
  let line = -1;
  for (let k = 0; k < shot.lines.length; k++) {
    const d = lineDur(shot.lines[k][1]);
    if (local >= acc && local < acc + d) line = k;
    acc += d;
  }
  if (local >= acc) line = shot.lines.length - 1;
  return { i, shot, local, p: clamp(local / shotDur(shot)), line };
}

class Sound {
  ctx: AudioContext | null = null;
  out: GainNode | null = null;
  noise: AudioBuffer | null = null;
  amb: { src: AudioBufferSourceNode; lfo: OscillatorNode; gain: GainNode } | null = null;
  ambKind = "";
  nextChirp = 0;
  muted = false;

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.8;
      this.out.connect(this.ctx.destination);
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    void this.ctx.resume();
  }

  mute(m: boolean) {
    this.muted = m;
    if (this.out) this.out.gain.value = m ? 0 : 0.8;
  }

  burst(type: BiquadFilterType, f0: number, f1: number, dur: number, vol: number, delay = 0) {
    const c = this.ctx;
    if (!c || !this.out || !this.noise) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    const fil = c.createBiquadFilter();
    const g = c.createGain();
    src.buffer = this.noise;
    src.loop = true;
    fil.type = type;
    fil.frequency.setValueAtTime(f0, t);
    fil.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.08, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(fil).connect(g).connect(this.out);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  tone(f0: number, f1: number, dur: number, vol: number, delay = 0, type: OscillatorType = "sine") {
    const c = this.ctx;
    if (!c || !this.out) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  play(name: string) {
    if (name === "step") this.burst("lowpass", 500, 150, 0.1, 0.12);
    if (name === "thud") { this.tone(110, 40, 0.35, 0.5); this.burst("lowpass", 400, 80, 0.3, 0.4); }
    if (name === "rumble") { this.burst("lowpass", 180, 60, 1.8, 0.9); this.tone(60, 35, 1.5, 0.25, 0, "triangle"); }
    if (name === "crack") for (let i = 0; i < 4; i++) this.burst("highpass", 1800, 900, 0.06, 0.35, i * 0.07);
    if (name === "creak") this.tone(140, 210, 0.5, 0.06, 0, "sawtooth");
    if (name === "whoosh") this.burst("bandpass", 250, 1600, 1.1, 0.5);
    if (name === "splash") { this.burst("bandpass", 2200, 500, 1.2, 0.5); for (let i = 0; i < 6; i++) this.tone(400 + Math.random() * 500, 900 + Math.random() * 500, 0.08, 0.07, 0.1 + i * 0.12); }
    if (name === "drain") { this.burst("bandpass", 1200, 150, 2.2, 0.35); this.tone(300, 70, 2, 0.08); }
    if (name === "drip") { this.tone(700, 1500, 0.09, 0.16); this.tone(650, 1300, 0.09, 0.05, 0.28); }
    if (name === "paper") for (let i = 0; i < 3; i++) this.burst("highpass", 3000, 2000, 0.1, 0.12, i * 0.12);
    if (name === "beep") { this.tone(900, 900, 0.07, 0.07, 0, "square"); this.tone(650, 650, 0.07, 0.07, 0.11, "square"); }
    if (name === "boot") this.tone(120, 900, 0.9, 0.09, 0, "square");
    if (name === "down") this.tone(600, 60, 1.2, 0.09, 0, "square");
    if (name === "charge") this.tone(200, 700, 1.6, 0.08, 0, "triangle");
  }

  ambient(kind: string) {
    const c = this.ctx;
    if (!c || !this.out || !this.noise || kind === this.ambKind) return;
    this.stopAmbient();
    this.ambKind = kind;
    const conf: Record<string, [number, number, number]> = { village: [500, 0.04, 0.15], road: [450, 0.07, 0.2], valley: [600, 0.28, 0.35], tower: [500, 0.15, 0.25], mountain: [550, 0.14, 0.2], spring: [700, 0.07, 0.3], night: [250, 0.05, 0.1], workshop: [200, 0.02, 0.1], cave: [180, 0.12, 0.08] };
    const [freq, vol, rate] = conf[kind] ?? conf.village;
    const src = c.createBufferSource();
    const fil = c.createBiquadFilter();
    const gain = c.createGain();
    const lfo = c.createOscillator();
    const depth = c.createGain();
    src.buffer = this.noise;
    src.loop = true;
    fil.type = "lowpass";
    fil.frequency.value = freq;
    gain.gain.value = vol;
    lfo.frequency.value = rate;
    depth.gain.value = freq * 0.5;
    lfo.connect(depth).connect(fil.frequency);
    src.connect(fil).connect(gain).connect(this.out);
    src.start();
    lfo.start();
    this.amb = { src, lfo, gain };
  }

  chirps(kind: string) {
    const c = this.ctx;
    if (!c || c.currentTime < this.nextChirp) return;
    this.nextChirp = c.currentTime + 1.5 + Math.random() * 3;
    if (kind === "village" || kind === "road") for (let i = 0; i < 3; i++) this.tone(2600 + Math.random() * 600, 3600, 0.07, 0.03, i * 0.11);
    if (kind === "night") for (let i = 0; i < 5; i++) this.tone(4200, 4200, 0.03, 0.02, i * 0.06);
    if (kind === "cave") this.play("drip");
  }

  stopAmbient() {
    if (this.amb) {
      this.amb.src.stop();
      this.amb.lfo.stop();
      this.amb.gain.disconnect();
      this.amb = null;
    }
    this.ambKind = "";
  }

  close() {
    this.stopAmbient();
    void this.ctx?.close();
    this.ctx = null;
  }
}

type G = CanvasRenderingContext2D;

function ellipse(g: G, x: number, y: number, rx: number, ry: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function box(g: G, x: number, y: number, w: number, h: number, r: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.fill();
}

function poly(g: G, pts: number[], color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  g.fill();
}

function stroke(g: G, pts: number[], color: string, width: number) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}

function sky(g: G, top: string, bottom: string) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(-40, -40, W + 80, H + 80);
}

function clouds(g: G, t: number) {
  for (let i = 0; i < 4; i++) {
    const x = ((i * 290 + t * (8 + i * 3)) % (W + 240)) - 120;
    const y = 60 + (i % 3) * 45;
    ellipse(g, x, y, 55, 20, "#ffffffcc");
    ellipse(g, x + 30, y - 13, 35, 22, "#ffffffcc");
    ellipse(g, x - 28, y - 6, 30, 17, "#ffffffcc");
  }
}

function hills(g: G, base: number, amp: number, color: string, shift: number) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-40, H + 40);
  for (let x = -40; x <= W + 40; x += 20) g.lineTo(x, base + Math.sin((x + shift) / 130) * amp + Math.sin((x + shift) / 57) * amp * 0.3);
  g.lineTo(W + 40, H + 40);
  g.fill();
}

function palm(g: G, x: number, y: number, s: number, t: number) {
  const sway = Math.sin(t * 1.4 + x) * 5;
  stroke(g, [x, y, x + 6 * s, y - 60 * s, x + sway, y - 125 * s], "#8d5a34", 13 * s);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    g.strokeStyle = i % 2 ? "#2e7d32" : "#43a047";
    g.lineWidth = 11 * s;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x + sway, y - 125 * s);
    g.quadraticCurveTo(x + sway + Math.cos(a) * 45 * s, y - 165 * s, x + sway * 2 + Math.cos(a) * 75 * s, y - 105 * s + Math.sin(a) * 20 * s);
    g.stroke();
  }
}

function house(g: G, x: number, y: number, w: number, h: number, color: string, lit: boolean) {
  box(g, x, y - h, w, h, 4, color);
  for (let i = 0; i < w - 14; i += 22) poly(g, [x + i, y - h, x + i + 11, y - h - 13, x + i + 22, y - h], color);
  box(g, x + w / 2 - 14, y - 48, 28, 48, 10, "#6d4c41");
  box(g, x + 14, y - h + 22, 22, 24, 3, lit ? "#ffe082" : "#5d4037");
  box(g, x + w - 36, y - h + 22, 22, 24, 3, lit ? "#ffe082" : "#5d4037");
}

function background(g: G, bg: Bg, t: number) {
  if (bg === "village" || bg === "night") {
    const night = bg === "night";
    sky(g, night ? "#0b1030" : "#6ec6ff", night ? "#34407a" : "#ffe9c2");
    if (night) {
      for (let i = 0; i < 70; i++) ellipse(g, (i * 137.5 + i * i * 13) % W, (i * 71 + i * i * 7) % 250, 1.5, 1.5, `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 2 + i)})`);
      ellipse(g, 820, 90, 34, 34, "#fff7d6");
      ellipse(g, 834, 80, 30, 30, "#171f47");
    } else {
      ellipse(g, 830, 85, 38, 38, "#fff176");
      clouds(g, t);
    }
    hills(g, 300, 45, night ? "#232a55" : "#b39b7d", 0);
    house(g, 40, 400, 130, 110, night ? "#6d5a52" : "#d7a86e", night);
    house(g, 190, 385, 100, 85, night ? "#5d4d48" : "#c9955c", night);
    house(g, 800, 400, 130, 120, night ? "#6d5a52" : "#d7a86e", night);
    palm(g, 345, 395, 1, t);
    palm(g, 705, 390, 1.15, t);
    hills(g, 405, 6, night ? "#4a3f46" : "#e3bd82", 90);
  } else if (bg === "workshop") {
    sky(g, "#6d4c41", "#4e342e");
    for (let x = 0; x < W; x += 80) stroke(g, [x, 0, x, 410], "#5d4037", 3);
    box(g, 70, 80, 150, 120, 10, "#90caf9");
    stroke(g, [145, 80, 145, 200], "#3e2723", 8);
    stroke(g, [70, 140, 220, 140], "#3e2723", 8);
    for (let r = 0; r < 2; r++) {
      box(g, 640, 130 + r * 90, 260, 12, 3, "#8d6e63");
      for (let i = 0; i < 5; i++) box(g, 658 + i * 48, 92 + r * 90 + (i % 2) * 8, 30, 38 - (i % 2) * 8, 5, ["#ef9a9a", "#80cbc4", "#ffcc80", "#b0bec5", "#c5e1a5"][(i + r) % 5]);
    }
    stroke(g, [480, 0, 480, 60], "#212121", 3);
    ellipse(g, 480, 75, 18, 20, "#ffe082");
    ellipse(g, 480, 75, 90, 90, `rgba(255,224,130,${0.1 + Math.sin(t * 3) * 0.015})`);
    box(g, -40, 405, W + 80, 180, 0, "#8d6e63");
    for (let y = 430; y < H; y += 30) stroke(g, [0, y, W, y], "#6d4c41", 2);
  } else if (bg === "road") {
    sky(g, "#ffb27a", "#ffe9c2");
    ellipse(g, 150, 230 - Math.min(60, t * 5), 45, 45, "#fff3b0");
    clouds(g, t);
    hills(g, 300, 55, "#c08a6b", t * 3);
    hills(g, 370, 25, "#a7b56a", 300);
    palm(g, 820, 400, 1, t);
    hills(g, 415, 5, "#e3bd82", 40);
  } else if (bg === "valley") {
    sky(g, "#81d4fa", "#e1f5fe");
    clouds(g, t * 4);
    hills(g, 260, 60, "#a1887f", 200);
    box(g, 280, 400, 400, 200, 0, "#6d4c41");
    box(g, 280, 500, 400, 60, 0, "#4e342e");
    poly(g, [-40, 450, 285, 450, 305, 580, -40, 580], "#bf8f60");
    poly(g, [675, 450, W + 40, 450, W + 40, 580, 655, 580], "#bf8f60");
    for (let i = 0; i < 9; i++) {
      const x = ((i * 150 + t * 260) % (W + 200)) - 100;
      stroke(g, [x, 120 + ((i * 67) % 260), x + 60, 117 + ((i * 67) % 260)], "#ffffffaa", 3);
    }
  } else if (bg === "tower") {
    sky(g, "#ff8a65", "#ffe0b2");
    hills(g, 330, 40, "#a1887f", 500);
    box(g, 640, 110, 150, 320, 6, "#bca083");
    for (let i = 0; i < 4; i++) box(g, 640 + i * 42, 82, 24, 34, 3, "#bca083");
    box(g, 698, 170, 34, 55, 16, "#4e342e");
    for (let i = 0; i < 14; i++) box(g, 650 + ((i * 53) % 110), 130 + ((i * 41) % 270), 28, 12, 3, "#a88a6d");
    hills(g, 410, 6, "#d7ad78", 10);
  } else if (bg === "cave") {
    sky(g, "#37334a", "#262234");
    hills(g, 340, 40, "#453d55", 0);
    for (let i = 0; i < 12; i++) {
      const x = i * 90 - 20;
      poly(g, [x, -40, x + 70, -40, x + 35, 40 + ((i * 47) % 80)], "#5b5169");
    }
    hills(g, 425, 8, "#5b5169", 70);
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 205;
      poly(g, [x, 430, x + 12, 390 - (i % 2) * 15, x + 24, 430], "#80deea");
    }
  } else {
    sky(g, "#64b5f6", "#e3f2fd");
    clouds(g, t);
    poly(g, [180, 440, 520, 80, 880, 440], "#8d7b6f");
    poly(g, [452, 152, 520, 80, 590, 154, 555, 140, 520, 168, 488, 138], "#fafafa");
    poly(g, [-60, 440, 140, 200, 380, 440], "#a08d7f");
    poly(g, [640, 440, 860, 180, 1060, 440], "#9b887b");
    if (bg === "spring") {
      poly(g, [600, 450, 640, 230, 720, 200, 800, 240, 850, 450], "#6d5d55");
      ellipse(g, 715, 330, 55, 75, "#3e322e");
    }
    hills(g, 420, 8, "#b9a07a", 120);
  }
}

function person(g: G, c: Exclude<Who, "narr" | "barghi">, pose: Pose, t: number, talking: boolean) {
  const look = {
    salem: { s: 0.92, robe: "#29b6f6", skin: "#f2c29a", leg: "#1565c0" },
    noura: { s: 0.86, robe: "#ec407a", skin: "#f5cba4", leg: "#6a1b4d" },
    jad: { s: 1.08, robe: "#7cb342", skin: "#d9a87c", leg: "#455a28" },
    man: { s: 1.15, robe: "#f5f5f5", skin: "#cf9b6d", leg: "#8d6e63" },
    woman: { s: 1.06, robe: "#5e35b1", skin: "#e8b88f", leg: "#311b92" }
  }[c];
  g.scale(look.s, look.s);
  const walk = pose === "walk";
  const swing = walk ? Math.sin(t * 9) : 0;
  const bob = walk ? Math.abs(Math.cos(t * 9)) * 4 : Math.sin(t * 2.2) * 1.5;
  const lean = pose === "push" ? 0.28 + Math.sin(t * 6) * 0.03 : pose === "sad" ? 0.08 : 0;
  const jump = pose === "cheer" ? Math.abs(Math.sin(t * 6)) * 14 : 0;
  g.translate(0, -jump);
  stroke(g, [-10, -42, -10 + swing * 18, -4], look.leg, 13);
  stroke(g, [10, -42, 10 - swing * 18, -4], look.leg, 13);
  ellipse(g, -6 + swing * 18, -3, 11, 6, "#4e342e");
  ellipse(g, 14 - swing * 18, -3, 11, 6, "#4e342e");
  g.translate(0, -36);
  g.rotate(lean);
  g.translate(0, -bob);
  let a: number[] = [-30 - swing * 12, -30];
  let b: number[] = [30 + swing * 12, -30];
  if (pose === "cheer") { a = [-42, -118]; b = [42, -118]; }
  if (pose === "point") b = [58, -82];
  if (pose === "push") { a = [48, -62]; b = [54, -48]; }
  if (pose === "hold") { a = [42, -64]; b = [48, -56]; }
  if (pose === "think") b = [10, -84];
  stroke(g, [-18, -68, a[0], a[1]], look.robe, 12);
  ellipse(g, a[0], a[1], 7, 7, look.skin);
  poly(g, [-21, -78, 21, -78, 31, 2, -31, 2], look.robe);
  g.translate(pose === "sad" ? 5 : 0, pose === "sad" ? 5 : 0);
  if (c === "noura" || c === "woman") {
    poly(g, [-33, -104, -30, -66, 28, -64, 32, -104], c === "noura" ? "#ad1457" : "#311b92");
    ellipse(g, 0, -108, 34, 34, c === "noura" ? "#ad1457" : "#311b92");
    ellipse(g, 3, -102, 23, 25, look.skin);
  } else {
    ellipse(g, 0, -104, 27, 28, look.skin);
    if (c === "salem") {
      ellipse(g, -2, -125, 27, 14, "#3e2723");
      ellipse(g, -19, -112, 10, 14, "#3e2723");
    } else {
      poly(g, [-29, -112, -36, -66, -18, -78, -20, -118], c === "jad" ? "#e53935" : "#fafafa");
      ellipse(g, -1, -125, 30, 15, c === "jad" ? "#e53935" : "#fafafa");
      stroke(g, [-24, -122, 22, -122], "#212121", 5);
    }
  }
  const blink = Math.sin(t * 1.7 + look.s * 20) > 0.985;
  for (const ex of [-4, 16]) {
    if (blink || pose === "cheer") stroke(g, [ex - 4, -106, ex, -108, ex + 4, -106], "#2b1b12", 2.5);
    else {
      ellipse(g, ex, -106, 4.5, 5.5, "#2b1b12");
      ellipse(g, ex + 1.5, -108, 1.5, 1.5, "#ffffff");
    }
  }
  if (c === "jad" || c === "man") {
    const hair = c === "jad" ? "#eeeeee" : "#3e2723";
    poly(g, [-16, -96, 28, -96, 20, -74, 6, -68, -10, -78], hair);
  }
  if (talking) ellipse(g, 8, -90, 7, 3 + Math.abs(Math.sin(t * 14)) * 5, "#7b241c");
  else if (pose === "sad") stroke(g, [1, -87, 8, -91, 15, -87], "#7b241c", 2.5);
  else stroke(g, [1, -92, 8, -88, 15, -92], "#7b241c", 2.5);
  ellipse(g, -10, -96, 5, 3, "#ff8a8066");
  stroke(g, [16, -68, b[0], b[1]], look.robe, 12);
  ellipse(g, b[0], b[1], 7, 7, look.skin);
}

function robot(g: G, pose: Pose, t: number, talking: boolean) {
  const off = pose === "off";
  const walk = pose === "walk";
  const bob = off ? 0 : walk ? Math.abs(Math.sin(t * 10)) * 5 : Math.sin(t * 3) * 3;
  const jump = pose === "cheer" ? Math.abs(Math.sin(t * 7)) * 18 : 0;
  g.translate(pose === "push" ? Math.sin(t * 20) * 2 : 0, -jump);
  box(g, -30, -22, 60, 22, 11, "#455a64");
  for (const wx of [-18, 0, 18]) {
    ellipse(g, wx, -11, 8, 8, "#90a4ae");
    const a = walk ? t * 10 : 0;
    stroke(g, [wx - Math.cos(a) * 6, -11 - Math.sin(a) * 6, wx + Math.cos(a) * 6, -11 + Math.sin(a) * 6], "#37474f", 2);
  }
  g.translate(0, -bob);
  box(g, -27, -68, 54, 46, 12, "#ffb300");
  box(g, -17, -60, 34, 20, 4, "#1a237e");
  for (let i = 0; i < 3; i++) stroke(g, [-9 + i * 9, -59, -9 + i * 9, -41], "#5c6bc0", 2);
  const arm = pose === "cheer" ? -100 : pose === "push" ? -55 : off ? -24 : -36;
  const reach = pose === "push" ? 52 : 42;
  stroke(g, [-27, -52, -42, pose === "push" ? -50 : arm], "#78909c", 7);
  stroke(g, [27, -52, reach, arm], "#78909c", 7);
  g.translate(0, off ? 8 : 0);
  box(g, -33, -118, 66, 46, 16, "#ffd54f");
  box(g, -24, -110, 52, 30, 10, "#263238");
  if (off) {
    stroke(g, [-14, -95, -2, -95], "#546e7a", 4);
    stroke(g, [10, -95, 22, -95], "#546e7a", 4);
  } else {
    const h = Math.sin(t * 1.9) > 0.97 ? 1 : 7;
    ellipse(g, -7, -97, 6, h, "#69f0ae");
    ellipse(g, 16, -97, 6, h, "#69f0ae");
    if (talking) box(g, -4, -87, 18, 2 + Math.abs(Math.sin(t * 16)) * 4, 1, "#69f0ae");
  }
  stroke(g, [0, -118, off ? 12 : 0, off ? -126 : -136], "#78909c", 4);
  ellipse(g, off ? 12 : 0, off ? -128 : -139, 6, 6, off ? "#546e7a" : Math.sin(t * 5) > 0 ? "#ff5252" : "#ff8a80");
}

function prop(g: G, pr: Prop, p: number, t: number) {
  const k = pr.at ? seg(p, pr.at) : 1;
  const v = pr.from === undefined ? pr.v ?? 1 : lerp(pr.from, pr.v ?? 1, k);
  const moving = pr.k !== "rope" && pr.k !== "reflect";
  const x = moving && pr.tx !== undefined ? lerp(pr.x, pr.tx, k) : pr.x;
  const y = moving && pr.ty !== undefined ? lerp(pr.y, pr.ty, k) : pr.y;
  if (pr.k === "well") {
    ellipse(g, x, y - 55, 72, 20, "#5d4037");
    box(g, x - 72, y - 52, 144, 52, 8, "#a1887f");
    for (let i = 0; i < 10; i++) box(g, x - 66 + (i % 5) * 28, y - 46 + Math.floor(i / 5) * 22, 24, 17, 4, "#8d6e63");
    ellipse(g, x, y - 55, 62, 14, "#2b1b14");
    if (v > 0.02) ellipse(g, x, y - 55 + (1 - v) * 6, 60 * (0.35 + v * 0.65), 11 * v + 1, "#4fc3f7");
    stroke(g, [x - 62, y - 55, x - 62, y - 150], "#6d4c41", 9);
    stroke(g, [x + 62, y - 55, x + 62, y - 150], "#6d4c41", 9);
    stroke(g, [x - 76, y - 150, x + 76, y - 150], "#6d4c41", 11);
    stroke(g, [x, y - 150, x, y - 95], "#d7ccc8", 3);
    poly(g, [x - 15, y - 98, x + 15, y - 98, x + 11, y - 72, x - 11, y - 72], "#795548");
  }
  if (pr.k === "map" && v > 0) {
    g.save();
    g.translate(x, y + Math.sin(t * 2) * 4);
    const full = v > 0.75;
    box(g, -95, -65, full ? 190 : 95, 130, 6, "#ffe0a3");
    stroke(g, [-75, 40, -45, 10, -20, 20, 0, -5], "#8d4b2d", 4);
    poly(g, [-80, 48, -68, 22, -56, 48], "#a1887f");
    if (full) {
      stroke(g, [0, -5, 30, -20, 55, 0, 68, -35], "#8d4b2d", 4);
      ellipse(g, 70, -40, 11, 11, "#29b6f6");
      stroke(g, [0, -65, 0, 65], "#c49a5a", 2);
    } else stroke(g, [0, -65, -8, -30, 3, 0, -6, 35, 0, 65], "#8d6e63", 3);
    g.restore();
  }
  if (pr.k === "dust" && v > 0 && v < 1) for (let i = 0; i < 12; i++) ellipse(g, x + Math.cos(i * 2.1) * 90 * v, y - 30 + Math.sin(i * 1.7) * 60 * v, 14 * (1 - v), 14 * (1 - v), "#d7ccc8aa");
  if (pr.k === "broken") {
    for (const px of [285, 675]) stroke(g, [px, 450, px, 370], "#5d4037", 12);
    stroke(g, [285, 385, 345, 440, 355, 520], "#d7b98e", 4);
    stroke(g, [675, 385, 625, 430, 615, 500], "#d7b98e", 4);
    for (let i = 0; i < 4; i++) {
      box(g, 322 + i * 9, 440 + i * 22, 34, 9, 2, "#8d6e63");
      box(g, 608 - i * 7, 430 + i * 20, 34, 9, 2, "#8d6e63");
    }
  }
  if (pr.k === "rope" && v > 0.5) {
    const tx = pr.tx ?? x;
    const ty = pr.ty ?? y;
    g.strokeStyle = "#8d5a2b";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 + 12 + Math.sin(t * 3) * 4, tx, ty);
    g.stroke();
  }
  if (pr.k === "kite") {
    const kx = x + Math.sin(t * 3) * 10;
    const ky = y + Math.cos(t * 4) * 8;
    stroke(g, [kx, ky + 28, (kx + pr.x) / 2 - 20, (ky + pr.y) / 2 + 50, pr.x - 20, pr.y + 5], "#ffffff", 2);
    poly(g, [kx, ky - 32, kx + 26, ky, kx, ky + 32, kx - 26, ky], "#ff7043");
    poly(g, [kx, ky - 32, kx + 26, ky, kx, ky], "#ffca28");
    stroke(g, [kx, ky - 32, kx, ky + 32], "#5d4037", 2);
  }
  if (pr.k === "scarf") {
    const pts: number[] = [];
    for (let i = 0; i < 8; i++) pts.push(x + Math.sin(t * 3) * 10 - i * 11, y + Math.sin(t * 7 - i) * 8 + i * 4);
    stroke(g, pts, "#e53935", 11);
  }
  if (pr.k === "chest") {
    box(g, x - 45, y - 45, 90, 45, 6, "#8d5a2b");
    if (v > 0.5) {
      poly(g, [x - 45, y - 45, x + 45, y - 45, x + 55, y - 85, x - 35, y - 85], "#a66d38");
      ellipse(g, x, y - 48, 36, 8, "#ffe08299");
    } else box(g, x - 49, y - 66, 98, 24, 11, "#a66d38");
    box(g, x - 8, y - 40, 16, 18, 3, "#ffd54f");
  }
  if (pr.k === "cavemouth") {
    ellipse(g, x, y - 50, 140, 130, "#6d5d55");
    ellipse(g, x, y - 20, 85, 100, "#17121a");
    box(g, x - 150, y, 300, 90, 0, "#8d7b6f");
  }
  if (pr.k === "falling" && v > 0) {
    for (let i = 0; i < 6; i++) {
      const rx = x + ((i * 61) % 190) - 95;
      const ry = Math.min(y + (GY - y - 18) * v * v * (1 + i * 0.12), GY - 18 - (i % 2) * 16);
      ellipse(g, rx, ry, 24 + (i % 3) * 8, 18 + (i % 2) * 8, i % 2 ? "#8d8079" : "#6f635d");
    }
  }
  if (pr.k === "beam") {
    const grad = g.createLinearGradient(x, 0, x, GY);
    grad.addColorStop(0, "rgba(255,245,180,0.75)");
    grad.addColorStop(1, "rgba(255,245,180,0.2)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(x - 20, -20);
    g.lineTo(x + 20, -20);
    g.lineTo(x + 55, GY);
    g.lineTo(x - 55, GY);
    g.fill();
  }
  if (pr.k === "reflect") {
    ellipse(g, x - 5, y - 15, 14, 19, "#e1f5fe");
    if (v > 0) stroke(g, [x - 5, y - 15, lerp(x - 5, pr.tx ?? x, v), lerp(y - 15, pr.ty ?? y, v)], "rgba(255,241,118,0.85)", 11);
  }
  if (pr.k === "dam") {
    const rocks = [[-70, -30, 52], [20, -32, 60], [90, -26, 45], [-30, -100, 55], [55, -95, 48], [10, -165, 62]];
    rocks.forEach(([dx, dy, r], i) => {
      const fall = 1 - v;
      const side = dx >= 0 ? 1 : -1;
      const rx = x + dx + side * fall * (110 + i * 9);
      const ry = lerp(y + dy, y - r * 0.2, fall);
      g.globalAlpha = 1 - fall * 0.35;
      ellipse(g, rx, ry, r, r * 0.8, i % 2 ? "#8d8079" : "#756963");
      ellipse(g, rx - r * 0.25, ry - r * 0.25, r * 0.4, r * 0.22, "#a99c94");
      g.globalAlpha = 1;
    });
  }
  if (pr.k === "water" && v > 0) {
    const left = x - 760 * v;
    g.fillStyle = "#29b6f6dd";
    g.beginPath();
    g.moveTo(x - 25, y - 150);
    g.quadraticCurveTo(x - 60, y - 100, x - 70, y + 5);
    for (let wx = x - 70; wx >= left; wx -= 20) g.lineTo(wx, y + 5 + Math.sin(wx / 25 + t * 8) * 5);
    g.lineTo(left, y + 50);
    g.lineTo(x + 40, y + 50);
    g.lineTo(x + 25, y - 150);
    g.fill();
    for (let i = 0; i < 18; i++) {
      const q = (t * 0.9 + i / 18) % 1;
      ellipse(g, x - 25 - q * 110 + (i % 4) * 8, y - 150 + q * q * 165, 4, 6, "#e1f5fe");
    }
  }
}

function render(g: G, ep: Episode, index: number, time: number) {
  g.save();
  if (time < TITLE_TIME) {
    background(g, ep.shots[0].bg, time);
    g.fillStyle = "rgba(10,14,35,0.72)";
    g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    g.direction = "rtl";
    g.fillStyle = "#ffd54f";
    g.font = "bold 34px Tahoma, Arial";
    g.fillText(`الحلقة ${index + 1} من ${EPISODES.length}`, W / 2, 230);
    g.fillStyle = "#ffffff";
    g.font = "bold 58px Tahoma, Arial";
    g.fillText(ep.title, W / 2, 315);
    g.restore();
    return;
  }
  const { shot, local, p, line } = locate(ep, time);
  const speaker = line >= 0 && local < shotDur(shot) - 0.9 ? shot.lines[line][0] : null;
  if (shot.shake && p > shot.shake[0] && p < shot.shake[1]) g.translate(Math.sin(time * 60) * 7, Math.cos(time * 47) * 5);
  const z = shot.zoom;
  if (z) {
    const s = lerp(z[2], z[3], ease(p));
    const cx = Math.max(W / (2 * s), Math.min(W - W / (2 * s), z[0]));
    const cy = Math.max(H / (2 * s), Math.min(H - H / (2 * s), z[1]));
    g.translate(W / 2, H / 2);
    g.scale(s, s);
    g.translate(-cx, -cy);
  }
  background(g, shot.bg, time);
  const front = ["water", "reflect", "falling", "kite", "scarf", "map", "dust"];
  shot.props?.filter((q) => !front.includes(q.k)).forEach((q) => prop(g, q, p, time));
  let robotX = 480;
  shot.actors?.forEach((a) => {
    const range: [number, number] = a.at ?? [0, 0.85];
    const k = clamp((p - range[0]) / Math.max(0.001, range[1] - range[0]));
    const x = a.to === undefined ? a.x : lerp(a.x, a.to, k);
    const y = a.ty === undefined ? a.y ?? GY : lerp(a.y ?? GY, a.ty, k);
    let pose: Pose = a.pose ?? "idle";
    if (a.end) {
      const switchAt = a.to === undefined ? range[0] : range[1];
      if (p >= switchAt) pose = a.end;
    } else if (pose === "walk" && k >= 1) pose = "idle";
    if (a.c === "barghi") robotX = x;
    ellipse(g, x, y + 2, 34, 7, "rgba(0,0,0,0.22)");
    g.save();
    g.translate(x, y);
    g.scale(a.dir ?? 1, 1);
    if (a.c === "barghi") robot(g, pose, time, speaker === "barghi");
    else person(g, a.c, pose, time + a.x * 0.01, speaker === a.c);
    g.restore();
  });
  shot.props?.filter((q) => front.includes(q.k)).forEach((q) => prop(g, q, p, time));
  if (shot.dark && shot.light) {
    const [base, grow] = shot.light;
    const radius = shot.bg === "cave" && grow > base ? lerp(base, grow, seg(p, [0.4, 0.8])) : lerp(base, grow, seg(p, [0.2, 0.85]));
    const flicker = radius < 120 ? Math.sin(time * 17) * 6 : 0;
    const grad = g.createRadialGradient(robotX, GY - 80, Math.max(1, radius * 0.35), robotX, GY - 80, Math.max(2, radius * 1.7 + flicker));
    grad.addColorStop(0, "rgba(5,3,12,0)");
    grad.addColorStop(1, `rgba(5,3,12,${shot.dark})`);
    g.fillStyle = grad;
    g.fillRect(-60, -60, W + 120, H + 120);
    shot.props?.filter((q) => q.k === "beam" || q.k === "reflect").forEach((q) => {
      g.globalAlpha = 0.6;
      prop(g, q, p, time);
      g.globalAlpha = 1;
    });
  }
  g.restore();
  const edge = Math.min(local, shotDur(shot) - local);
  if (edge < 0.35) {
    g.fillStyle = `rgba(0,0,0,${1 - edge / 0.35})`;
    g.fillRect(0, 0, W, H);
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const load = (): number[] => {
  try {
    const raw = JSON.parse(localStorage.getItem("ain-cartoon-watched") ?? "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

function Thumb({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    const ep = EPISODES[index];
    const pick = [1, 2, 2, 1, 2][index];
    let time = TITLE_TIME;
    for (let i = 0; i < pick; i++) time += shotDur(ep.shots[i]);
    g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    render(g, ep, index, time + shotDur(ep.shots[pick]) * 0.6);
  }, [index]);
  return <canvas ref={ref} width={480} height={270} className="ain-thumb" />;
}

function Player({ index, onBack, onOpen, onDone }: { index: number; onBack: () => void; onOpen: (i: number) => void; onDone: (i: number) => void }) {
  const ep = EPISODES[index];
  const total = epDur(ep);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const sound = useRef<Sound>(new Sound());
  const time = useRef(0);
  const playingRef = useRef(true);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [ui, setUi] = useState({ t: 0, who: null as Who | null, text: "", ended: false });

  useEffect(() => {
    const s = sound.current;
    s.start();
    let raf = 0;
    let last = performance.now();
    let prev = 0;
    let lastLine = "";
    let lastStep = 0;
    let lastUi = "";
    let done = false;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) time.current = Math.min(total, time.current + dt);
      const t = time.current;
      const g = canvas.current?.getContext("2d");
      if (g) {
        g.setTransform(1.5, 0, 0, 1.5, 0, 0);
        render(g, ep, index, t);
      }
      let who: Who | null = null;
      let text = "";
      if (t >= TITLE_TIME) {
        const { i, shot, local, p, line } = locate(ep, t);
        if (line >= 0) [who, text] = shot.lines[line];
        if (playingRef.current && t < total) {
          s.ambient(shot.bg);
          s.chirps(shot.bg);
          const before = t - prev > 0 && t - prev < 0.5 ? p - (t - prev) / shotDur(shot) : p;
          shot.sfx?.forEach(([at, name]) => {
            if (before < at && p >= at) s.play(name);
          });
          const key = `${i}-${line}`;
          if (line >= 0 && key !== lastLine) {
            lastLine = key;
            if (who === "barghi") s.play("beep");
          }
          const walking = shot.actors?.some((a) => a.pose === "walk" && p < (a.at?.[1] ?? 0.85) && p >= (a.at?.[0] ?? 0) && local > 0.2);
          if (walking && now - lastStep > 340) {
            lastStep = now;
            s.play("step");
          }
        }
      }
      if (!playingRef.current || t >= total) s.stopAmbient();
      const ended = t >= total;
      if (ended && !done) {
        done = true;
        onDone(index);
      }
      if (!ended) done = false;
      prev = t;
      const sig = `${Math.floor(t * 4)}|${text}|${ended}`;
      if (sig !== lastUi) {
        lastUi = sig;
        setUi({ t, who, text, ended });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const hidden = () => {
      if (document.hidden) {
        playingRef.current = false;
        setPlaying(false);
        s.stopAmbient();
      }
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", hidden);
      s.close();
    };
  }, [ep, index, total, onDone]);

  const toggle = () => {
    sound.current.start();
    if (time.current >= total) {
      time.current = 0;
      playingRef.current = true;
    } else playingRef.current = !playingRef.current;
    setPlaying(playingRef.current);
  };

  const seek = (v: number) => {
    time.current = Math.max(0, Math.min(total, v));
  };

  const full = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.();
  };

  return (
    <div className="ain-player" ref={root}>
      <div className="ain-bar">
        <button onClick={onBack}>الحلقات</button>
        <strong>{index + 1}. {ep.title}</strong>
        <button onClick={full}>ملء الشاشة</button>
      </div>
      <div className="ain-stage" onClick={toggle}>
        <canvas ref={canvas} width={W * 1.5} height={H * 1.5} />
        {!playing && !ui.ended && <div className="ain-paused">▶</div>}
        {ui.ended && (
          <div className="ain-end" onClick={(e) => e.stopPropagation()}>
            <h2>{index < EPISODES.length - 1 ? "يتبع..." : "النهاية"}</h2>
            {index < EPISODES.length - 1 && <button className="ain-main" onClick={() => onOpen(index + 1)}>الحلقة التالية</button>}
            <button onClick={toggle}>إعادة الحلقة</button>
          </div>
        )}
      </div>
      <div className="ain-sub">
        {ui.text && ui.who && (
          <p>
            <b style={{ color: COLORS[ui.who] }}>{NAMES[ui.who]}</b>
            {ui.text}
          </p>
        )}
      </div>
      <div className="ain-controls" dir="ltr">
        <button onClick={toggle} aria-label="تشغيل">{playing && !ui.ended ? "❚❚" : "▶"}</button>
        <button onClick={() => seek(time.current - 10)}>-10</button>
        <input type="range" min={0} max={total} step={0.1} value={ui.t} onChange={(e) => seek(Number(e.target.value))} />
        <button onClick={() => seek(time.current + 10)}>+10</button>
        <span>{fmt(ui.t)} / {fmt(total)}</span>
        <button onClick={() => { sound.current.mute(!muted); setMuted(!muted); }}>{muted ? "🔇" : "🔊"}</button>
      </div>
    </div>
  );
}

const CSS = `
.ain-app{min-height:100vh;background:linear-gradient(180deg,#101a3d,#1d2d5c);color:#fff;font-family:Tahoma,"Segoe UI",Arial,sans-serif;box-sizing:border-box}
.ain-app *{box-sizing:border-box}
.ain-app button{font:inherit;border:0;border-radius:12px;padding:9px 14px;background:#2f4180;color:#fff;cursor:pointer}
.ain-home{max-width:1000px;margin:0 auto;padding:24px 16px 40px}
.ain-home header{text-align:center;margin-bottom:22px}
.ain-home h1{margin:0 0 6px;font-size:34px;color:#ffd54f}
.ain-home header p{margin:0 0 16px;opacity:.85}
.ain-app button.ain-main{background:#ffb300;color:#1b1b1b;font-weight:bold}
.ain-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}
.ain-app button.ain-card{padding:0;overflow:hidden;text-align:right;background:#24346b;border-radius:18px}
.ain-thumb{display:block;width:100%;aspect-ratio:16/9}
.ain-card div{padding:12px 14px}
.ain-card small{color:#ffd54f}
.ain-card h3{margin:4px 0 6px;font-size:18px}
.ain-card p{margin:0;font-size:14px;opacity:.8;line-height:1.7}
.ain-player{min-height:100vh;display:flex;flex-direction:column;justify-content:center;gap:10px;max-width:1100px;margin:0 auto;padding:10px;background:#101a3d}
.ain-player:fullscreen{max-width:none}
.ain-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;text-align:center}
.ain-stage{position:relative;width:100%;max-width:calc((100vh - 220px) * 16 / 9);min-width:280px;margin:0 auto;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:16/9}
.ain-stage canvas{display:block;width:100%;height:100%}
.ain-paused{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:64px;background:rgba(0,0,0,.3)}
.ain-end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(8,12,35,.85)}
.ain-end h2{margin:0;color:#ffd54f;font-size:28px}
.ain-sub{min-height:92px;display:flex;align-items:center;justify-content:center;text-align:center}
.ain-sub p{margin:0;font-size:19px;line-height:1.8;background:#0a1030;padding:10px 18px;border-radius:14px}
.ain-sub b{display:block;font-size:14px}
.ain-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px}
.ain-controls input{flex:1;min-width:140px;accent-color:#ffb300}
`;

export default function CartoonApp() {
  const [open, setOpen] = useState<number | null>(null);
  const [watched, setWatched] = useState<number[]>(load);

  const done = useCallback((i: number) => {
    setWatched((old) => {
      if (old.includes(i)) return old;
      const next = [...old, i];
      try {
        localStorage.setItem("ain-cartoon-watched", JSON.stringify(next));
      } catch {
        return next;
      }
      return next;
    });
  }, []);

  const resume = EPISODES.findIndex((_, i) => !watched.includes(i));

  return (
    <div className="ain-app" dir="rtl">
      <style>{CSS}</style>
      {open === null ? (
        <main className="ain-home">
          <header>
            <h1>سر العين</h1>
            <p>حكاية سالم ونورة وبرغي في خمس حلقات متتابعة</p>
            <button className="ain-main" onClick={() => setOpen(resume < 0 ? 0 : resume)}>
              {watched.length === 0 ? "ابدأ المشاهدة" : resume < 0 ? "شاهد من البداية" : `تابع: الحلقة ${resume + 1}`}
            </button>
          </header>
          <div className="ain-grid">
            {EPISODES.map((ep, i) => (
              <button key={ep.title} className="ain-card" onClick={() => setOpen(i)}>
                <Thumb index={i} />
                <div>
                  <small>الحلقة {i + 1} · {fmt(epDur(ep))}{watched.includes(i) ? " · ✓ شوهدت" : ""}</small>
                  <h3>{ep.title}</h3>
                  <p>{ep.brief}</p>
                </div>
              </button>
            ))}
          </div>
        </main>
      ) : (
        <Player key={open} index={open} onBack={() => setOpen(null)} onOpen={setOpen} onDone={done} />
      )}
    </div>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(<CartoonApp />);
