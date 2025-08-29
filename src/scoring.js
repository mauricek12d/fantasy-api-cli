const presets = {
  standard: { passYds: 1/25, passTd: 4, interception: -2, rushYds: 1/10, rushTd: 6, recYds: 1/10, recTd: 6, reception: 0 },
  ppr:      { passYds: 1/25, passTd: 4, interception: -2, rushYds: 1/10, rushTd: 6, recYds: 1/10, recTd: 6, reception: 1 },
};

export function calcFantasyPoints(row, preset = "ppr") {
  const s = presets[preset] || presets.ppr;
  const passPts = (Number(row.pass_yds)*s.passYds) + (Number(row.pass_td)*s.passTd) + (Number(row.ints)*s.interception);
  const rushPts = (Number(row.rush_yds)*s.rushYds) + (Number(row.rush_td)*s.rushTd);
  const recPts  = (Number(row.rec_yds)*s.recYds)  + (Number(row.rec_td)*s.recTd)  + (Number(row.receptions)*s.reception);
  return +(passPts + rushPts + recPts).toFixed(2);
}
