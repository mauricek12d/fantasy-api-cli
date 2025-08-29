// fetches NFL team + box score data from ESPN public endpoints (no key)
import axios from "axios";
const http = axios.create({ timeout: 10000 });

const TEAMS_URL = "https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams";
const WEEK_EVENTS_URL = (year, week) =>
  `https://sports.core.api.espn.com/v2/sports/football/leagues/nfl/seasons/${year}/types/2/weeks/${week}/events`;
const EVENT_SUMMARY_URL = (eventId) =>
  `https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=${eventId}`;

function inferPosition(basePos, line) {
  if (basePos) return basePos;
  if ((line.pass_yds || 0) > 0 || (line.pass_td || 0) > 0 || (line.ints || 0) > 0) return "QB";
  if ((line.receptions || 0) > 0) return "WR/TE";
  if ((line.rush_yds || 0) > 0 || (line.rush_td || 0) > 0) return "RB";
  return "";
}


export async function findEspnTeamId(teamQuery) {
  const { data } = await http.get(TEAMS_URL);
  const items = data?.sports?.[0]?.leagues?.[0]?.teams || [];
  const q = String(teamQuery).trim().toLowerCase();

  // try exact, then partial
  const tryMatch = (pred) => {
    for (const t of items) {
      const team = t.team;
      const variants = [
        team.abbreviation, team.name, team.shortDisplayName,
        team.displayName, team.location, `${team.location} ${team.name}`
      ].filter(Boolean).map(s => s.toLowerCase());
      if (pred(variants)) return { id: String(team.id), abbr: team.abbreviation, name: team.displayName };
    }
    return null;
  };
  return tryMatch(v => v.includes(q)) || tryMatch(v => v.some(x => x.includes(q)));
}

async function getWeekEvents(year, week) {
  const { data } = await http.get(WEEK_EVENTS_URL(year, week));
  const items = data?.items || [];
  return items.map(i => {
    const href = i.$ref || i.href || i;
    const id = String(href).split("/").pop();
    return id.replace(/\?.*$/, "");
  }).filter(Boolean);
}

async function getEventPlayers(eventId) {
  const { data } = await http.get(EVENT_SUMMARY_URL(eventId));
  const sides = data?.boxscore?.players || [];
  const out = [];

  for (const side of sides) {
    const teamAbbr = side?.team?.abbreviation;
    const categories = side?.statistics || [];

    const athleteIds = new Set();
    for (const cat of categories) for (const a of (cat.athletes || [])) if (a?.athlete?.id) athleteIds.add(a.athlete.id);

    for (const athleteId of athleteIds) {
      const base = {
        season: data?.header?.season?.year,
        week:   data?.header?.week,
        team:   teamAbbr,
        player_id: athleteId,
        player: "",
        position: ""
      };
      const line = { pass_yds:0, pass_td:0, ints:0, rush_yds:0, rush_td:0, rec_yds:0, rec_td:0, receptions:0 };

      for (const cat of categories) {
        const guy = (cat.athletes || []).find(a => a?.athlete?.id === athleteId);
        if (!guy) continue;

        if (!base.player)   base.player   = guy.athlete?.displayName || "Unknown";
        if (!base.position) base.position = guy.athlete?.position?.abbreviation || guy.athlete?.position?.name || "";

        const labels = cat?.labels || [];
        const stats  = guy?.stats  || [];

        for (let i = 0; i < stats.length; i++) {
          const label = (labels[i] || "").toUpperCase();
          const val   = Number(String(stats[i]).replace(/[^\d.-]/g, "")) || 0;

          if (cat.name === "passing") {
            if (label === "YDS") line.pass_yds = val;
            if (label === "TD")  line.pass_td  = val;
            if (label === "INT") line.ints     = val;
          } else if (cat.name === "rushing") {
            if (label === "YDS") line.rush_yds = val;
            if (label === "TD")  line.rush_td  = val;
          } else if (cat.name === "receiving") {
            if (label === "REC") line.receptions = val;
            if (label === "YDS") line.rec_yds    = val;
            if (label === "TD")  line.rec_td     = val;
          }
        }
      }

      out.push({ ...base, position: inferPosition(base.position, line), ...line });
    }
  }
  return out;
}

export async function fetchTeamWeekStats({ teamQuery, season, week }) {
  const team = await findEspnTeamId(teamQuery);
  if (!team) throw new Error("Unknown team. Try KC, BUF, DAL or a full team name.");

  const events = await getWeekEvents(season, week);
  const summaries = await Promise.allSettled(events.map(getEventPlayers));

  const allPlayers = summaries
    .filter(s => s.status === "fulfilled")
    .flatMap(s => s.value)
    .filter(p => p.team === team.abbr);

  // sum partial rows for the same player
  const merged = new Map();
  for (const p of allPlayers) {
    const key = p.player_id ?? `${p.player}-${p.team}`;
    const prev = merged.get(key) || {
      ...p,
      pass_yds:0, pass_td:0, ints:0, rush_yds:0, rush_td:0, rec_yds:0, rec_td:0, receptions:0
    };
    merged.set(key, {
      ...prev,
      player: p.player || prev.player,
      position: p.position || prev.position,
      pass_yds: prev.pass_yds + (p.pass_yds || 0),
      pass_td : prev.pass_td  + (p.pass_td  || 0),
      ints    : prev.ints     + (p.ints     || 0),
      rush_yds: prev.rush_yds + (p.rush_yds || 0),
      rush_td : prev.rush_td  + (p.rush_td  || 0),
      rec_yds : prev.rec_yds  + (p.rec_yds  || 0),
      rec_td  : prev.rec_td   + (p.rec_td   || 0),
      receptions: prev.receptions + (p.receptions || 0),
    });
  }

  return { team, rows: Array.from(merged.values()) };
}
