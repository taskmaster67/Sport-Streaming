import { MatchItem } from '../types/sports';

const CRICKET_BALL_POOL = ['0', '1', '1', '2', '4', '1', '6', '0', '1', '4', '2', '1'];

const CRICKET_SNIPPETS: Record<string, string[]> = {
  '0': [
    'Sharp bumper just outside off, batter lets it sail through to the keeper.',
    'Tight yorker jammed straight back to the bowler. No run.',
  ],
  '1': [
    'Driven cleanly down to long-off for a comfortable single.',
    'Tucked off the hips toward deep square leg to rotate strike.',
  ],
  '2': [
    'Placed into the vacant cover gap, quick running brings back two.',
    'Lofted safely over backward point; boundary rider cuts it off.',
  ],
  '4': [
    'Cracked off the middle of the bat straight past mid-on for four!',
    'Deft late cut beats short third man and races into the ropes.',
  ],
  '6': [
    'Launched high and handsome over deep mid-wicket! Huge roar from the crowd.',
    'Picked the length early and deposited it straight into the sight screen!',
  ],
};

function formatOvers(overs: number, balls: number): string {
  return `${overs}.${balls}`;
}

export function advanceLiveMatch(match: MatchItem): MatchItem {
  if (match.status !== 'live' || !match.simState) return match;

  if (match.sport === 'Cricket' && match.simState.cricketRuns !== undefined) {
    let runs = match.simState.cricketRuns;
    let wickets = match.simState.cricketWickets ?? 4;
    let overs = match.simState.cricketOvers ?? 18;
    let balls = match.simState.cricketBalls ?? 2;
    const isT10 = match.matchFormat.includes('T10') || match.tournament.includes('T10');
    const maxOvers = isT10 ? 10 : 20;
    const maxBalls = maxOvers * 6;
    const target = match.simState.cricketTarget ?? (isT10 ? 135 : 200);

    // Reset smoothly after innings limit or reaching target so demo stays alive
    if (overs >= maxOvers || runs >= target) {
      runs = isT10 ? 96 : Math.max(120, target - 42);
      wickets = 3;
      overs = isT10 ? 7 : 15;
      balls = 1;
    }

    const outcome =
      CRICKET_BALL_POOL[Math.floor(Math.random() * CRICKET_BALL_POOL.length)];
    const addRuns = parseInt(outcome, 10);
    runs += addRuns;
    balls += 1;
    if (balls >= 6) {
      balls = 0;
      overs += 1;
    }

    const totalOversFloat = overs + balls / 6;
    const remainingBalls = Math.max(0, maxBalls - (overs * 6 + balls));
    const needed = Math.max(0, target - runs);
    const crr = totalOversFloat > 0 ? (runs / totalOversFloat).toFixed(2) : '0.00';
    const rrr = remainingBalls > 0 ? ((needed / remainingBalls) * 6).toFixed(2) : '0.00';
    const overStr = formatOvers(overs, balls);

    const snippets = CRICKET_SNIPPETS[outcome] ?? CRICKET_SNIPPETS['1'];
    const text = snippets[Math.floor(Math.random() * snippets.length)];

    const nextRecent = [...(match.recentBalls ?? []), outcome].slice(-6);
    const nextProb = Math.max(
      24,
      Math.min(96, Math.round(52 + (target - needed - runs / 2) * 0.1 + (needed <= 12 ? 25 : 0)))
    );

    const statusLine =
      needed <= 0
        ? `${match.home.name} clinch the thriller — reset in progress`
        : `${match.home.name} need ${needed} runs from ${remainingBalls} balls`;

    return {
      ...match,
      home: {
        ...match.home,
        score: `${runs}/${wickets}`,
        subScore: `${overStr} ov`,
      },
      clockLabel: `${overStr} OV`,
      crr,
      rrr,
      statusLine,
      winProbHome: nextProb,
      recentBalls: nextRecent,
      simState: {
        ...match.simState,
        cricketRuns: runs,
        cricketWickets: wickets,
        cricketOvers: overs,
        cricketBalls: balls,
      },
      commentary: [
        {
          id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          marker: overStr,
          tag: outcome === '4' || outcome === '6' ? outcome : 'INFO',
          text,
          timestamp: 'Just now',
        },
        ...match.commentary.slice(0, 7).map((item, idx) =>
          idx === 0 ? { ...item, timestamp: '1 min ago' } : item
        ),
      ],
    };
  }

  if (match.sport === 'Football') {
    let min = (match.simState.footballMinute ?? 68) + 1;
    let homeGoals = match.simState.footballHomeGoals ?? 2;
    let awayGoals = match.simState.footballAwayGoals ?? 1;

    if (min > 89) {
      min = 60;
      if (match.id === 'spl-nas-hil') {
        homeGoals = 1;
        awayGoals = 1;
      } else if (match.id === 'laliga-rma-fcb' || match.id === 'ucl-rma-mci') {
        homeGoals = 2;
        awayGoals = 2;
      } else if (match.id === 'bundesliga-fcb-bvb') {
        homeGoals = 3;
        awayGoals = 1;
      } else {
        homeGoals = 2;
        awayGoals = 1;
      }
    }

    const roll = Math.random();
    let newComment: MatchItem['commentary'][number] | null = null;
    if (roll > 0.92) {
      homeGoals += 1;
      newComment = {
        id: `f-${Date.now()}`,
        marker: `${min}'`,
        tag: 'GOAL',
        text: `GOAL! Fast counter-attack finished cleanly inside the far post for ${match.home.name}.`,
        timestamp: 'Just now',
      };
    } else if (roll < 0.06) {
      awayGoals += 1;
      newComment = {
        id: `f-${Date.now()}`,
        marker: `${min}'`,
        tag: 'GOAL',
        text: `GOAL! Sharp header off a curling set-piece delivery levels it for ${match.away.name}.`,
        timestamp: 'Just now',
      };
    }

    return {
      ...match,
      home: {
        ...match.home,
        score: String(homeGoals),
        subScore: `${min}'`,
      },
      away: {
        ...match.away,
        score: String(awayGoals),
      },
      clockLabel: `${min}'`,
      statusLine:
        homeGoals === awayGoals
          ? `2nd Half · Level at ${homeGoals}–${awayGoals}`
          : homeGoals > awayGoals
          ? `2nd Half · ${match.home.name} lead`
          : `2nd Half · ${match.away.name} lead`,
      winProbHome: homeGoals > awayGoals ? 68 : homeGoals === awayGoals ? 50 : 34,
      simState: {
        ...match.simState,
        footballHomeGoals: homeGoals,
        footballAwayGoals: awayGoals,
        footballMinute: min,
      },
      commentary: newComment
        ? [newComment, ...match.commentary.slice(0, 6)]
        : match.commentary,
    };
  }

  if (match.sport === 'Kabaddi') {
    let homePts = match.simState.kabaddiHomePts ?? 34;
    let awayPts = match.simState.kabaddiAwayPts ?? 31;
    let min = match.simState.kabaddiMinute ?? 33;

    min = min >= 39 ? 31 : min + 1;
    const roll = Math.random();
    let tagText = '';
    if (roll > 0.45) {
      const add = roll > 0.85 ? 2 : 1;
      homePts += add;
      tagText =
        add === 2
          ? 'Two-point raid! Clean escape across the mid-line under pressure.'
          : 'Touch point picked cleanly on the left-in defender.';
    } else {
      awayPts += 1;
      tagText = 'Sharp ankle hold locks the raider on the mat for a tackle point.';
    }

    if (homePts > 46 || awayPts > 46) {
      homePts = 32;
      awayPts = 30;
    }

    const leftMin = Math.max(1, 40 - min);
    return {
      ...match,
      home: { ...match.home, score: String(homePts), subScore: `${min}:20` },
      away: { ...match.away, score: String(awayPts) },
      clockLabel: `${min}:20`,
      statusLine: `2nd Half · ${leftMin}:40 remaining`,
      winProbHome: Math.max(25, Math.min(85, 50 + (homePts - awayPts) * 4)),
      simState: {
        ...match.simState,
        kabaddiHomePts: homePts,
        kabaddiAwayPts: awayPts,
        kabaddiMinute: min,
      },
      commentary: [
        {
          id: `k-${Date.now()}`,
          marker: `${min}'`,
          tag: 'PT',
          text: tagText,
          timestamp: 'Just now',
        },
        ...match.commentary.slice(0, 6),
      ],
    };
  }

  if (match.sport === 'Hockey') {
    let min = (match.simState.hockeyMinute ?? 52) + 1;
    let homeGoals = match.simState.hockeyHomeGoals ?? 3;
    let awayGoals = match.simState.hockeyAwayGoals ?? 2;

    if (min > 59) {
      min = 48;
      homeGoals = 3;
      awayGoals = 2;
    }

    const roll = Math.random();
    let newComment: MatchItem['commentary'][number] | null = null;
    if (roll > 0.88) {
      homeGoals += 1;
      newComment = {
        id: `h-${Date.now()}`,
        marker: `${min}'`,
        tag: 'GOAL',
        text: `GOAL! Fierce penalty-corner drag-flick rockets into the top corner for ${match.home.name}.`,
        timestamp: 'Just now',
      };
    } else if (roll < 0.09) {
      awayGoals += 1;
      newComment = {
        id: `h-${Date.now()}`,
        marker: `${min}'`,
        tag: 'GOAL',
        text: `GOAL! Quick deflection at the near post pulls one back for ${match.away.name}.`,
        timestamp: 'Just now',
      };
    }

    return {
      ...match,
      home: { ...match.home, score: String(homeGoals), subScore: `Q4 · ${min}'` },
      away: { ...match.away, score: String(awayGoals) },
      clockLabel: `Q4 ${min}'`,
      statusLine: `Q4 · ${Math.max(1, 60 - min)} min left`,
      winProbHome: Math.max(24, Math.min(88, 50 + (homeGoals - awayGoals) * 14)),
      simState: {
        ...match.simState,
        hockeyHomeGoals: homeGoals,
        hockeyAwayGoals: awayGoals,
        hockeyMinute: min,
      },
      commentary: newComment
        ? [newComment, ...match.commentary.slice(0, 6)]
        : match.commentary,
    };
  }

  if (match.sport === 'Badminton') {
    let homePts = match.simState.badmintonHomePts ?? 17;
    let awayPts = match.simState.badmintonAwayPts ?? 15;
    if (homePts >= 21 || awayPts >= 21) {
      homePts = 14;
      awayPts = 13;
    } else if (Math.random() > 0.45) {
      homePts += 1;
    } else {
      awayPts += 1;
    }
    return {
      ...match,
      home: { ...match.home, score: String(homePts) },
      away: { ...match.away, score: String(awayPts) },
      clockLabel: `G3 ${homePts}-${awayPts}`,
      statusLine: `Game 3 · Decider · ${homePts}–${awayPts}`,
      winProbHome: Math.max(25, Math.min(82, 50 + (homePts - awayPts) * 6)),
      simState: {
        ...match.simState,
        badmintonHomePts: homePts,
        badmintonAwayPts: awayPts,
      },
    };
  }

  return match;
}
