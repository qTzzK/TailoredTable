'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import Icon from '@/components/Icon';
import type { MenuMeal, SampleWeek } from '@/lib/site-content';

/**
 * A week of menus set on one sheet: the week's name between two arrows that
 * turn to the other week, the meals as tabs, and one meal's days showing at a
 * time. Every meal of both weeks is in the page; the ones not chosen are
 * hidden.
 */
export default function WeekMenu({ weeks }: { weeks: SampleWeek[] }) {
  const base = useId();
  const [weekIndex, setWeekIndex] = useState(0);
  const [mealId, setMealId] = useState<MenuMeal['id']>(weeks[0]?.meals[0]?.id ?? 'dinner');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const week = weeks[weekIndex];
  if (!week) return null;

  // A week without the chosen meal (the second week has no breakfast) opens
  // on its first meal instead.
  const meal = week.meals.find(m => m.id === mealId) ?? week.meals[0];
  const tabId = (id: string) => `${base}-tab-${id}`;
  const panelId = (w: number, id: string) => `${base}-panel-${w}-${id}`;
  const atStart = weekIndex === 0;
  const atEnd = weekIndex === weeks.length - 1;

  const turn = (direction: 1 | -1) => {
    const next = weekIndex + direction;
    if (next < 0 || next >= weeks.length) return;
    setWeekIndex(next);
  };

  // Arrow keys move along the tabs and choose as they go; Home and End jump
  // to either end.
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = week.meals.length;
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setMealId(week.meals[target].id);
    tabs.current[target]?.focus();
  };

  return (
    <div className="week-menu">
      <div className="week-head">
        <button
          type="button"
          className="week-turn"
          aria-label="Previous week"
          // aria-disabled rather than disabled, so focus stays on the button
          // when the visitor reaches the first week.
          aria-disabled={atStart}
          onClick={() => turn(-1)}
        >
          <Icon name="arrow-left" />
        </button>
        <h3 className="week-title" aria-live="polite">
          {week.title}
        </h3>
        <button
          type="button"
          className="week-turn"
          aria-label="Next week"
          aria-disabled={atEnd}
          onClick={() => turn(1)}
        >
          <Icon name="arrow-right" />
        </button>
      </div>

      <div className="week-tabs" role="tablist" aria-label={`Meals, ${week.title.toLowerCase()}`}>
        {week.meals.map((m, i) => {
          const selected = m.id === meal.id;
          return (
            <button
              key={m.id}
              ref={el => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tabId(m.id)}
              className="week-tab"
              aria-selected={selected}
              aria-controls={panelId(weekIndex, m.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setMealId(m.id)}
              onKeyDown={event => onTabKey(event, i)}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <div className="week-panels">
        {weeks.flatMap((w, wi) =>
          w.meals.map(m => {
            const shown = wi === weekIndex && m.id === meal.id;
            return (
              <div
                key={`${wi}-${m.id}`}
                role="tabpanel"
                id={panelId(wi, m.id)}
                aria-labelledby={tabId(m.id)}
                className="week-panel"
                hidden={!shown}
                tabIndex={0}
              >
                {/* role="list" because Safari drops list semantics when list-style is none. */}
                <ul role="list" className="week-dishes">
                  {m.dishes.map((d, j) => (
                    <li className="week-dish" key={j}>
                      {d.when && <span className="dish-when">{d.when}</span>}
                      <span className="dish-name">{d.dish}</span>
                      {d.sides && <span className="dish-sides">{d.sides}</span>}
                      <span className="dish-macros">
                        {d.calories}&nbsp;cal · {d.protein}&nbsp;g protein
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          }),
        )}
      </div>

      <p className="week-note">Calories and protein are my estimates, per serving.</p>
    </div>
  );
}
