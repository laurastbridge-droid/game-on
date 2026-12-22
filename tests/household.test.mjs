import test from 'node:test';
import assert from 'node:assert/strict';
import {householdPlan,validateReset,overlayMeals} from '../public/household-schema.js';
function sample(){
 const days=Array.from({length:7},(_,i)=>({date:'2027-01-0'+(i+3),activity:'recovery',note:'PRIVATE',events:[{time:'18:00',title:'PRIVATE'}],meals:['breakfast','lunch','dinner'].map(type=>({type,name:type,kcal:null,protein:null,carbs:null,fat:null}))}));
 const mealPlan={start:days[0].date,servings:2,shopping:[{category:'Pantry',items:[{id:'rice',name:'500 g rice',staple:true,privateNote:'PRIVATE'}]}],days:days.map(d=>({...d,meals:d.meals.map(m=>({...m,ingredients:[{text:'100 g rice',item:'rice'},{text:'Water',item:null}],steps:['Cook.']}))}))};
 // Day 7 = 2027-01-09; Sunday through Saturday
 return {days,mealPlan,review:{reflection:'PRIVATE'}};
}
test('only household fields cross boundary; null nutrition is preserved',()=>{
 const j=sample(),p=validateReset(j);assert.equal(p.days.length,7);assert.equal(p.days[0].meals[0].kcal,null);
 assert(!JSON.stringify(p).includes('PRIVATE'));assert(!('activity' in p.days[0]));assert.equal(p.days[0].meals[0].ingredients[1].item,null)
});
test('reject mismatched dates, names, macros and orphaned IDs',()=>{
 for (const change of [j=>j.mealPlan.days[0].date='2027-01-01',j=>j.mealPlan.days[0].meals[0].name='other',j=>j.mealPlan.days[0].meals[0].kcal=100,j=>j.mealPlan.days[0].meals[0].ingredients[0].item='missing']) {
  const j=sample();change(j);assert.throws(()=>validateReset(j));
 }
});
test('unchanged legacy import without mealPlan',()=>{const j=sample();delete j.mealPlan;assert.equal(validateReset(j),null)});
test('shared replacements affect planned display not actual or historical plan',()=>{
 const j=sample(),p=householdPlan(j.mealPlan);const personal=j.days[0];p.days[0].meals[0].name='new breakfast';
 assert.equal(overlayMeals(personal,p,personal.date,personal.date)[0].name,'new breakfast');
 assert.equal(overlayMeals(personal,p,personal.date,'2027-01-04')[0].name,'breakfast');assert.equal(personal.meals[0].name,'breakfast');
});
