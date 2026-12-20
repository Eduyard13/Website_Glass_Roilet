// Public configurator's tariff parameters, independently expressed as a rate table.
// The configurable deduction is applied once, after the reference whole-ruble total.
export const previewDeduction = 25;
const FOAM = [
  [250, 1.3, 3000, 1000],
  [285, 1.2, 2700, 500],
  [225, 1.3, 6500, 1000],
  [280, 1.3, 6100, 500],
];
const EXTRUDED = [
  [120, 1.2, 3300, 1000],
  [145, 1.2, 2300, 1000],
  [125, 1.2, 6500, 1000],
  [150, 1.3, 5500, 0],
];
export function metalRange(drive) {
  return drive === 'manual' ? {minWidth: 400, maxWidth: 3000, maxHeight: 3000}
    : {minWidth: 630, maxWidth: 5000, maxHeight: 3500};
}
export function metalQuote({width: w, height: h, profile, drive, mount, finish}) {
  if (!['foam','extruded'].includes(profile) || !['manual','switch','remote'].includes(drive)
      || !['overlay','inset'].includes(mount) || !['white','brown','silver','grey','beige','ral','print'].includes(finish)) return null;
  const {minWidth,maxWidth,maxHeight} = metalRange(drive);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < minWidth || w > maxWidth || h < 400 || h > maxHeight) return null;
  const inset = Number(mount === 'inset'), electric = drive !== 'manual';
  const bump = drive === 'switch' ? 600 : drive === 'remote' ? 5000 : 0;
  let [divisor, perim, base, tall] = (profile === 'foam' ? FOAM : EXTRUDED)[2*Number(electric)+inset];
  let wide = 2.1, add = h >= 2000 ? tall : 0;
  if (profile === 'foam') {
    if (!electric && w >= 2400) divisor = !inset ? 200 : w >= 3000 && h >= 2500 ? 215 : 225;
    if (electric && !inset) {
      if (w >= 2400) divisor = 185;
      if (w >= 3200) [divisor,base] = [105,8500];
      if (w >= 4000) [wide,perim,add] = [1,2.7,h >= 1500 ? (w-3950)*60 : 0];
      if (w >= 4500) [divisor,wide,perim,add] = [80,2.3,1.1,h >= 1500 ? (w-4900)*35 : 0];
      if (w >= 5000) [divisor,wide,perim,add] = [90,2.3,1.6,h >= 1500 ? (w-4000)*10 : 0];
    }
    if (electric && inset) {
      if (w >= 2300) divisor = 250;
      if (w >= 2400) divisor = 230;
      if (w >= 3200) divisor = 120;
      if (w >= 4000 && h >= 1500) add = (w-4100)*13;
      if (w >= 4500) [divisor,wide,add] = [105,2.4,h >= 1500 ? (w-4800)*30 : 0];
      if (w >= 5000) [divisor,wide,add] = [115,2.7,h >= 2000 ? (w-4800)*50 : 0];
    }
  } else {
    if (!electric && inset && w >= 3000 && h >= 2500) divisor = 135;
    if (electric && !inset && w >= 3500) {
      [divisor,wide] = [90,2.4];
      if (h >= 1500) add = w >= 4500 ? (w-3200)*20 : (w-2950)*10;
    }
    if (electric && inset) {
      if (w >= 3000) { divisor = 140; if (h >= 1500) add = (w-2900)*20; }
      if (w >= 3200 && h >= 1500) add = (w-3000)*15;
      if (w >= 3500) [divisor,add] = [120,0];
      if (w >= 4000) [divisor,wide,base,add] = [90,.1,5000,h >= 2000 ? (w-3450)*12 : 0];
    }
  }
  const coatingRate = finish === 'print' ? 4000 : finish === 'ral' ? 3000 : 0;
  const extra = Math.max(coatingRate,(w/1000)*(h/1000)*coatingRate);
  const items = Math.floor(w*h/divisor + (w*wide+h)*perim + base + bump + add);
  return Math.floor((items+extra)*1.09) - previewDeduction;
}
