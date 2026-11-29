import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { addIngredient, emptyKitchen, equip, ingredients, mealFor, meals, prepare, readLunch, readyToServe, serveMeal } from '../src/features/games/restaurant/model.ts';
import { emptyShop, readLedger } from '../src/features/games/smoothie/model.ts';

test('each ticket can be made from its tray, in order, and served only after preparing the food', () => {
  for (const meal of meals) {
    let kitchen = emptyKitchen;
    for (const item of meal.recipe) {
      assert.ok(meal.pantry.includes(item) && ingredients[item].th && ingredients[item].en);
      assert.equal(prepare(meal, kitchen), kitchen);
      const wrong = meal.pantry.find(x => x !== item);
      assert.equal(addIngredient(meal, kitchen, wrong), kitchen);
      kitchen = addIngredient(meal, kitchen, item);
    }
    for (const [i,step] of meal.steps.entries()) {
      assert.equal(kitchen.step, i);
      assert.equal(kitchen.tool, null);
      assert.equal(prepare(meal, kitchen), kitchen);
      assert.equal(equip(meal, kitchen, meal.rack.find(t => t !== step.tool)), kitchen);
      assert.ok(meal.rack.includes(step.tool));
      kitchen = equip(meal, kitchen, step.tool);
      for (let turn = 0; turn < step.turns; turn++) {
        assert.equal(readyToServe(meal, kitchen), false);
        kitchen = prepare(meal, kitchen);
      }
    }
    assert.ok(readyToServe(meal, kitchen));
    assert.equal(prepare(meal, kitchen), kitchen);
  }
});
test('one finished ticket credits one meal and its coins, including an old restaurant save', () => {
  const legacy = readLunch('{"eaten":4}');
  const shop = readLedger('{"served":3,"coins":7}');
  const meal = mealFor(4);
  assert.equal(serveMeal(shop, legacy.eaten, 4, emptyKitchen), shop);
  const kitchen = { ...emptyKitchen, added: meal.recipe.length, step: meal.steps.length };
  const paid = serveMeal(shop, legacy.eaten, 4, kitchen);
  assert.equal(paid.mealsServed, 5);
  assert.equal(paid.coins, 7 + meal.coins);
  assert.equal(paid.earnedCoins, shop.earnedCoins);
  assert.equal(serveMeal(paid, legacy.eaten, 4, kitchen), paid);
  assert.deepEqual(readLedger(JSON.stringify(paid)), paid);
  assert.equal(serveMeal(emptyShop, 0, 1, kitchen), emptyShop);
  assert.deepEqual(readLunch('{bad'), { eaten: 0 });
});
test('every cooking ticket cycles back and has a photo, bilingual request and Thai customer voice', () => {
  const lines = JSON.parse(readFileSync('src/features/games/restaurant/lines.json','utf8'));
  meals.forEach((meal,i) => {
    assert.equal(mealFor(i + meals.length), meal);
    assert.ok(lines[meal.id]?.th && lines[meal.id].en);
    assert.ok(existsSync('public/games/vip/restaurant/' + meal.id + '.webp'));
    assert.ok(readFileSync('public/audio/th/restaurant/order-' + meal.id + '.mp3').length > 1000);
  });
});
