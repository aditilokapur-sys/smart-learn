import React from 'react';
import { motion } from 'framer-motion';
import { useAccessibility } from '../../context/AccessibilityContext';
import { localizeText } from '../../i18n/contentHi';
import { VisualIllustration } from '../common/VisualIllustration';

interface StorySceneCanvasProps {
  scene: string;
  reducedMotion?: boolean;
}

export const StorySceneCanvas: React.FC<StorySceneCanvasProps> = ({
  scene,
  reducedMotion = false,
}) => {
  const { settings, playClip } = useAccessibility();
  const lang = settings.language;
  const floatAnim = (delay = 0) =>
    reducedMotion
      ? undefined
      : {
          y: [0, -7, 0],
          transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay },
        };

  // 1. Maths: Counting 3 apples / 6 ducks / Tens up to 100
  if (scene === 'count_intro_3' || scene === 'count_intro_1') {
    const count = scene === 'count_intro_1' ? 1 : 3;
    return (
      <div className="flex flex-wrap items-center justify-center gap-5">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            initial={reducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.28 }}
            className="flex flex-col items-center gap-2 bg-white/90 rounded-3xl p-4 border-2 border-rose-200 shadow-soft"
          >
            <motion.div animate={floatAnim(i * 0.2)}>
              <VisualIllustration name="apple" size={68} />
            </motion.div>
            <span className="w-8 h-8 rounded-full bg-rose-500 text-white font-extrabold flex items-center justify-center">
              {i + 1}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'count_ducks_6') {
    return (
      <div className="space-y-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 bg-sky-100/80 rounded-3xl p-5 border-2 border-sky-200">
          {[1, 2, 3, 4, 5, 6].map((n, i) => (
            <motion.div
              key={n}
              animate={floatAnim(i * 0.18)}
              className="flex flex-col items-center gap-1 bg-white/90 rounded-2xl p-2.5 shadow-sm"
            >
              <VisualIllustration name="duck" size={50} />
              <span className="text-xs font-extrabold text-sky-900 bg-sky-100 px-2 rounded-full">{n}</span>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (scene === 'count_intro_tens') {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          {[10, 20, 30, 40].map((val, i) => (
            <motion.div
              key={val}
              initial={reducedMotion ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.2 }}
              className="bg-white rounded-3xl px-4 py-3 border-2 border-amber-200 flex flex-col items-center shadow-sm"
            >
              <VisualIllustration name="basket_4" size={48} />
              <span className="font-extrabold text-amber-900 text-lg mt-1">{val}</span>
            </motion.div>
          ))}
        </div>
        <div className="bg-pastel-lavender px-5 py-2 rounded-full font-extrabold text-purple-900 text-lg">
          78 → 79 → <span className="text-indigo-700 underline">80</span> → ... → 100
        </div>
      </div>
    );
  }

  // 2. Maths: Addition
  if (scene.includes('add_2_plus_3')) {
    const showSecond = !scene.endsWith('step1');
    const showEq = scene.endsWith('step3');
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="flex gap-2 bg-white/90 rounded-3xl p-4 border-2 border-rose-200">
            {[1, 2].map((n) => (
              <motion.div key={n} animate={floatAnim(n * 0.2)}>
                <VisualIllustration name="apple" size={60} />
              </motion.div>
            ))}
          </div>
          {showSecond && (
            <>
              <span className="text-4xl font-extrabold text-sky-700">+</span>
              <motion.div
                initial={reducedMotion ? false : { x: 26, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="flex gap-2 bg-white/90 rounded-3xl p-4 border-2 border-emerald-200"
              >
                {[1, 2, 3].map((n) => (
                  <motion.div key={n} animate={floatAnim(n * 0.25)}>
                    <VisualIllustration name="apple" size={60} />
                  </motion.div>
                ))}
              </motion.div>
            </>
          )}
        </div>
        {showEq && (
          <div className="bg-pastel-mint px-6 py-2 rounded-full font-extrabold text-2xl text-emerald-900 shadow-sm">
            {localizeText('2 + 3 = 5 Apples!', lang)}
          </div>
        )}
      </div>
    );
  }

  // 3. Maths: Subtraction
  if (scene === 'sub_3_minus_1' || scene.includes('sub_5_minus_2')) {
    const total = scene === 'sub_3_minus_1' ? 3 : 5;
    const removed = scene === 'sub_3_minus_1' ? 1 : 2;
    const item = scene === 'sub_3_minus_1' ? 'cookie' : 'apple';
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {Array.from({ length: total }).map((_, i) => {
            const isGoing = i >= total - removed;
            return (
              <motion.div
                key={i}
                animate={
                  reducedMotion
                    ? { opacity: isGoing ? 0.28 : 1 }
                    : isGoing
                      ? { y: -14, opacity: 0.3, scale: 0.85 }
                      : { y: [0, -4, 0] }
                }
                transition={{ duration: 2.2, repeat: isGoing ? 0 : Infinity }}
                className={`p-3 rounded-3xl border-2 ${
                  isGoing ? 'border-dashed border-slate-300 bg-slate-50' : 'bg-white border-amber-200 shadow-sm'
                }`}
              >
                <VisualIllustration name={item} size={58} />
              </motion.div>
            );
          })}
        </div>
        <div className="bg-pastel-peach px-5 py-2 rounded-full font-extrabold text-orange-950 text-lg">
          {localizeText(`${total} − ${removed} = ${total - removed} left!`, lang)}
        </div>
      </div>
    );
  }

  if (scene === 'sub_birds_7_minus_3') {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-2 bg-sky-50 rounded-3xl p-4 border-2 border-sky-200">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const flies = n > 4;
            return (
              <motion.div
                key={n}
                animate={
                  reducedMotion
                    ? { opacity: flies ? 0.3 : 1 }
                    : flies
                      ? { y: -22, x: 10, opacity: 0.35 }
                      : { y: [0, -4, 0] }
                }
                transition={{ duration: 2.4, repeat: flies ? 0 : Infinity }}
              >
                <VisualIllustration name="bird" size={48} />
              </motion.div>
            );
          })}
        </div>
        <div className="bg-pastel-blue px-5 py-2 rounded-full font-extrabold text-sky-900">
          {localizeText('7 Birds − 3 Fly Away = 4 Birds Stay!', lang)}
        </div>
      </div>
    );
  }

  // 4. Maths: Multiplication Equal Groups
  if (scene === 'mult_2_groups_2' || scene === 'mult_total_6') {
    const groups = scene === 'mult_2_groups_2' ? 2 : 3;
    const perGroup = 2;
    const icon = scene === 'mult_2_groups_2' ? 'star' : 'cookie';
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-4">
          {Array.from({ length: groups }).map((_, g) => (
            <motion.div
              key={g}
              animate={floatAnim(g * 0.25)}
              className="bg-white rounded-3xl p-4 border-2 border-purple-200 flex gap-2 shadow-sm"
            >
              {Array.from({ length: perGroup }).map((__, k) => (
                <VisualIllustration key={k} name={icon} size={50} />
              ))}
            </motion.div>
          ))}
        </div>
        <div className="bg-pastel-lavender px-5 py-2 rounded-full font-extrabold text-purple-900 text-lg">
          {groups} × {perGroup} = {groups * perGroup}!
        </div>
      </div>
    );
  }

  // 5. Maths: Shapes & Size
  if (scene === 'shapes_everyday') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-5">
        {[
          { ill: 'clock_circle', label: 'Circle = Clock' },
          { ill: 'window_square', label: 'Square = Window' },
          { ill: 'pizza_triangle', label: 'Triangle = 3 Corners' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            animate={floatAnim(i * 0.2)}
            className="bg-white rounded-3xl p-4 border-2 border-sky-100 flex flex-col items-center gap-2 shadow-sm"
          >
            <VisualIllustration name={item.ill} size={62} />
            <span className="font-extrabold text-xs text-slate-700">{localizeText(item.label, lang)}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'size_compare') {
    return (
      <div className="flex flex-wrap items-end justify-center gap-8">
        <motion.div animate={floatAnim(0)} className="flex flex-col items-center gap-2">
          <VisualIllustration name="elephant" size={92} />
          <span className="px-3 py-1 rounded-full bg-pastel-lavender font-extrabold text-sm text-purple-900">
            {localizeText('BIG Elephant', lang)}
          </span>
        </motion.div>
        <motion.div animate={floatAnim(0.3)} className="flex flex-col items-center gap-2">
          <VisualIllustration name="mouse" size={50} />
          <span className="px-3 py-1 rounded-full bg-pastel-peach font-extrabold text-sm text-orange-950">
            {localizeText('SMALL Mouse', lang)}
          </span>
        </motion.div>
      </div>
    );
  }

  // 6. Maths: Patterns & Everyday Maths
  if (scene === 'pattern_story') {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-wrap items-center justify-center gap-2 bg-white rounded-3xl p-4 border-2 border-amber-100">
          {['apple', 'banana', 'apple', 'banana'].map((f, i) => (
            <motion.div key={i} animate={floatAnim(i * 0.15)}>
              <VisualIllustration name={f} size={52} />
            </motion.div>
          ))}
          <span className="text-2xl font-extrabold text-purple-600 mx-1">→</span>
          <motion.div animate={floatAnim(0.6)} className="ring-4 ring-emerald-300 rounded-2xl p-1">
            <VisualIllustration name="apple" size={52} />
          </motion.div>
        </div>
        <div className="flex items-center gap-3 bg-white/90 px-5 py-2.5 rounded-2xl border border-sky-100">
          <div className="h-4 w-36 bg-sky-400 rounded-full" />
          <span className="text-xs font-extrabold text-sky-900">{localizeText('Longer', lang)}</span>
          <div className="h-4 w-16 bg-amber-300 rounded-full" />
          <span className="text-xs font-extrabold text-amber-900">{localizeText('Shorter', lang)}</span>
        </div>
      </div>
    );
  }

  if (scene === 'everyday_coins') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-5">
        <div className="bg-white rounded-3xl p-4 border-2 border-amber-200 flex items-center gap-3 shadow-sm">
          <VisualIllustration name="banana" size={50} />
          <span className="font-extrabold text-lg text-amber-900">3 +</span>
          <VisualIllustration name="apple" size={50} />
          <span className="font-extrabold text-lg text-amber-900">{localizeText('2 = 5 Coins', lang)}</span>
        </div>
        <div className="bg-white rounded-3xl p-4 border-2 border-sky-200 flex flex-col items-center gap-1 shadow-sm">
          <VisualIllustration name="clock_circle" size={56} />
          <span className="font-extrabold text-xs text-sky-900">{localizeText('9:00 o-clock', lang)}</span>
        </div>
      </div>
    );
  }

  // 7. English: Alphabet, Vowels, Colors, Sentences
  if (scene === 'abc_apple_story' || scene === 'abc_ball_cat_story' || scene === 'abc_case_story') {
    const items =
      scene === 'abc_apple_story'
        ? [{ ch: 'Aa', word: 'Apple', ill: 'apple' }]
        : scene === 'abc_ball_cat_story'
          ? [
              { ch: 'Bb', word: 'Ball', ill: 'ball' },
              { ch: 'Cc', word: 'Cat', ill: 'cat' },
            ]
          : [
              { ch: 'A a', word: 'Twins', ill: 'letter_A' },
              { ch: 'Ss', word: 'Sun', ill: 'sun' },
            ];
    return (
      <div className="flex flex-wrap justify-center gap-5">
        {items.map((it, i) => (
          <motion.div
            key={it.ch}
            animate={floatAnim(i * 0.25)}
            className="bg-white rounded-3xl p-5 border-2 border-rose-200 flex items-center gap-4 shadow-soft"
          >
            <div className="w-16 h-16 rounded-2xl bg-pastel-pink flex items-center justify-center text-3xl font-extrabold text-rose-900">
              {it.ch}
            </div>
            <VisualIllustration name={it.ill} size={62} />
            <span className="font-extrabold text-xl text-slate-800">
              {it.word === 'Twins' ? localizeText('Twins', lang) : it.word}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'vowels_five' || scene === 'word_cat_build') {
    return scene === 'vowels_five' ? (
      <div className="flex flex-wrap justify-center gap-3">
        {['A', 'E', 'I', 'O', 'U'].map((v, i) => (
          <motion.div
            key={v}
            animate={floatAnim(i * 0.15)}
            className="w-16 h-16 rounded-3xl bg-pastel-pink border-2 border-rose-300 flex items-center justify-center text-3xl font-extrabold text-rose-900 shadow-soft"
          >
            {v}
          </motion.div>
        ))}
      </div>
    ) : (
      <div className="flex items-center justify-center gap-3">
        {['C', 'A', 'T'].map((ch, i) => (
          <motion.div
            key={ch}
            animate={floatAnim(i * 0.2)}
            className="w-14 h-14 rounded-2xl bg-pastel-lavender border-2 border-purple-300 flex items-center justify-center text-2xl font-extrabold text-purple-900"
          >
            {ch}
          </motion.div>
        ))}
        <span className="text-2xl font-extrabold text-slate-500">=</span>
        <VisualIllustration name="cat" size={68} />
      </div>
    );
  }

  if (scene === 'colors_rainbow' || scene === 'everyday_words_scene') {
    return scene === 'colors_rainbow' ? (
      <div className="flex flex-wrap justify-center gap-4">
        {[
          { ill: 'banana', tag: 'Yellow Fruit' },
          { ill: 'strawberry', tag: 'Red Fruit' },
          { ill: 'carrot', tag: 'Vegetable' },
          { ill: 'broccoli', tag: 'Green Veggie' },
        ].map((x, i) => (
          <motion.div
            key={x.tag}
            animate={floatAnim(i * 0.15)}
            className="bg-white rounded-3xl p-3 border border-amber-100 flex flex-col items-center gap-1 shadow-sm"
          >
            <VisualIllustration name={x.ill} size={52} />
            <span className="text-xs font-extrabold text-slate-700">{localizeText(x.tag, lang)}</span>
          </motion.div>
        ))}
      </div>
    ) : (
      <div className="flex flex-wrap justify-center gap-4">
        {[
          { ill: 'eyes', label: 'Eyes → See' },
          { ill: 'ears', label: 'Ears → Hear' },
          { ill: 'hands', label: 'Hands → Hold' },
        ].map((x, i) => (
          <motion.div
            key={x.label}
            animate={floatAnim(i * 0.2)}
            className="bg-white rounded-3xl p-4 border border-purple-100 flex flex-col items-center gap-1 shadow-sm"
          >
            <VisualIllustration name={x.ill} size={56} />
            <span className="text-xs font-extrabold text-slate-700">{localizeText(x.label, lang)}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'sentence_dog_runs' || scene === 'polite_words') {
    return scene === 'sentence_dog_runs' ? (
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {['I', 'see', 'a', 'cat'].map((w, i) => (
            <motion.span
              key={w}
              animate={floatAnim(i * 0.12)}
              className="px-4 py-2 rounded-2xl bg-white border-2 border-purple-200 font-extrabold text-lg text-purple-900"
            >
              {w}
            </motion.span>
          ))}
        </div>
        <VisualIllustration name="cat" size={64} />
      </div>
    ) : (
      <div className="flex flex-wrap items-center justify-center gap-5">
        <div className="bg-white rounded-3xl p-4 border-2 border-rose-200 flex items-center gap-3">
          <VisualIllustration name="heart" size={52} />
          <span className="font-extrabold text-rose-900 text-lg">"Thank you!"</span>
        </div>
        <div className="bg-white rounded-3xl p-4 border-2 border-emerald-200 flex items-center gap-3">
          <VisualIllustration name="tree" size={52} />
          <VisualIllustration name="ball" size={44} />
        </div>
      </div>
    );
  }

  // 8. GK: Animals, Seasons, Transport, Home Objects, Helpers, Good Habits
  if (scene === 'farm_animals_sounds') {
    return (
      <div className="flex flex-wrap justify-center gap-4">
        {[
          { ill: 'cow', txt: 'Moo!', audio: '/audio/animals/cow.mp3' },
          { ill: 'cat', txt: 'Meow!', audio: '/audio/animals/cat.mp3' },
          { ill: 'dog', txt: 'Woof!', audio: '/audio/animals/dog.mp3' },
          { ill: 'duck', txt: 'Quack!', audio: '/audio/animals/duck.mp3' },
          { ill: 'bird', txt: 'Bird', audio: '/audio/animals/bird.mp3' },
        ].map((a, i) => (
          <motion.button
            key={a.ill}
            type="button"
            onClick={() => playClip(a.audio)}
            animate={floatAnim(i * 0.2)}
            className="bg-white hover:bg-pastel-mint/40 rounded-3xl p-3.5 border-2 border-emerald-100 hover:border-emerald-300 flex flex-col items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <VisualIllustration name={a.ill} size={56} />
            <span className="px-3 py-0.5 rounded-full bg-pastel-mint font-extrabold text-xs text-emerald-900">
              🔊 {localizeText(a.txt, lang)}
            </span>
          </motion.button>
        ))}
      </div>
    );
  }

  if (scene === 'seasons_four') {
    return (
      <div className="flex flex-wrap justify-center gap-4">
        {[
          { ill: 'umbrella', label: 'Rain = Umbrella' },
          { ill: 'sun_hat', label: 'Summer = Sun Hat' },
          { ill: 'sweater', label: 'Winter = Sweater' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            animate={floatAnim(i * 0.2)}
            className="bg-white rounded-3xl p-4 border border-sky-100 flex flex-col items-center gap-1.5 shadow-sm"
          >
            <VisualIllustration name={s.ill} size={58} />
            <span className="text-xs font-extrabold text-slate-700">{localizeText(s.label, lang)}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'transport_scene' || scene === 'home_objects') {
    const cards =
      scene === 'transport_scene'
        ? [
            { ill: 'bus', label: 'Land: Bus' },
            { ill: 'boat', label: 'Water: Boat' },
            { ill: 'airplane', label: 'Sky: Airplane' },
          ]
        : [
            { ill: 'cup', label: 'Cup → Drink' },
            { ill: 'toothbrush', label: 'Brush → Teeth' },
            { ill: 'book_rect', label: 'Book → Read' },
          ];
    return (
      <div className="flex flex-wrap justify-center gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            animate={floatAnim(i * 0.2)}
            className="bg-white rounded-3xl p-4 border border-amber-100 flex flex-col items-center gap-1.5 shadow-sm"
          >
            <VisualIllustration name={c.ill} size={60} />
            <span className="text-xs font-extrabold text-slate-700">{localizeText(c.label, lang)}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'helpers_trio') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-5">
        {['doctor', 'teacher', 'farmer'].map((h, i) => (
          <motion.div key={h} animate={floatAnim(i * 0.25)} className="flex flex-col items-center gap-1.5">
            <VisualIllustration name={h} size={72} />
            <span className="font-extrabold text-sm capitalize text-slate-800 bg-white/90 px-3 py-0.5 rounded-full">
              {localizeText(h, lang)}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'good_habits' || scene === 'wash_hands_steps') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-4">
        <motion.div animate={floatAnim(0)}>
          <VisualIllustration name="water_drop" size={56} />
        </motion.div>
        <span className="text-xl font-extrabold text-slate-400">→</span>
        <motion.div animate={floatAnim(0.2)}>
          <VisualIllustration name="washing_hands" size={68} />
        </motion.div>
        <span className="text-xl font-extrabold text-slate-400">→</span>
        <motion.div animate={floatAnim(0.4)}>
          <VisualIllustration name="hands" size={62} />
        </motion.div>
      </div>
    );
  }

  // 9. EVS: Plants, Water, Waste Bins, Traffic Light, Brushing, Animal Homes, Day & Night
  if (scene.includes('plant_') || scene === 'water_uses_story') {
    return (
      <div className="flex items-center justify-center gap-6">
        <motion.div animate={floatAnim(0)}>
          <VisualIllustration name="sun" size={64} />
        </motion.div>
        <motion.div animate={floatAnim(0.2)}>
          <VisualIllustration name="plant_full" size={96} />
        </motion.div>
        <motion.div animate={floatAnim(0.4)}>
          <VisualIllustration name="water_drop" size={60} />
        </motion.div>
      </div>
    );
  }

  if (scene === 'waste_bins_story') {
    return (
      <div className="flex items-center justify-center gap-8">
        <motion.div animate={floatAnim(0)} className="flex flex-col items-center gap-1.5">
          <VisualIllustration name="banana" size={50} />
          <span className="text-lg font-bold text-emerald-700">↓</span>
          <VisualIllustration name="bin_green" size={76} />
        </motion.div>
        <motion.div animate={floatAnim(0.25)} className="flex flex-col items-center gap-1.5">
          <VisualIllustration name="paper_sheet" size={50} />
          <span className="text-lg font-bold text-sky-700">↓</span>
          <VisualIllustration name="bin_blue" size={76} />
        </motion.div>
      </div>
    );
  }

  if (scene === 'traffic_light_story') {
    return (
      <div className="flex items-center justify-center gap-6">
        <div className="bg-slate-800 p-3 rounded-3xl flex flex-col gap-2.5 border-4 border-slate-600 shadow-md">
          <motion.div
            animate={reducedMotion ? undefined : { opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-10 h-10 rounded-full bg-rose-500"
          />
          <div className="w-10 h-10 rounded-full bg-amber-300" />
          <div className="w-10 h-10 rounded-full bg-emerald-400" />
        </div>
        <div className="text-left space-y-1.5 font-extrabold text-base">
          <div className="text-rose-700">{localizeText('● Red = STOP', lang)}</div>
          <div className="text-amber-700">{localizeText('● Yellow = WAIT', lang)}</div>
          <div className="text-emerald-700">{localizeText('● Green = GO', lang)}</div>
        </div>
      </div>
    );
  }

  if (scene === 'brush_teeth_steps') {
    return (
      <div className="flex items-center justify-center gap-4">
        <motion.div animate={floatAnim(0)}>
          <VisualIllustration name="toothbrush" size={70} />
        </motion.div>
        <span className="text-2xl font-bold text-slate-400">→</span>
        <motion.div animate={floatAnim(0.2)}>
          <VisualIllustration name="water_drop" size={62} />
        </motion.div>
        <span className="text-2xl font-bold text-slate-400">→</span>
        <motion.div animate={floatAnim(0.4)}>
          <VisualIllustration name="smile_teeth" size={70} />
        </motion.div>
      </div>
    );
  }

  if (scene === 'animal_homes_story') {
    return (
      <div className="flex flex-wrap justify-center gap-4">
        {[
          { a: 'fish', h: 'water_drop', label: 'Fish → Water' },
          { a: 'bird', h: 'nest', label: 'Bird → Nest' },
          { a: 'dog', h: 'house', label: 'Dog → Home' },
        ].map((p, i) => (
          <motion.div
            key={p.label}
            animate={floatAnim(i * 0.2)}
            className="bg-white rounded-3xl p-3.5 border border-emerald-100 flex flex-col items-center gap-2 shadow-sm"
          >
            <div className="flex items-center gap-1.5">
              <VisualIllustration name={p.a} size={46} />
              <span className="font-bold text-slate-400">→</span>
              <VisualIllustration name={p.h} size={46} />
            </div>
            <span className="text-xs font-extrabold text-slate-700">{localizeText(p.label, lang)}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (scene === 'day_night_story') {
    return (
      <div className="flex flex-wrap justify-center gap-6">
        <motion.div
          animate={floatAnim(0)}
          className="bg-amber-50 rounded-3xl p-4 border-2 border-amber-200 flex flex-col items-center gap-2"
        >
          <VisualIllustration name="sun" size={64} />
          <span className="text-sm font-extrabold text-amber-900">{localizeText('Daytime: Sun', lang)}</span>
        </motion.div>
        <motion.div
          animate={floatAnim(0.3)}
          className="bg-indigo-50 rounded-3xl p-4 border-2 border-indigo-200 flex flex-col items-center gap-2"
        >
          <VisualIllustration name="moon_stars" size={64} />
          <span className="text-sm font-extrabold text-indigo-900">{localizeText('Nighttime: Moon & Stars', lang)}</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-5">
      <VisualIllustration name="sun" size={64} />
      <VisualIllustration name="star" size={72} />
      <VisualIllustration name="heart" size={64} />
    </div>
  );
};
