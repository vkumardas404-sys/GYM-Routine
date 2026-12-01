import React from 'react';
import { DietType, Language, MealSlot, ShiftPhase } from '../types';

interface DesiDietViewProps {
  meals: MealSlot[];
  diet: DietType;
  phase: ShiftPhase;
  lang: Language;
}

export const DesiDietView: React.FC<DesiDietViewProps> = ({
  meals,
  diet,
  phase,
  lang,
}) => {
  const h = lang === 'hinglish';

  const boosters = [
    {
      item: h ? 'Paneer (100g)' : 'Paneer / Cottage Cheese (100g)',
      protein: '18 g',
      useCase: h ? 'Dinner ya Lunch sabzi/bhurji me' : 'Lunch or post-gym dinner',
      tip: h ? 'Low-medium oil me banayein' : 'Pan-toss with minimal oil',
    },
    {
      item: h ? 'Soya Chunks (50g dry)' : 'Soya Chunks (50g dry)',
      protein: '26 g',
      useCase: h ? 'Sabzi ya Pulao/Chawal ke sath' : 'With Sabzi or Rice',
      tip: h ? 'Sabse sasta aur high protein ghar ka option' : 'Budget-friendly complete plant protein',
    },
    {
      item: h ? 'Gaadhi Daal (1.5 katori)' : 'Thick Daal (1.5 bowls)',
      protein: '11–13 g',
      useCase: h ? 'Moong, Masoor, Toor ya Chana Daal' : 'Moong, Masoor, Toor or Chana Daal',
      tip: h ? 'Paani zyada mat daalein, thodi gaadhi rakhein' : 'Cook thick rather than watery',
    },
    {
      item: h ? 'Dahi / Curd (200g katori)' : 'Home Curd / Dahi (200g)',
      protein: '7–8 g',
      useCase: h ? 'Lunch/Pre-shift meal ke sath' : 'With Mid-shift or Pre-shift meal',
      tip: h ? 'Digestion, pet thanda aur face glow ke liye' : 'Probiotic for gut health & clear skin',
    },
    {
      item: h ? 'Bhuna Chana (40g) + Peanuts (20g)' : 'Roasted Chana (40g) + Peanuts (20g)',
      protein: '13 g',
      useCase: h ? 'Duty par shaam/raat ke snack me' : 'Duty desk snack & pre-gym fuel',
      tip: h ? 'Biscuit aur namkeen ki jagah best replacement' : 'Replaces oily canteen snacks',
    },
    ...(diet !== 'veg'
      ? [
          {
            item: h ? 'Boiled Eggs (3 Whole + 2 Whites)' : 'Boiled Eggs (3 Whole + 2 Whites)',
            protein: '25 g',
            useCase: h ? 'Breakfast ya Post-Gym meal me' : 'Breakfast or Post-gym meal',
            tip: h ? 'Fastest absorption post-workout' : 'Fast-digesting complete protein',
          },
        ]
      : []),
    ...(diet === 'nonveg'
      ? [
          {
            item: h ? 'Home Chicken Curry/Grilled (120g)' : 'Home Chicken Curry/Grilled (120g)',
            protein: '28–30 g',
            useCase: h ? 'Post-Gym Dinner (kam tel me)' : 'Post-gym dinner (light oil)',
            tip: h ? 'Roti ya Chawal ke sath best' : 'Pairs directly with Roti or Rice',
          },
        ]
      : []),
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            {h
              ? 'Ghar ka Khana Plan: Daal, Roti, Chawal + Healthy Glow'
              : 'Home-Cooked Indian Meal Plan (Daal · Roti · Chawal)'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {h
              ? 'Aapko alag se mehenga diet ya whey protein lene ki zaroorat nahi hai. Sirf Daal-Roti-Chawal ke portion aur timing ko shift ke hisab se set karna hai.'
              : 'No fancy Western diet required. Adjust portion balance and add simple household protein pairings to your regular Daal, Roti, and Chawal.'}
          </p>
        </div>

        <div className="text-xs font-mono text-slate-600 whitespace-nowrap shrink-0">
          {phase === 'night'
            ? h
              ? 'Night Shift Digestive Timing'
              : 'Night Shift Digestive Timing'
            : h
            ? 'Day Shift Metabolic Timing'
            : 'Day Shift Metabolic Timing'}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          {h
            ? 'Thali Khane ka 3-Step Order (Pet Na Nikle & Chehra Fresh Dikhe)'
            : 'The 3-Step Thali Order (Lean Waist & Healthy Skin)'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-1">
            <div className="font-semibold text-emerald-700">
              {h ? '01. Pehle Kachha Salad' : '01. Raw Salad First'}
            </div>
            <p className="text-slate-600">
              {h
                ? 'Kheera, Gajar, Tamatar ya Chukandar pehle khayein. Iske fiber se sugar spike nahi hota aur skin par natural glow aata hai.'
                : 'Eat cucumber, carrot, tomato, or beet first. Fiber slows glucose spikes and keeps skin clear.'}
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-1">
            <div className="font-semibold text-slate-900">
              {h ? '02. Phir Daal + Protein Side' : '02. Thick Daal + Protein'}
            </div>
            <p className="text-slate-600">
              {h
                ? '1.5 katori Gaadhi Daal ke sath Paneer, Soya, Dahi ya Eggs khayein — isse muscles recover hoti hain.'
                : 'Eat 1.5 bowls of thick Daal paired with Paneer, Soya, Curd, or Eggs to protect muscle mass.'}
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-3.5 space-y-1">
            <div className="font-semibold text-slate-900">
              {h ? '03. Aakhir me Measured Roti/Chawal' : '03. Measured Roti or Chawal'}
            </div>
            <p className="text-slate-600">
              {h
                ? 'Ek saath Roti aur bhar ke Chawal dono mat lein. Ya 2 Roti + 1/2 bowl Chawal, ya sirf 1.5 bowl Chawal rakhein.'
                : 'Avoid stacking full plates of both Roti and Rice together. Stick to 2 Roti + half bowl Rice.'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        {meals.map((meal) => (
          <div key={meal.id} className="p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">{meal.slotName}</h3>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
                <span>{meal.time}</span>
                <span aria-hidden="true">·</span>
                <span>{meal.caloriesEstimate}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-semibold">{meal.proteinEstimate} Protein</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500">
                  {h ? 'Normal Ghar ka Plate' : 'Base Home Plate'}
                </div>
                <p className="text-slate-800 font-medium">{meal.baseDesiPlate}</p>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500">
                  {h ? 'Protein Add-On (Muscle Recovery)' : 'Protein Add-On (Muscle Recovery)'}
                </div>
                <p className="text-emerald-800 font-medium">{meal.proteinUpgrade}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs text-slate-600 leading-relaxed">
              <div>
                <span className="font-semibold text-slate-800">
                  {h ? 'Kyun Faydemand: ' : 'Benefit: '}
                </span>
                {meal.glowBenefit}
              </div>
              <div>
                <span className="font-semibold text-amber-800">
                  {h ? 'Kya Avoid Karein: ' : 'Avoid: '}
                </span>
                {meal.avoidNote}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            {h
              ? 'Kitchen Protein Boosters (Without Supplements)'
              : 'Everyday Indian Kitchen Protein Boosters'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-5">{h ? 'Food Item' : 'Food Item'}</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Protein</th>
                <th className="py-2.5 px-4">{h ? 'Kab Khayein' : 'Best Meal Slot'}</th>
                <th className="py-2.5 px-5">{h ? 'Prep Note' : 'Prep Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {boosters.map((b) => (
                <tr key={b.item} className="hover:bg-slate-50/50">
                  <td className="py-3 px-5 font-medium text-slate-900">{b.item}</td>
                  <td className="py-3 px-4 font-mono text-emerald-700 font-semibold tabular-nums whitespace-nowrap">
                    {b.protein}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{b.useCase}</td>
                  <td className="py-3 px-5 text-slate-600">{b.tip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
