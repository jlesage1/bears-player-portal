// Development plans for the Smiths Falls Bears player portal.
// One plan per player, keyed by portal username. Stats are from the
// verified analytics (tables_v2.json, 26 CCHL regular-season games,
// Sep 18 - Dec 6, 2026). Where a stat does not exist for a Bears player
// it is left out, never invented. Small samples are flagged in the text.
// Modelled on the Anaheim Ducks development-plan template (Pavel Mintyukov).

const DEV_PLANS = {
riopel: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "534:00", "TOI/GP": "20:32", "G": "11", "A": "16", "P": "27", "P/GP": "1.04", "+/-": "+19", "SOG": "89", "CORSI": "51.6%", "Battles": "44.2%", "FO%": "44.4%", "Take-Give": "-35", "xG": "8.19" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Battles and take-give are from InStat.",
  identity: "Offensive winger who drives the line. The team's top scorer and the forward the offence runs through. Best with Miller, and the player who takes the hardest minutes of any forward.",
  identity_bullets: ["Leads the team in points (27) and goals (11)", "Scores more than his chances say he should (11 goals on 8.19 expected goals)", "Takes the hardest deployment of any forward and still produces"],
  projected_role: "Top-line winger, first power-play unit, go-to scorer in big moments",
  identity_keys: [
    { title: "Drive the line every shift", bullets: ["Be the first forward back and the first one on the forecheck", "Carry the puck through the neutral zone with speed", "Make the line go, do not wait for the play to come to you"] },
    { title: "Finish from the slot", bullets: ["Get to the net front and the slot, that is where your goals come from", "Shoot with a purpose, you finish above expected because you pick good spots", "Keep shooting, 89 shots leads the forwards"] },
    { title: "Win more puck battles", bullets: ["44.2% on battles is below the team line, and it is the clearest gap in your game", "Get your body and stick into the battle first, not second", "Win the puck back and the offence follows"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 35, the puck is coming off your stick too often", "Make the simple play when there is nothing on, live to play another shift", "Fewer turnovers means more time in the offensive zone"] }
  ],
  skills: [
    { label: "Shooting", text: "Your best weapon. 11 goals on 89 shots, and you score more than the chances say you should. Keep getting to the slot and shooting in stride." },
    { label: "Skating", text: "Strong north-south skater who can separate from a check. Use your feet to create the first step of space, then attack." },
    { label: "Puck Skills", text: "Good hands in tight and a clean release. The work is in protecting the puck through contact, so it stays on your stick after the first hit." },
    { label: "Compete / Strength", text: "Competes hard on the puck but loses too many battles (44.2%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Reads the play a step ahead. Knows where the soft ice is and gets there. Keep trusting that read and shooting when the lane opens." },
    { label: "Defensive Hockey Sense", text: "Takes the hardest deployment of any forward and holds a plus 19. Reliable without the puck, but the battles number has to come up for the line to defend better." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Start the breakout with a clean first touch. Face the play, take the puck on your forehand, and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best when you enter the zone with the puck and a step on the defender." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes, not one." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. You create from the half-wall, so get there and stay dangerous." },
    { title: "Play without the puck offensively", text: "Move to the slot when your linemate has the puck. Your goals come from getting open, not from standing still." }
  ],
  off_drills: ["1-on-1 drive the net with a shot in stride", "Half-wall seam pass and one-timer", "Neutral-zone regroup and attack the blue line with speed", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the puck carrier with your stick in the lane. Do not let him walk to the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and trust the structure. Win your battle and the zone clears." },
    { title: "Defending the rush, gap", text: "Pick the carrier up at the blue line and take away his time. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break the other way." }
  ],
  def_drills: ["1-on-1 close the gap at the blue line", "D-zone battle and clear, win the puck first", "Backcheck through the middle and pick up your man", "High forward reload after a turnover"]
},
smith: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "498:11", "TOI/GP": "19:10", "G": "9", "A": "15", "P": "24", "P/GP": "0.92", "+/-": "+16", "SOG": "73", "CORSI": "51.7%", "Battles": "48.1%", "FO%": "49.6%", "Take-Give": "-45", "xG": "8.83" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Heating up late: strongest late-season possession on the team.",
  identity: "Two-way centre who is heating up. Second in team scoring, the strongest defensive split of the top forwards, and getting better as the season goes on. Best with Riopel.",
  identity_bullets: ["24 points in 26 games, second on the team", "Strongest defensive split of the top three forwards", "64.3% CORSI and 68.1% expected-goals share in the last five-game window"],
  projected_role: "Top-six centre, second power-play unit, takes the defensive-zone draws that matter",
  identity_keys: [
    { title: "Keep the late-season push going", bullets: ["Your last five games are your best stretch of the year, do not let it slip", "Stay on the puck and keep driving the middle of the ice", "Shoot when the lane is there, 73 shots is good but there is more in it"] },
    { title: "Win the battles", bullets: ["48.1% on battles is better than most forwards here, but it is still under the 60% line", "Get to the battle first and use your body to shield the puck", "Winning battles is what keeps your line in the offensive zone"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 45, the second-worst rate among the top forwards", "Slow the game down when there is no play, do not force it through two sticks", "A clean exit is worth more than a risky pass"] },
    { title: "Be the reliable centre", bullets: ["49.6% on faceoffs is close to even, keep pushing it over 50%", "Be the first forward back every time, the line trusts you to be there", "Play the full 200 feet, that is what separates you"] }
  ],
  skills: [
    { label: "Shooting", text: "9 goals on 73 shots and 8.83 expected goals, so you score about what your chances say you should. Get more pucks to the net from the slot and the number climbs." },
    { label: "Skating", text: "Good straight-line speed and a strong first step. Use it to get to the middle of the ice, not just around the outside." },
    { label: "Puck Skills", text: "Clean hands and a good release. The next step is protecting the puck through contact so you keep it after the first hit." },
    { label: "Compete / Strength", text: "Competes in every battle and wins close to half of them. Get lower and stronger on your stick and the battles number moves up." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds the open man. 15 assists is second on the team. Keep making the simple, fast play." },
    { label: "Defensive Hockey Sense", text: "The strongest defensive split of the top forwards. You are trusted in your own end, and the numbers back that up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with speed and move it north. A clean first touch sets up the whole breakout." },
    { title: "Skating through the neutral zone", text: "Carry through the middle with speed. You are hard to stop when you enter the zone with the puck." },
    { title: "Neutral-zone touches", text: "Be the middle option on the breakout. Give the defence a safe target and then turn it up ice." },
    { title: "Play with the puck in the offensive zone", text: "Work the low slot and the half-wall. You create from down low, so get there and hold the puck." },
    { title: "Play without the puck offensively", text: "Find the soft spot when Riopel has the puck. Your goals come from moving to open ice, not waiting for it." }
  ],
  off_drills: ["Low slot give and go, shoot in stride", "Centre drive the middle with a shot", "Breakout support and turn up ice", "Net-front tip and rebound finish"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Stay on the defensive side and take away the middle. Force the carrier to the wall." },
    { title: "Team defending in the defensive zone", text: "Be the low centre who helps on the walls and then gets to the front of the net. Own the middle." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up the trailer. A good backcheck kills the rush before it starts." },
    { title: "Defending the rush, reads", text: "Read the numbers coming back. If you are outnumbered, take the pass and let the goalie see the shot." },
    { title: "Defensive positioning in the offensive zone", text: "Stay high as the centre. Be the first man back when the puck turns over." }
  ],
  def_drills: ["Centre low support and clear the front of the net", "Backcheck through the middle, pick up the trailer", "D-zone faceoff win and clean exit", "High centre reload and gap up"]
},
hockenhull: {
  kind: "skater",
  stats: { "GP": "20", "TOI": "376:08", "TOI/GP": "18:48", "G": "5", "A": "18", "P": "23", "P/GP": "1.15", "+/-": "+14", "SOG": "30", "CORSI": "47.7%", "Battles": "51.1%", "FO%": "53.1%", "Take-Give": "+8", "xG": "5.04" },
  stats_note: "20 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Leads the team in assists.",
  identity: "Playmaker. Leads the team in assists (18) and has the second-best points per 60 on the team. Sees the ice better than anyone and sets up his linemates. Best with Carvalho.",
  identity_bullets: ["18 assists leads the team, and 1.15 points per game is second-best", "3.67 points per 60 is the second-highest rate on the team", "Plus 8 on take-give, one of the few forwards who wins the puck more than he loses it"],
  projected_role: "Top-six playmaking winger, first power-play unit, the passer the line runs through",
  identity_keys: [
    { title: "Set the table every shift", bullets: ["Find the open man, that is your gift, and it shows in the 18 assists", "Slow the play down when you have the puck and let the play develop", "Make the pass that leads to the shot, not just any pass"] },
    { title: "Shoot more", bullets: ["30 shots in 20 games is too few for a player with your skill", "Shoot when the lane is there, the goalie has to respect your shot before your pass is truly dangerous", "A shot on net is never a bad play when you have the lane"] },
    { title: "Get the puck back", bullets: ["51.1% on battles is solid, keep it above 50% and push toward 60%", "Your line defends better when you win the puck back quickly", "First man in on the forecheck sets the tone"] },
    { title: "Drive possession", bullets: ["47.7% CORSI is under 50%, so the team is getting outshot when you are on the ice", "Hold the puck in the offensive zone longer, that is where your passing hurts teams", "Fewer quick turnovers and the possession number climbs"] }
  ],
  skills: [
    { label: "Shooting", text: "The shot is there but it is underused, 30 shots in 20 games. Shoot more and the defence has to honour you, which opens the passing lanes even wider." },
    { label: "Skating", text: "Good edges and balance. Use your feet to create a half-second of space, then make the play." },
    { label: "Puck Skills", text: "Best hands on the team for finding a teammate. Clean, quick passes through tight lanes. Protect the puck and you will have it longer." },
    { label: "Compete / Strength", text: "Wins just over half his battles (51.1%). Strong enough on the puck, and the compete is consistent shift to shift." },
    { label: "Offensive Hockey Sense", text: "Sees the play before it happens. 18 assists is not an accident. Keep reading the defence and hitting the open man." },
    { label: "Defensive Hockey Sense", text: "Plus 14 and reliable positionally. The work is in the details: stick in the lane, body on the right side, and get the puck out clean." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck and look up ice in one motion. Your first pass starts the attack, so make it a good one." },
    { title: "Skating through the neutral zone", text: "Carry with your head up and find the open lane. You are at your best when you enter the zone with options." },
    { title: "Neutral-zone touches", text: "Be the support man who gives the puck carrier a clean outlet. Then turn it up ice fast." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the half-wall and wait for the seam. Your patience is what creates the chance." },
    { title: "Play without the puck offensively", text: "Slide into the soft spot when your linemate has the puck. Be ready to shoot when it comes to you." }
  ],
  off_drills: ["Half-wall seam pass, hit the slot", "Give and go below the goal line", "Shoot off the pass, one-timer from the circle", "Small-area keep the puck, find the open man"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close with your stick in the lane and take away the middle. Do not reach, move your feet." },
    { title: "Team defending in the defensive zone", text: "Stay in your lane and trust the structure. Help on the walls, then get back to your man." },
    { title: "Defending the rush, gap", text: "Backcheck hard through the middle. A good backcheck is worth as much as a good forecheck." },
    { title: "Defending the rush, reads", text: "Read the numbers. If it is two on one, take the pass and force the low-percentage shot." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward when the puck is low. Stay above it so a turnover does not burn the line." }
  ],
  def_drills: ["Half-wall battle and protect the puck", "Backcheck through the middle and pick up your man", "D-zone support, win the wall and clear", "Forecheck angle and take away the middle"]
},
bourque: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "442:36", "TOI/GP": "17:01", "G": "8", "A": "11", "P": "19", "P/GP": "0.73", "+/-": "+12", "SOG": "54", "CORSI": "51.4%", "Battles": "46.6%", "FO%": "43.8%", "Take-Give": "-82", "xG": "6.57" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Fifth on the team in scoring.",
  identity: "Two-way forward who can score and play in all situations. 19 points in 26 games and a plus 12. The work is in puck management, his take-give is the lowest rate on the team.",
  identity_bullets: ["8 goals and 11 assists, fifth on the team in scoring", "51.4% CORSI, the team outshoots the other way when he is on the ice", "Take-give is minus 82, the lowest rate on the team, and that is the number to fix first"],
  projected_role: "Middle-six forward, penalty kill and second power-play unit, trusted in all situations",
  identity_keys: [
    { title: "Take care of the puck", bullets: ["Minus 82 on take-give is the clearest gap in your game, and it costs the team shifts", "Make the simple play when there is nothing on, a dump-in beats a turnover at the blue line", "Protect the puck through contact, two hands on the stick"] },
    { title: "Keep scoring", bullets: ["8 goals on 54 shots is a good rate, and you score more than your chances say you should", "Get to the net front, that is where your goals come from", "Shoot when the lane opens, do not pass up a good look"] },
    { title: "Win more battles", bullets: ["46.6% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Be reliable in all three zones", bullets: ["You play in every situation, so be the player the coaches trust in all of them", "First man back on the backcheck, first man in on the forecheck", "Play the full 200 feet every shift"] }
  ],
  skills: [
    { label: "Shooting", text: "8 goals on 54 shots is a strong rate. You finish well. Keep getting to the net and shooting in stride." },
    { label: "Skating", text: "Good straight-line speed. Use it on the forecheck to close the gap and force the turnover." },
    { label: "Puck Skills", text: "Clean hands and a good release. The work is protecting the puck through contact, because too much of it is coming off your stick right now." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (46.6%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds the open ice. 11 assists shows the vision is there. Keep it simple and fast." },
    { label: "Defensive Hockey Sense", text: "Plus 12 and trusted in all situations. The defensive reads are good, the battles and puck management are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion. A clean first touch stops the forecheck before it starts." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best entering the zone with the puck." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout is not one-dimensional." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. Protect it with your body and wait for the play." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals come from getting to the hard ice." }
  ],
  off_drills: ["Wall protect and spin off the check", "Net drive with a shot in stride", "Breakout support and quick up", "Slot rebound and second chance finish"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle and force him wide." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Pick the carrier up early and take away his time. A tight gap makes the whole rush easier to defend." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break." }
  ],
  def_drills: ["Wall battle, win the puck and clear", "1-on-1 gap up at the blue line", "Backcheck through the middle", "Protect the puck through contact, two hands on the stick"]
},
miller: {
  kind: "skater",
  stats: { "GP": "17", "TOI": "286:46", "TOI/GP": "16:52", "G": "6", "A": "9", "P": "15", "P/GP": "0.88", "+/-": "+11", "SOG": "37", "CORSI": "56.1%", "Battles": "51.3%", "FO%": "54.3%", "Take-Give": "-5", "xG": "3.92" },
  stats_note: "17 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Best CORSI and best CORSI relative on the team.",
  identity: "Possession driver. Best CORSI on the team (56.1%) and best CORSI relative (plus 7.1), which means the team controls the puck far more when he is on the ice than when he is off it. Best split on the team is with Riopel.",
  identity_bullets: ["56.1% CORSI is the best on the team, and plus 7.1 relative is the best by a clear margin", "3.14 points per 60 is third-best on the team", "54.3% on faceoffs and plus 11 in only 17 games"],
  projected_role: "Top-six centre, first power-play unit, the possession engine of the Riopel line",
  identity_keys: [
    { title: "Keep driving possession", bullets: ["Your line controls the puck when you are on the ice, keep it that way", "Hold the puck in the offensive zone, that is where your game hurts teams", "Win the faceoff and the shift starts in their end"] },
    { title: "Stay in the lineup", bullets: ["17 games is the gap, you have missed time and the team feels it", "Take care of your body and be ready every night", "When you play, the team is better, so availability is the job"] },
    { title: "Finish the chances you create", bullets: ["6 goals on 3.92 expected goals, you finish well above your chances", "Keep getting to the slot, that is where the goals are", "Shoot when the lane is there, 37 shots in 17 games can grow"] },
    { title: "Win the battles", bullets: ["51.3% on battles is solid, keep it above 50% and push toward 60%", "Your line defends better when you win the puck back quickly", "First man in on the forecheck"] }
  ],
  skills: [
    { label: "Shooting", text: "6 goals on 37 shots, and you finish well above your chances. Get to the slot more and the goal total climbs with it." },
    { label: "Skating", text: "Strong skater who can separate from a check. Use your feet to create space, then make the play." },
    { label: "Puck Skills", text: "Clean hands and a quick release. Protect the puck through contact and you will keep it longer in the offensive zone." },
    { label: "Compete / Strength", text: "Wins just over half his battles (51.3%) and competes every shift. Get lower and stronger on the stick and the number moves up." },
    { label: "Offensive Hockey Sense", text: "Reads the play a step ahead and finds the soft ice. 9 assists in 17 games shows the vision." },
    { label: "Defensive Hockey Sense", text: "Plus 11 and the best possession numbers on the team. You defend by having the puck, and that is the best defence there is." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with speed and move it north. A clean first touch starts the attack." },
    { title: "Skating through the neutral zone", text: "Carry through the middle with speed. You are at your best entering the zone with the puck and a step on the check." },
    { title: "Neutral-zone touches", text: "Be the middle option on the breakout. Give the defence a safe target and turn it up ice." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck low and look for the seam. You create from down low, so get there and stay dangerous." },
    { title: "Play without the puck offensively", text: "Find the soft spot when Riopel has the puck. Your goals come from moving to open ice." }
  ],
  off_drills: ["Low slot give and go", "Centre drive the middle with a shot", "Faceoff win and set play", "Net-front screen and rebound finish"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Stay on the defensive side and take away the middle. Force the carrier to the wall." },
    { title: "Team defending in the defensive zone", text: "Be the low centre who helps on the walls and gets to the front of the net. Own the middle." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up the trailer. A good backcheck kills the rush before it starts." },
    { title: "Defending the rush, reads", text: "Read the numbers coming back. If you are outnumbered, take the pass and let the goalie see the shot." },
    { title: "Defensive positioning in the offensive zone", text: "Stay high as the centre. Be the first man back when the puck turns over." }
  ],
  def_drills: ["Faceoff win, tie up and clear", "Centre low support and clear the front of the net", "Backcheck through the middle", "High centre reload and gap up"]
},
ebrahim: {
  kind: "skater",
  stats: { "GP": "24", "TOI": "336:56", "TOI/GP": "14:02", "G": "7", "A": "7", "P": "14", "P/GP": "0.58", "+/-": "+1", "SOG": "59", "CORSI": "48.1%", "Battles": "35.8%", "FO%": "31.0%", "Take-Give": "-75", "xG": "6.21" },
  stats_note: "24 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Lowest battles percentage and lowest take-give rate on the team.",
  identity: "Skilled forward who can score, but the puck is not staying on his stick enough. 7 goals in 24 games shows the touch is there. The job now is winning battles and taking care of the puck, because those two numbers are holding everything else back.",
  identity_bullets: ["7 goals on 59 shots, the scoring touch is real", "35.8% on battles is the lowest on the team", "Take-give is minus 75, the lowest rate on the team, and 31.0% on faceoffs is also the lowest"],
  projected_role: "Middle-six winger, second power-play unit, needs to earn trust in his own end",
  identity_keys: [
    { title: "Win puck battles", bullets: ["35.8% is the number that has to move first, nothing else matters as much", "Get your body into the battle before your stick, and get low", "Win the puck and the offence follows, lose it and you are defending"] },
    { title: "Take care of the puck", bullets: ["Minus 75 on take-give means the puck is coming off your stick far too often", "Make the simple play when there is nothing on, a dump-in beats a turnover", "Two hands on the stick through contact"] },
    { title: "Keep scoring", bullets: ["7 goals is good production, and 59 shots shows you are getting looks", "Get to the net front, that is where your goals come from", "Shoot when the lane opens, do not pass up a good look"] },
    { title: "Fix the faceoffs", bullets: ["31.0% on the dot is the lowest on the team", "Work on your stance and your timing, and tie the man up when you cannot win it clean", "A lost draw in your own end is a scoring chance against"] }
  ],
  skills: [
    { label: "Shooting", text: "7 goals on 59 shots is a good rate. The shot is there. Get to the slot more and the goal total climbs." },
    { label: "Skating", text: "Good speed and quick feet. Use your feet to separate from the check and create space to make a play." },
    { label: "Puck Skills", text: "Good hands in tight. The work is protecting the puck through contact, because too much of it is coming off your stick right now." },
    { label: "Compete / Strength", text: "This is the gap. 35.8% on battles is the lowest on the team. Get lower, get stronger on your stick, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds open ice. 7 goals and 7 assists shows the vision is there. Keep it simple and fast." },
    { label: "Defensive Hockey Sense", text: "Plus 1, but the battles and puck management numbers mean the line spends too much time defending. Win the puck back and the defensive numbers take care of themselves." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion. A clean first touch stops the forecheck before it starts." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best entering the zone with the puck." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout is not one-dimensional." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and protect it with your body. Wait for the seam instead of forcing it." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals come from getting to the hard ice." }
  ],
  off_drills: ["Wall protect, spin off the check and make a play", "Net drive with a shot in stride", "Small-area battle, win the puck and shoot", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle and force him wide." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Backcheck hard through the middle and pick up your man. A good backcheck kills the rush." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break." }
  ],
  def_drills: ["1-on-1 battle along the wall, win the puck", "Protect the puck through contact, two hands on the stick", "Backcheck through the middle and pick up your man", "D-zone faceoff, tie up and help clear"]
},
carvalho: {
  kind: "skater",
  stats: { "GP": "17", "TOI": "355:52", "TOI/GP": "20:56", "G": "8", "A": "5", "P": "13", "P/GP": "0.76", "+/-": "+16", "SOG": "56", "CORSI": "52.8%", "Battles": "53.8%", "FO%": "63.4%", "Take-Give": "+2", "xG": "5.58" },
  stats_note: "17 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Best faceoff percentage on the team. Highest game score average on the team.",
  identity: "Two-way centre who does the hard jobs. Best faceoff man on the team (63.4%), strong on battles (53.8%), and the highest game score average on the team. Takes the defensive-zone draws that matter and still scores.",
  identity_bullets: ["63.4% on faceoffs is the best on the team by a clear margin", "8 goals on 56 shots, and he scores well above his chances (8 goals on 5.58 expected goals)", "Plus 16 in 17 games, and the highest game score average on the team"],
  projected_role: "Top-six centre, first penalty-kill unit, takes the defensive-zone draws that matter, second power-play unit",
  identity_keys: [
    { title: "Own the faceoff circle", bullets: ["63.4% is elite, and it is what makes you trusted in your own end", "Keep working on the dot, it is your calling card", "Win the draw and the shift starts in their end, not yours"] },
    { title: "Keep finishing", bullets: ["8 goals on 5.58 expected goals, you finish better than the chances say you should", "Get to the net front, that is where your goals come from", "Shoot when the lane opens, 56 shots in 17 games is a good rate"] },
    { title: "Stay in the lineup", bullets: ["17 games is the gap, you have missed time and the team feels it", "Take care of your body and be ready every night", "When you play, the team is better"] },
    { title: "Set up more", bullets: ["5 assists in 17 games, the playmaking can grow", "Look for the open man off the wall, your linemates will finish", "A pass to the slot is worth more than a shot from the wall"] }
  ],
  skills: [
    { label: "Shooting", text: "8 goals on 56 shots is a strong rate, and you finish above your chances. Keep getting to the net and shooting in stride." },
    { label: "Skating", text: "Strong skater who can get to the hard ice. Use your feet to win the race to the puck." },
    { label: "Puck Skills", text: "Clean hands and a good release. Protect the puck through contact and you will keep it longer." },
    { label: "Compete / Strength", text: "Wins 53.8% of his battles, one of the best marks among forwards. Strong on the puck and hard to move off it." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 8 goals shows the finishing touch. The next step is setting up linemates more often." },
    { label: "Defensive Hockey Sense", text: "The most trusted defensive forward on the team. Takes the hard draws, kills penalties, and holds a plus 16. That is the job, and you do it well." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north. A clean first touch starts the attack." },
    { title: "Skating through the neutral zone", text: "Carry through the middle with speed. You are at your best entering the zone with the puck." },
    { title: "Neutral-zone touches", text: "Be the middle option on the breakout. Give the defence a safe target and turn it up ice." },
    { title: "Play with the puck in the offensive zone", text: "Work the low slot and the half-wall. Hold the puck and look for the seam." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals come from getting to the hard ice." }
  ],
  off_drills: ["Faceoff win and set play", "Net drive with a shot in stride", "Low slot give and go", "Half-wall pass to the slot"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Be the low centre who helps on the walls and gets to the front of the net. Own the middle." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up the trailer. A good backcheck kills the rush." },
    { title: "Defending the rush, reads", text: "Read the numbers coming back. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Stay high as the centre. Be the first man back when the puck turns over." }
  ],
  def_drills: ["Defensive-zone faceoff, win it clean and clear", "Centre low support and clear the front of the net", "Penalty-kill pressure and clear", "Backcheck through the middle, pick up the trailer"]
},
simeoni: {
  kind: "skater",
  stats: { "GP": "20", "TOI": "291:15", "TOI/GP": "14:34", "G": "5", "A": "6", "P": "11", "P/GP": "0.55", "+/-": "-1", "SOG": "36", "CORSI": "50.6%", "Battles": "42.9%", "FO%": "55.0%", "Take-Give": "-20", "xG": "5.48" },
  stats_note: "20 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only.",
  identity: "Middle-six forward who can play centre and win draws. 55.0% on faceoffs is solid, and the possession number is right at even. The work is in battles and finishing, because he is scoring below what his chances say he should.",
  identity_bullets: ["5 goals and 6 assists in 20 games", "55.0% on faceoffs, a reliable draw", "50.6% CORSI, the team breaks even on shots when he is on the ice"],
  projected_role: "Middle-six forward, second penalty-kill unit, takes defensive-zone draws",
  identity_keys: [
    { title: "Win more battles", bullets: ["42.9% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Finish the chances", bullets: ["5 goals on 5.48 expected goals, you are scoring a little below your chances", "Get to the net front, that is where the goals are", "Shoot when the lane opens, 36 shots in 20 games can grow"] },
    { title: "Keep winning draws", bullets: ["55.0% on faceoffs is a strength, keep it above 50%", "Win the draw and the shift starts in their end", "A clean win in your own end is a scoring chance prevented"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 20, the puck is coming off your stick too often", "Make the simple play when there is nothing on", "Protect the puck through contact"] }
  ],
  skills: [
    { label: "Shooting", text: "5 goals on 36 shots. The shot is there. Get to the slot more and the goal total climbs." },
    { label: "Skating", text: "Good straight-line speed. Use it on the forecheck to close the gap and force the turnover." },
    { label: "Puck Skills", text: "Clean hands and a decent release. The work is protecting the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (42.9%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds open ice. 6 assists shows the vision is there." },
    { label: "Defensive Hockey Sense", text: "Minus 1 and reliable positionally. The defensive reads are good, the battles are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. Protect it with your body." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals come from getting to the hard ice." }
  ],
  off_drills: ["Faceoff win and set play", "Net drive with a shot in stride", "Wall battle and protect the puck", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not burn the line." }
  ],
  def_drills: ["D-zone faceoff, win it clean and clear", "1-on-1 battle along the wall", "Backcheck through the middle", "High forward reload after a turnover"]
},
carroll: {
  kind: "skater",
  stats: { "GP": "25", "TOI": "317:05", "TOI/GP": "12:41", "G": "1", "A": "7", "P": "8", "P/GP": "0.32", "+/-": "+1", "SOG": "39", "CORSI": "48.3%", "Battles": "42.1%", "FO%": "40.5%", "Take-Give": "-37", "xG": "4.17" },
  stats_note: "25 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Third and fourth line centre, never the first-line centre. Biggest gap between expected goals and actual goals on the team.",
  identity: "Bottom-six centre who does the checking job. 7 assists shows he can move the puck, but the scoring has not come: 1 goal on 4.17 expected goals is the biggest finishing gap on the team. The job is to be reliable in his own end, win more draws, and finish the chances he does get.",
  identity_bullets: ["7 assists in 25 games, the playmaking is there", "1 goal on 4.17 expected goals, the biggest gap between chances and goals on the team", "Third and fourth line centre, the checking role, and that is a real job on this team"],
  projected_role: "Third and fourth line centre, penalty kill, checking role against the other team's top line",
  identity_keys: [
    { title: "Finish the chances", bullets: ["1 goal on 4.17 expected goals is the number to fix first", "Get to the net front, that is where the goals are", "Shoot when the lane opens, do not pass up a good look"] },
    { title: "Win more draws", bullets: ["40.5% on faceoffs is under the line", "Work on your stance and timing, and tie the man up when you cannot win it clean", "A lost draw in your own end is a scoring chance against"] },
    { title: "Win more battles", bullets: ["42.1% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line gets out of its own end"] },
    { title: "Be the reliable checker", bullets: ["Your job is to shut down the other team's top line, and that matters", "First man back on the backcheck every time", "Play the full 200 feet and be hard to play against"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 39 shots. The chances are there (4.17 expected goals) but the finish is not. Get to the net front and shoot in stride." },
    { label: "Skating", text: "Good straight-line speed. Use it on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. 7 assists shows the vision. Protect the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (42.1%). Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds the open man. 7 assists is solid for the role. Keep making the simple, fast play." },
    { label: "Defensive Hockey Sense", text: "Plus 1 and trusted in the checking role. The defensive reads are good, the faceoffs and battles are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north. A clean first touch starts the breakout." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. Get the puck deep and go to work." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be the safe option on the breakout." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck low and cycle it. Protect it with your body and wait for the play." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals will come from the hard ice." }
  ],
  off_drills: ["Net drive and finish from in tight", "Cycle low, protect the puck and find the point", "Faceoff win and set play", "Slot rebound and second chance finish"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Be the low centre who helps on the walls and gets to the front of the net. Own the middle." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up the trailer. A good backcheck kills the rush." },
    { title: "Defending the rush, reads", text: "Read the numbers coming back. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Stay high as the centre. Be the first man back when the puck turns over." }
  ],
  def_drills: ["Defensive-zone faceoff, win it clean and clear", "Centre low support and clear the front of the net", "Backcheck through the middle, pick up the trailer", "1-on-1 battle along the wall, win the puck"]
},
polyviou: {
  kind: "skater",
  stats: { "GP": "25", "TOI": "314:19", "TOI/GP": "12:34", "G": "5", "A": "2", "P": "7", "P/GP": "0.28", "+/-": "+7", "SOG": "44", "CORSI": "48.6%", "Battles": "47.0%", "FO%": "47.7%", "Take-Give": "-15", "xG": "4.54" },
  stats_note: "25 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only.",
  identity: "Bottom-six winger who can score. 5 goals in 25 games is solid for the role, but only 2 assists shows the playmaking has not come yet. Plus 7 is a good number for a depth forward. The job is to set up linemates more and keep the defensive game honest.",
  identity_bullets: ["5 goals on 44 shots, a good scoring rate for the role", "Only 2 assists in 25 games, the playmaking is the gap", "Plus 7, a strong number for a bottom-six forward"],
  projected_role: "Bottom-six winger, penalty kill, energy line",
  identity_keys: [
    { title: "Set up your linemates", bullets: ["2 assists in 25 games, the pass has to become a bigger part of your game", "Look for the open man off the wall, your linemates will finish", "A pass to the slot is worth more than a shot from the wall"] },
    { title: "Keep scoring", bullets: ["5 goals is good production for the role", "Get to the net front, that is where your goals come from", "Shoot when the lane opens"] },
    { title: "Win more battles", bullets: ["47.0% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Be hard to play against", bullets: ["Your job is energy and checking, so bring it every shift", "First man in on the forecheck and first man back", "Finish your checks and make the other team earn every inch"] }
  ],
  skills: [
    { label: "Shooting", text: "5 goals on 44 shots is a good rate. The shot is there. Keep getting to the net and shooting in stride." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and force the turnover." },
    { label: "Puck Skills", text: "Clean hands. The work is in the passing, 2 assists in 25 games is the number to grow." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (47.0%). Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well enough to score 5 goals. The next step is reading where your linemates are, not just where the net is." },
    { label: "Defensive Hockey Sense", text: "Plus 7 and reliable positionally. The defensive game is honest, and that is what keeps you in the lineup." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep. Then go to work on the forecheck." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the open man. Protect it with your body." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck. Your goals come from the hard ice." }
  ],
  off_drills: ["Net drive and finish from in tight", "Wall pass to the slot", "Forecheck angle and take away the middle", "Slot rebound and second chance finish"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Backcheck hard through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not burn the line." }
  ],
  def_drills: ["Forecheck, finish the check and take the puck", "1-on-1 battle along the wall", "Backcheck through the middle", "D-zone wall battle, win the puck and clear"]
},
dudizak: {
  kind: "skater",
  stats: { "GP": "7", "TOI": "100:14", "TOI/GP": "14:19", "G": "0", "A": "3", "P": "3", "P/GP": "0.43", "+/-": "+5", "SOG": "9", "CORSI": "55.0%", "Battles": "47.9%", "FO%": "35.7%", "Take-Give": "-13", "xG": "1.03" },
  stats_note: "7 CCHL regular-season games, Sep 18 - Dec 6, 2026. Small sample, 7 games only, so read the rates with care. CORSI is even strength only.",
  identity: "Depth forward working to earn a regular spot. Only 7 games so far, but the signs are good: 55.0% CORSI, plus 5, and 3 assists. The job is to earn more games by being reliable every shift and fixing the faceoffs.",
  identity_bullets: ["55.0% CORSI in 7 games, the team controls the puck when he is on the ice", "Plus 5 and 3 assists, the production is there for the minutes", "Only 7 games, so the job is to earn the next one"],
  projected_role: "Depth forward, penalty kill, working toward a regular middle-six spot",
  identity_keys: [
    { title: "Earn the next game", bullets: ["Every shift is an audition when you have only played 7 games", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep putting you in"] },
    { title: "Fix the faceoffs", bullets: ["35.7% on the dot is under the line", "Work on your stance and timing, and tie the man up when you cannot win it clean", "A lost draw in your own end is a scoring chance against"] },
    { title: "Win more battles", bullets: ["47.9% on battles is close to even, push it over 50%", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Keep making plays", bullets: ["3 assists in 7 games is a good rate", "Look for the open man, your linemates will finish", "Make the simple, fast play"] }
  ],
  skills: [
    { label: "Shooting", text: "No goals yet on 9 shots. Get to the net front and shoot in stride, the goals will come." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. 3 assists in 7 games shows the vision is there." },
    { label: "Compete / Strength", text: "Competes hard and wins close to half his battles (47.9%). Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 3 assists in limited minutes is a good sign. Keep making the simple play." },
    { label: "Defensive Hockey Sense", text: "Plus 5 in 7 games and 55.0% CORSI. The defensive game is honest, and that is what earns more ice time." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep. Then go to work." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the open man." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck." }
  ],
  off_drills: ["Faceoff win and set play", "Net drive and finish from in tight", "Wall battle and protect the puck", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck." }
  ],
  def_drills: ["D-zone faceoff, tie up and help clear", "1-on-1 battle along the wall", "Backcheck through the middle", "High forward reload after a turnover"]
},
winterstein: {
  kind: "skater",
  stats: { "GP": "16", "TOI": "159:46", "TOI/GP": "9:59", "G": "1", "A": "4", "P": "5", "P/GP": "0.31", "+/-": "+1", "SOG": "21", "CORSI": "51.6%", "Battles": "46.5%", "Take-Give": "-27", "xG": "1.87" },
  stats_note: "16 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Lowest ice time per game among regular forwards (under 10 minutes).",
  identity: "Depth forward working to earn more ice time. Under 10 minutes a game, but the possession number is solid (51.6% CORSI) and he has 4 assists in limited minutes. The job is puck management and earning the coaches' trust for a bigger role.",
  identity_bullets: ["51.6% CORSI, the team outshoots the other way when he is on the ice", "4 assists in 16 games on under 10 minutes a night", "Take-give is minus 27, the puck is coming off his stick too often for the minutes he plays"],
  projected_role: "Depth forward, energy line, working toward a regular middle-six spot",
  identity_keys: [
    { title: "Take care of the puck", bullets: ["Minus 27 on take-give in under 160 minutes is a high rate, and it is what keeps the minutes low", "Make the simple play when there is nothing on, a dump-in beats a turnover", "Protect the puck through contact, two hands on the stick"] },
    { title: "Earn more ice time", bullets: ["Under 10 minutes a game is the number to grow", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will trust you with more"] },
    { title: "Finish the chances", bullets: ["1 goal on 1.87 expected goals, you are scoring below your chances", "Get to the net front, that is where the goals are", "Shoot when the lane opens, 21 shots in 16 games can grow"] },
    { title: "Win more battles", bullets: ["46.5% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 21 shots. Get to the net front and shoot in stride, the goals will come." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and force the turnover." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. 4 assists shows the vision. Protect the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (46.5%). Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 4 assists in limited minutes is a good sign." },
    { label: "Defensive Hockey Sense", text: "Plus 1 and 51.6% CORSI. The defensive game is honest, the puck management is what needs to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep. Then go to work." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the open man." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck." }
  ],
  off_drills: ["Wall protect and spin off the check", "Net drive and finish from in tight", "Small-area battle, win the puck and shoot", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck." }
  ],
  def_drills: ["Protect the puck through contact, two hands on the stick", "1-on-1 battle along the wall", "Backcheck through the middle", "D-zone wall battle, win the puck and clear"]
},
derbyshire: {
  kind: "skater",
  stats: { "GP": "10", "TOI": "79:42", "TOI/GP": "7:58", "G": "1", "A": "1", "P": "2", "P/GP": "0.20", "+/-": "+1", "SOG": "4", "CORSI": "38.3%", "Battles": "53.8%", "FO%": "66.7%", "Take-Give": "+1", "xG": "0.79" },
  stats_note: "10 CCHL regular-season games, Sep 18 - Dec 6, 2026. Small sample and the lowest ice time on the team (under 8 minutes a game). CORSI is even strength only.",
  identity: "Depth forward working to earn a regular spot. Only 10 games and under 8 minutes a night, but the details are good: 53.8% on battles, 66.7% on faceoffs, and plus 1 on take-give. The job is possession, because 38.3% CORSI says the team is getting outshot badly when he is on the ice.",
  identity_bullets: ["53.8% on battles and 66.7% on faceoffs, the details are strong", "Plus 1 on take-give, one of the few forwards who does not lose the puck", "38.3% CORSI is the gap, the team is getting outshot when he is on the ice"],
  projected_role: "Depth forward, penalty kill, working toward a regular spot",
  identity_keys: [
    { title: "Drive possession", bullets: ["38.3% CORSI is the number that has to move first", "Hold the puck in the offensive zone longer, do not throw it away", "Win the faceoff and the shift starts in their end"] },
    { title: "Earn more ice time", bullets: ["Under 8 minutes a game is the number to grow", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will trust you with more"] },
    { title: "Keep winning draws and battles", bullets: ["66.7% on faceoffs and 53.8% on battles are real strengths, keep them up", "A clean win in your own end is a scoring chance prevented", "Win the puck and the possession number climbs"] },
    { title: "Get more pucks to the net", bullets: ["4 shots in 10 games is too few", "Shoot when the lane is there, a shot on net is never a bad play", "Get to the net front, that is where the goals are"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 4 shots. The shot is there but it is underused. Shoot when the lane opens." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. Plus 1 on take-give shows the puck management is solid." },
    { label: "Compete / Strength", text: "Wins 53.8% of his battles, a strong mark. Keep getting your body into the battle first." },
    { label: "Offensive Hockey Sense", text: "Reads the play well enough to be plus 1. The next step is holding the puck longer in the offensive zone." },
    { label: "Defensive Hockey Sense", text: "Plus 1 and reliable positionally. The defensive game is honest, the possession number is what needs to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep. Then go to work." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and protect it with your body. Wait for the play." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck." }
  ],
  off_drills: ["Faceoff win and set play", "Wall protect and hold the puck", "Net drive and finish from in tight", "Small-area keep the puck, find the open man"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck." }
  ],
  def_drills: ["D-zone faceoff, win it clean and clear", "1-on-1 battle along the wall", "Backcheck through the middle", "High forward reload after a turnover"]
},
prudhomme: {
  kind: "skater",
  stats: { "GP": "1", "TOI": "13:41", "TOI/GP": "13:41", "G": "1", "A": "1", "P": "2", "P/GP": "2.00", "+/-": "+2", "SOG": "4", "CORSI": "54.2%", "Battles": "40.0%", "FO%": "71.4%", "Take-Give": "-2", "xG": "0.54" },
  stats_note: "1 CCHL regular-season game, Sep 18 - Dec 6, 2026. Almost no data, one game only. Everything below is about earning a regular spot, not about a season of numbers.",
  identity: "New forward with almost no track record yet. One game, one goal, one assist, and 71.4% on faceoffs in that game. There is not enough here to judge him, so the plan is simple: earn the next game, be reliable, and build from there.",
  identity_bullets: ["1 goal and 1 assist in his only game, a good first look", "71.4% on faceoffs in that game", "Only 1 game, so this plan is about earning a regular spot, not fixing a season of numbers"],
  projected_role: "Depth forward, working toward a regular spot",
  identity_keys: [
    { title: "Earn the next game", bullets: ["One good game is a start, not a job", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep putting you in"] },
    { title: "Win draws", bullets: ["71.4% in your only game is a good sign, keep it up", "A clean win in your own end is a scoring chance prevented", "Work on your stance and timing every practice"] },
    { title: "Win more battles", bullets: ["40.0% on battles in one game, small sample but the work is the same", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Keep it simple", bullets: ["Make the simple, fast play", "Get the puck deep and go to work on the forecheck", "Do not try to do too much, do your job every shift"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 4 shots in his only game. Get to the net front and shoot in stride." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. 1 assist in 1 game is a good sign." },
    { label: "Compete / Strength", text: "Too early to judge, one game only. Get lower and stronger on your stick and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "1 goal and 1 assist in one game. The vision is there. Keep making the simple play." },
    { label: "Defensive Hockey Sense", text: "Plus 2 in his only game. Be reliable positionally and the ice time will come." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the open man." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck." }
  ],
  off_drills: ["Faceoff win and set play", "Net drive and finish from in tight", "Wall battle and protect the puck", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck." }
  ],
  def_drills: ["D-zone faceoff, win it clean and clear", "1-on-1 battle along the wall", "Backcheck through the middle", "High forward reload after a turnover"]
},
weich: {
  kind: "skater",
  stats: { "GP": "4", "TOI": "62:16", "TOI/GP": "15:34", "G": "0", "A": "2", "P": "2", "P/GP": "0.50", "+/-": "+3", "SOG": "12", "CORSI": "58.0%", "Battles": "42.4%", "Take-Give": "0", "xG": "1.08" },
  stats_note: "4 CCHL regular-season games, Sep 18 - Dec 6, 2026. Small sample, 4 games only. CORSI is even strength only. Second-best CORSI on the team, but on only 4 games.",
  identity: "Depth forward with a good first look. Only 4 games, but 58.0% CORSI is the second-best mark on the team and he is plus 3 with 2 assists. The job is to earn more games by winning battles and being reliable every shift.",
  identity_bullets: ["58.0% CORSI in 4 games, the team controls the puck when he is on the ice", "Plus 3 and 2 assists in limited minutes", "Only 4 games, so the job is to earn the next one"],
  projected_role: "Depth forward, energy line, working toward a regular middle-six spot",
  identity_keys: [
    { title: "Earn the next game", bullets: ["4 games is a good start, not a job", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep putting you in"] },
    { title: "Win more battles", bullets: ["42.4% on battles is under the team line", "Get your body into the battle first and your stick in second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Keep driving possession", bullets: ["58.0% CORSI is a real strength, even on 4 games", "Hold the puck in the offensive zone, that is where your game hurts teams", "Fewer quick turnovers and the number stays up"] },
    { title: "Get to the net", bullets: ["0 goals on 12 shots, the chances are there", "Get to the net front, that is where the goals are", "Shoot when the lane opens"] }
  ],
  skills: [
    { label: "Shooting", text: "0 goals on 12 shots. Get to the net front and shoot in stride, the goals will come." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and force the turnover." },
    { label: "Puck Skills", text: "Clean hands and a good first pass. 2 assists in 4 games shows the vision is there." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (42.4%). Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 2 assists in limited minutes is a good sign." },
    { label: "Defensive Hockey Sense", text: "Plus 3 and 58.0% CORSI. The defensive game is honest, the battles are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck clean and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and get the puck deep. Then go to work." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the open man." },
    { title: "Play without the puck offensively", text: "Drive the net when your linemate has the puck." }
  ],
  off_drills: ["Net drive and finish from in tight", "Wall battle and protect the puck", "Forecheck angle and take away the middle", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and help on the walls." },
    { title: "Defending the rush, gap", text: "Backcheck through the middle and pick up your man." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck." }
  ],
  def_drills: ["1-on-1 battle along the wall", "Forecheck, finish the check and take the puck", "Backcheck through the middle", "High forward reload after a turnover"]
},
fortier: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "646:10", "TOI/GP": "24:51", "G": "7", "A": "17", "P": "24", "P/GP": "0.92", "+/-": "+17", "SOG": "96", "CORSI": "54.1%", "Battles": "58.6%", "Take-Give": "+51", "xG": "4.60" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Most ice time on the team. Top pair with Benoit (356:06 together).",
  identity: "Top-pair defenceman and the engine of the blue line. Most ice time on the team (646:10), 24 points, and the best battles rate among defencemen (58.6%). Shoots more than any other defenceman (96 shots) and drives play from the back end.",
  identity_bullets: ["Most ice time on the team at 24:51 a game", "7 goals and 17 assists, most points of any defenceman", "58.6% on battles is the best mark among defencemen, and 96 shots leads all defencemen"],
  projected_role: "Top-pair defenceman, first power-play unit, plays against the other team's best line",
  identity_keys: [
    { title: "Drive play from the back end", bullets: ["You are the defenceman the offence runs through, so skate the puck out and join the rush", "96 shots leads the defence, keep getting pucks to the net", "Quarterback the breakout and the power play"] },
    { title: "Win the battles", bullets: ["58.6% is the best mark among defencemen, keep it there and push toward 60%", "Win the puck on the wall and the breakout starts clean", "Your battles set the tone for the whole defence group"] },
    { title: "Tighten the gap", bullets: ["You have been caught giving up too much room at the blue line, and it has cost goals", "Stand up at the line and take away time and space, do not back in", "A tight gap starts the whole defensive play"] },
    { title: "Be the minute eater", bullets: ["24:51 a game is the heaviest load on the team, and you handle it", "Stay in shape and be ready for the big minutes every night", "Play the full 200 feet, that is what makes you the top pair"] }
  ],
  skills: [
    { label: "Shooting", text: "7 goals on 96 shots, and you shoot more than any other defenceman. Keep getting pucks through from the point, and pick your spots to walk the line and shoot." },
    { label: "Skating", text: "Strong skater who can join the rush and get back. Use your feet to close the gap at the blue line instead of backing in." },
    { label: "Puck Skills", text: "Clean first pass and good hands at the line. The work is in making the right read under pressure, not forcing it." },
    { label: "Compete / Strength", text: "Wins 58.6% of his battles, the best mark among defencemen. Strong on the puck and hard to move off it." },
    { label: "Offensive Hockey Sense", text: "Reads the play a step ahead. 17 assists leads the defence. Knows when to jump in and when to stay home." },
    { label: "Defensive Hockey Sense", text: "Plus 17 and trusted against the other team's best. The gap at the blue line is the detail to keep working on." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the whole breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle with speed when the lane is there. You are at your best joining the rush and creating an odd-man situation." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. You create from the point, so hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set. Be a shooting option, not a spectator." }
  ],
  off_drills: ["Walk the line and shoot through traffic", "Join the rush, 4-on-3 attack", "Breakout, skate it out and hit the far winger", "Point shot, one-timer off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle and force him to the wall." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in and give the carrier room, that is where the goals against have come from." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over. Read the danger early." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "1-on-1 close the gap and force the carrier wide", "D-zone battle on the wall, win the puck and clear", "Rush defend, read the speed and take the pass"]
},
bonomo: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "545:36", "TOI/GP": "20:59", "G": "8", "A": "9", "P": "17", "P/GP": "0.65", "+/-": "+16", "SOG": "67", "CORSI": "52.2%", "Battles": "60.4%", "Take-Give": "+72", "xG": "5.17" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. The only regular at or above the 60% battles line. Best take-give rate among defencemen.",
  identity: "The standard setter. The only regular on the team at or above the 60% battles line (60.4%), and the best puck manager among defencemen (plus 72 on take-give). 8 goals from the blue line. He is the player the coaches point to when they talk about winning battles.",
  identity_bullets: ["60.4% on battles, the only regular on the team at or above 60%", "Plus 72 on take-give, the best puck-management number among defencemen", "8 goals is second among defencemen, and he scores well above his chances"],
  projected_role: "Top-four defenceman, second power-play unit, penalty kill, the battles standard for the group",
  identity_keys: [
    { title: "Keep setting the battles standard", bullets: ["60.4% is the number the whole team is chasing, keep it there", "Win the puck on the wall and the breakout starts clean", "Your battles set the tone for the defence group"] },
    { title: "Take care of the puck", bullets: ["Plus 72 on take-give is the best mark among defencemen", "Make the simple play when there is nothing on", "A clean exit is worth more than a risky pass"] },
    { title: "Keep scoring", bullets: ["8 goals on 67 shots is a strong rate for a defenceman", "Get pucks through from the point, that is where your goals come from", "Walk the line and shoot when the lane opens"] },
    { title: "Be the reliable pair", bullets: ["You play with Iannuzzi and the pair works, trust it", "Be the steady one who makes the right play every time", "Play the full 200 feet"] }
  ],
  skills: [
    { label: "Shooting", text: "8 goals on 67 shots is a strong rate for a defenceman. Keep getting pucks through from the point." },
    { label: "Skating", text: "Strong skater who can get back and close the gap. Use your feet to take away time at the blue line." },
    { label: "Puck Skills", text: "Clean first pass and good hands at the line. Plus 72 on take-give shows the puck management is the best on the blue line." },
    { label: "Compete / Strength", text: "Wins 60.4% of his battles, the only regular on the team at or above 60%. Strong on the puck and hard to move off it." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 9 assists and 8 goals shows the offence is real. Knows when to jump in." },
    { label: "Defensive Hockey Sense", text: "Plus 16 and reliable in his own end. The defensive reads are good, and the battles number backs it up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there. Join the rush and create an odd-man situation." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side. Be a shooting option." }
  ],
  off_drills: ["Point shot through traffic, get it to the net", "Walk the line and shoot", "Breakout, skate it out and hit the far winger", "Join the rush, 4-on-3 attack"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["D-zone battle on the wall, win the puck and clear", "Gap up at the blue line, stand up and take away time", "1-on-1 close the gap and force the carrier wide", "Protect the puck through contact, two hands on the stick"]
},
benoit: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "538:16", "TOI/GP": "20:42", "G": "7", "A": "5", "P": "12", "P/GP": "0.46", "+/-": "+18", "SOG": "40", "CORSI": "53.1%", "Battles": "55.9%", "Take-Give": "+103", "xG": "2.51" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Best take-give on the team (+103) and best finishing above expected (+4.49 goals over expected). Top pair with Fortier (356:06 together).",
  identity: "The best puck winner on the team. Plus 103 on take-give is the best mark on the team by a wide margin, and he finishes far above his chances (7 goals on 2.51 expected goals). Top pair with Fortier. The work is in shooting more and creating more offence.",
  identity_bullets: ["Plus 103 on take-give is the best mark on the team", "7 goals on 2.51 expected goals, the best finishing above expected on the team", "Plus 18 and 55.9% on battles, a rock in his own end"],
  projected_role: "Top-pair defenceman, penalty kill, plays against the other team's best line",
  identity_keys: [
    { title: "Keep winning the puck", bullets: ["Plus 103 on take-give is what makes you special, keep it up", "Your stick is the best on the team at taking pucks away", "Win the puck and the breakout starts clean"] },
    { title: "Shoot more", bullets: ["40 shots in 26 games is too few for a player who finishes this well", "Shoot when the lane is there, you score far above your chances", "Get pucks through from the point, that is where the goals are"] },
    { title: "Keep the pair together", bullets: ["356:06 with Fortier is the top pair, and it works", "Trust the partnership, you cover for each other", "Play the full 200 feet together"] },
    { title: "Win the battles", bullets: ["55.9% on battles is solid, keep it above 50% and push toward 60%", "Win the puck on the wall and the zone clears", "Your battles set the tone for the defence group"] }
  ],
  skills: [
    { label: "Shooting", text: "7 goals on 40 shots is an outstanding rate. The shot is there but it is underused. Shoot more and the goal total climbs." },
    { label: "Skating", text: "Strong skater who can get back and close the gap. Use your feet to take away time at the blue line." },
    { label: "Puck Skills", text: "Clean first pass. Plus 103 on take-give shows the puck management is the best on the team." },
    { label: "Compete / Strength", text: "Wins 55.9% of his battles and takes pucks away better than anyone on the team. Strong on the puck." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 5 assists is low for the minutes, and that is because the shot is underused. Shoot more and the points follow." },
    { label: "Defensive Hockey Sense", text: "Plus 18 and the best puck winner on the team. The defensive reads are excellent, and the take-give number proves it." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north. A clean first pass starts the breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there. Join the rush when the play is on." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Shoot when the lane opens, you finish well." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side. Be a shooting option, not a spectator." }
  ],
  off_drills: ["Point shot through traffic, get it to the net", "Walk the line and shoot", "Stick on puck, take it away and go", "Join the rush, 4-on-3 attack"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Your stick is your best weapon, use it to take the puck." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["Stick on puck, take it away and clear", "Gap up at the blue line, stand up and take away time", "D-zone battle on the wall, win the puck and clear", "1-on-1 close the gap and force the carrier wide"]
},
vanderwal: {
  kind: "skater",
  stats: { "GP": "25", "TOI": "481:06", "TOI/GP": "19:14", "G": "1", "A": "9", "P": "10", "P/GP": "0.40", "+/-": "+5", "SOG": "37", "CORSI": "42.7%", "Battles": "57.1%", "Take-Give": "+66", "xG": "1.50" },
  stats_note: "25 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Second pair with Burchett (313:14 together). Lowest CORSI among defencemen.",
  identity: "Second-pair defenceman who wins battles and takes care of the puck, but the possession number is the problem. 57.1% on battles and plus 66 on take-give are strong, yet 42.7% CORSI is the lowest among defencemen, which means the team is getting outshot when he is on the ice. The job is getting the puck out clean and up the ice.",
  identity_bullets: ["57.1% on battles and plus 66 on take-give, the compete and puck management are good", "42.7% CORSI is the lowest among defencemen, the team is getting outshot when he is on the ice", "9 assists shows the passing is there"],
  projected_role: "Second-pair defenceman, penalty kill, plays with Burchett",
  identity_keys: [
    { title: "Get the puck out clean", bullets: ["42.7% CORSI says the puck is spending too much time in your end", "Make the first pass clean and get the puck up the ice", "A clean exit is worth more than a risky pass"] },
    { title: "Keep winning battles", bullets: ["57.1% on battles is a strength, keep it there", "Win the puck on the wall and the breakout starts clean", "Your battles are what keeps the pair in games"] },
    { title: "Tighten the gap", bullets: ["You have been caught giving up too much room at the blue line", "Stand up at the line and take away time and space, do not back in", "A tight gap starts the whole defensive play"] },
    { title: "Keep moving the puck", bullets: ["9 assists shows the passing is there", "Move the puck fast, do not hold it and let the forecheck get to you", "Trust your first pass"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 37 shots. Get pucks through from the point and the goal total will come." },
    { label: "Skating", text: "Good skater who can get back. Use your feet to close the gap at the blue line instead of backing in." },
    { label: "Puck Skills", text: "Clean first pass. Plus 66 on take-give shows the puck management is strong." },
    { label: "Compete / Strength", text: "Wins 57.1% of his battles, a strong mark. Get lower and stronger on your stick and the number holds." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 9 assists is solid for a defenceman. Keep moving the puck fast." },
    { label: "Defensive Hockey Sense", text: "Plus 5, but the CORSI number says the team is spending too much time in its own end when he is on the ice. The exits and the gap are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there. Do not force it if the lane is closed." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set." }
  ],
  off_drills: ["First pass, clean exit and up the ice", "Point shot through traffic", "Breakout, skate it out and hit the far winger", "Walk the line and shoot"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in and give the carrier room." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "D-zone battle on the wall, win the puck and clear", "First pass under pressure, make it clean", "1-on-1 close the gap and force the carrier wide"]
},
burchett: {
  kind: "skater",
  stats: { "GP": "26", "TOI": "442:04", "TOI/GP": "17:00", "G": "0", "A": "5", "P": "5", "P/GP": "0.19", "+/-": "+6", "SOG": "22", "CORSI": "43.2%", "Battles": "56.8%", "Take-Give": "+59", "xG": "1.03" },
  stats_note: "26 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Second pair with Vanderwal (313:14 together). Lowest points per 60 among defencemen.",
  identity: "Second-pair defenceman who defends well but does not produce enough offence. 56.8% on battles and plus 59 on take-give are strong, yet 0 goals, 5 points, and 43.2% CORSI say the puck is not going the right way often enough when he is on the ice. The job is getting the puck out clean and adding something offensively.",
  identity_bullets: ["56.8% on battles and plus 59 on take-give, the defensive details are good", "0 goals and 5 points in 26 games, the offence has to come", "43.2% CORSI is the second-lowest among defencemen"],
  projected_role: "Second-pair defenceman, penalty kill, plays with Vanderwal",
  identity_keys: [
    { title: "Get the puck out clean", bullets: ["43.2% CORSI says the puck is spending too much time in your end", "Make the first pass clean and get the puck up the ice", "A clean exit is worth more than a risky pass"] },
    { title: "Add offence", bullets: ["0 goals and 22 shots in 26 games, the shot has to become a bigger part of your game", "Get pucks through from the point, that is where defencemen score", "Jump down when the play is on your side"] },
    { title: "Keep winning battles", bullets: ["56.8% on battles is a strength, keep it there", "Win the puck on the wall and the breakout starts clean", "Your battles are what keeps the pair in games"] },
    { title: "Tighten the gap", bullets: ["Stand up at the blue line and take away time and space", "Do not back in and give the carrier room", "A tight gap starts the whole defensive play"] }
  ],
  skills: [
    { label: "Shooting", text: "0 goals on 22 shots. Get pucks through from the point and shoot when the lane opens, the goals will come." },
    { label: "Skating", text: "Good skater who can get back. Use your feet to close the gap at the blue line." },
    { label: "Puck Skills", text: "Clean first pass. Plus 59 on take-give shows the puck management is strong." },
    { label: "Compete / Strength", text: "Wins 56.8% of his battles, a strong mark. Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well enough defensively. The next step is jumping into the offence and getting pucks to the net." },
    { label: "Defensive Hockey Sense", text: "Plus 6 and reliable in his own end. The defensive reads are good, the exits and the offence are what need to come up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set." }
  ],
  off_drills: ["First pass, clean exit and up the ice", "Point shot through traffic", "Walk the line and shoot", "Breakout, skate it out and hit the far winger"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "D-zone battle on the wall, win the puck and clear", "First pass under pressure, make it clean", "Point shot through traffic, get it to the net"]
},
iannuzzi: {
  kind: "skater",
  stats: { "GP": "16", "TOI": "208:55", "TOI/GP": "13:03", "G": "0", "A": "6", "P": "6", "P/GP": "0.38", "+/-": "+9", "SOG": "12", "CORSI": "53.1%", "Battles": "53.0%", "Take-Give": "+33", "xG": "0.59" },
  stats_note: "16 CCHL regular-season games, Sep 18 - Dec 6, 2026 (InStat detail covers 16 games). CORSI is even strength only. Third pair with Bonomo (139:39 together).",
  identity: "Third-pair defenceman who is solid in limited minutes. 53.1% CORSI, 53.0% on battles, and plus 33 on take-give, all in only 13 minutes a game. Plus 9 is a strong number for the minutes. The job is to earn more ice time by doing the same things, more often.",
  identity_bullets: ["53.1% CORSI and 53.0% on battles, solid two-way numbers", "Plus 33 on take-give, the puck management is strong", "Plus 9 in 16 games on 13 minutes a night"],
  projected_role: "Third-pair defenceman, penalty kill, working toward a top-four spot",
  identity_keys: [
    { title: "Earn more ice time", bullets: ["13 minutes a game is the number to grow", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will trust you with more"] },
    { title: "Keep the puck moving", bullets: ["Plus 33 on take-give is a strength, keep it up", "Make the simple first pass and get the puck up the ice", "A clean exit is worth more than a risky pass"] },
    { title: "Shoot more", bullets: ["12 shots in 16 games is too few", "Get pucks through from the point, that is where defencemen score", "Shoot when the lane opens"] },
    { title: "Win the battles", bullets: ["53.0% on battles is solid, keep it above 50% and push toward 60%", "Win the puck on the wall and the breakout starts clean", "Your battles are what keeps the pair in games"] }
  ],
  skills: [
    { label: "Shooting", text: "0 goals on 12 shots. Get pucks through from the point and shoot when the lane opens." },
    { label: "Skating", text: "Good skater who can get back and close the gap. Use your feet to take away time at the blue line." },
    { label: "Puck Skills", text: "Clean first pass. Plus 33 on take-give shows the puck management is strong for the minutes." },
    { label: "Compete / Strength", text: "Wins 53.0% of his battles, a solid mark. Get lower and stronger on your stick." },
    { label: "Offensive Hockey Sense", text: "Reads the play well. 6 assists in 16 games shows the passing is there. Keep moving the puck fast." },
    { label: "Defensive Hockey Sense", text: "Plus 9 and reliable in his own end. The defensive reads are good, and the battles number backs it up." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set." }
  ],
  off_drills: ["First pass, clean exit and up the ice", "Point shot through traffic", "Walk the line and shoot", "Breakout, skate it out and hit the far winger"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "D-zone battle on the wall, win the puck and clear", "First pass under pressure, make it clean", "1-on-1 close the gap and force the carrier wide"]
},
macisaac: {
  kind: "skater",
  stats: { "GP": "3", "TOI": "68:48", "TOI/GP": "22:56", "G": "0", "A": "5", "P": "5", "P/GP": "1.67", "+/-": "+8", "SOG": "5", "CORSI": "61.2%", "Battles": "69.0%", "Take-Give": "+13", "xG": "0.24" },
  stats_note: "3 CCHL regular-season games only (Dec 3, 4 and 6, 2026), after joining from Yarmouth on Nov 28. Tiny sample, so every rate below is a first look, not a season. CORSI is even strength only.",
  identity: "New defenceman with an outstanding first look. Only 3 games, but the rates are the best on the team in almost every category: 61.2% CORSI, 69.0% on battles, 5 assists, and plus 8. The job is to prove it over more games, and to fix the gap at the blue line, which has already cost goals.",
  identity_bullets: ["61.2% CORSI and 69.0% on battles are the best rates on the team, on a tiny sample", "5 assists in 3 games, the passing is real", "Only 3 games, so this plan is about proving it over a full stretch, not about a season of numbers"],
  projected_role: "Top-four defenceman, power play, working toward a regular top-pair spot",
  identity_keys: [
    { title: "Prove it over more games", bullets: ["3 games is a first look, not a season", "Do the same things every night and the rates will hold up", "Earn the coaches' trust with consistency, not just one good weekend"] },
    { title: "Tighten the gap", bullets: ["You have already been caught giving up too much room at the blue line, and it cost goals", "Stand up at the line and take away time and space, do not back in", "A tight gap starts the whole defensive play"] },
    { title: "Keep winning battles", bullets: ["69.0% on battles is the best rate on the team", "Win the puck on the wall and the breakout starts clean", "Your battles set the tone"] },
    { title: "Keep moving the puck", bullets: ["5 assists in 3 games shows the passing is there", "Make the simple first pass and get the puck up the ice", "Quarterback the breakout"] }
  ],
  skills: [
    { label: "Shooting", text: "0 goals on 5 shots in 3 games. Get pucks through from the point and shoot when the lane opens." },
    { label: "Skating", text: "Strong skater who can get back and close the gap. Use your feet to take away time at the blue line instead of backing in." },
    { label: "Puck Skills", text: "Clean first pass and good hands at the line. 5 assists in 3 games shows the passing is real." },
    { label: "Compete / Strength", text: "Wins 69.0% of his battles, the best rate on the team. Strong on the puck and hard to move off it." },
    { label: "Offensive Hockey Sense", text: "Reads the play a step ahead. 5 assists in 3 games is not an accident. Knows when to jump in." },
    { label: "Defensive Hockey Sense", text: "Plus 8 in 3 games, but the gap at the blue line is the detail to fix. The reads are good, the gap is what needs work." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle when the lane is there. Join the rush and create an odd-man situation." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set." }
  ],
  off_drills: ["Walk the line and shoot through traffic", "Join the rush, 4-on-3 attack", "Breakout, skate it out and hit the far winger", "Point shot, one-timer off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in and give the carrier room, that is where the goals against have come from." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "1-on-1 close the gap and force the carrier wide", "D-zone battle on the wall, win the puck and clear", "Rush defend, read the speed and take the pass"]
},
beaudoin: {
  kind: "skater",
  stats: { "GP": "4", "TOI": "53:05", "TOI/GP": "13:16", "G": "0", "A": "0", "P": "0", "P/GP": "0.00", "+/-": "+1", "SOG": "5", "CORSI": "34.0%", "Battles": "36.1%", "Take-Give": "0", "xG": "0.29" },
  stats_note: "4 CCHL regular-season games, Sep 18 - Dec 6, 2026. Small sample, 4 games only, and at the bottom of the defence depth chart. CORSI is even strength only. Read the rates with care, but the gaps below are real and they are the work.",
  identity: "Depth defenceman working to earn a regular spot. Only 4 games, and the numbers are the weakest on the blue line: 34.0% CORSI, 36.1% on battles, and no points. He is at the bottom of the depth chart right now, and the way up is through the details: win battles, get the puck out clean, and be reliable every shift.",
  identity_bullets: ["Only 4 games, at the bottom of the defence depth chart", "34.0% CORSI and 36.1% on battles are the lowest marks among defencemen", "Plus 1, so the defensive game has not cost the team, but the puck has to start going the right way"],
  projected_role: "Depth defenceman, working toward a regular third-pair spot",
  identity_keys: [
    { title: "Win puck battles", bullets: ["36.1% is the number that has to move first, nothing else matters as much", "Get your body into the battle before your stick, and get low", "Win the puck and the breakout starts, lose it and you are defending"] },
    { title: "Get the puck out clean", bullets: ["34.0% CORSI says the puck is spending too much time in your end", "Make the simple first pass and get the puck up the ice", "A clean exit is worth more than a risky pass"] },
    { title: "Be reliable every shift", bullets: ["You are fighting for a spot, so every shift is an audition", "Make the safe play, do not try to do too much", "Be the player the coaches trust not to cost them a goal"] },
    { title: "Earn the next game", bullets: ["4 games is a start, not a job", "Win your battles and the coaches will keep putting you in", "Do the details right and the ice time follows"] }
  ],
  skills: [
    { label: "Shooting", text: "0 goals on 5 shots. Get pucks through from the point and shoot when the lane opens." },
    { label: "Skating", text: "Good size at 6 foot 3. Use your reach and your feet to close the gap instead of backing in." },
    { label: "Puck Skills", text: "The first pass has to get cleaner. Make the simple play and get the puck up the ice." },
    { label: "Compete / Strength", text: "This is the gap. 36.1% on battles is the lowest among defencemen. Get lower, get stronger on your stick, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Too early to judge on 4 games. Keep it simple, get pucks to the net, and let the offence come." },
    { label: "Defensive Hockey Sense", text: "Plus 1 in 4 games, so the defensive game has not cost the team. The work is in winning the puck back and getting it out." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the breakout." },
    { title: "Skating through the neutral zone", text: "Move the puck fast, do not hold it and let the forecheck get to you." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides." },
    { title: "Play with the puck in the offensive zone", text: "Hold the blue line and get pucks through to the net." },
    { title: "Play without the puck offensively", text: "Stay home when the play is not on your side. Be ready to get back." }
  ],
  off_drills: ["First pass, clean exit and up the ice", "Point shot through traffic", "Breakout, skate it out and hit the far winger", "Wall battle, win the puck and clear"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Use your reach and take away the middle." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. Take the pass on an odd-man rush." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over." }
  ],
  def_drills: ["D-zone battle on the wall, win the puck and clear", "Gap up at the blue line, stand up and take away time", "First pass under pressure, make it clean", "1-on-1 close the gap and force the carrier wide"]
},
campbell: {
  kind: "goalie",
  stats: { "GP": "13", "GS": "12", "TOI": "774:10", "W": "10", "L": "0", "OTL": "3", "GA": "19", "GAA": "1.47", "SV%": "95.5%", "GSAX (SOG, thru Nov 22)": "+5.0" },
  stats_note: "13 CCHL regular-season games, Sep 18 - Dec 6, 2026. 10 wins, 0 losses in regulation. Goals saved above expected is shots-on-goal only, through Nov 22, 2026 (the last four games are not in that figure).",
  identity: "Elite goaltender. 10 wins and 0 regulation losses, a 1.47 goals-against average, and 95.5% save percentage. Stops 5 more goals than expected on shots on goal. He is the reason the team is where it is, and the job now is to stay sharp and keep the details clean.",
  identity_bullets: ["10 wins, 0 regulation losses in 13 games", "1.47 goals-against average and 95.5% save percentage, both best on the team", "Plus 5.0 goals saved above expected on shots on goal, through Nov 22"],
  projected_role: "Starting goaltender, plays the big games, the backbone of the team",
  identity_keys: [
    { title: "Stay sharp every night", bullets: ["You are the best goalie in the league right now, and the work is in staying there", "Prepare the same way for every game, no matter the opponent", "Be ready early, the first shot matters as much as the last"] },
    { title: "Control the rebounds", bullets: ["A 95.5% save percentage means you stop almost everything, so make the rebounds go where you want them", "Steer pucks to the corners, not back into the slot", "Freeze the puck when there is traffic and let the defence reset"] },
    { title: "Move the puck with purpose", bullets: ["Your first pass starts the breakout, so make it a good one", "Know when to play it and when to leave it for the defence", "Talk to your defence, you see the whole ice"] },
    { title: "Own the crease", bullets: ["Be big, be square, and be still", "Trust your positioning, you do not need to chase the play", "Stay patient on the shooter and let him make the first move"] }
  ],
  skills: [
    { label: "Positioning", text: "Elite. You are square to the shooter and on your angle almost every time, which is why the save percentage is 95.5%. Keep trusting your depth and do not drift." },
    { label: "Movement", text: "Quick and controlled across the crease. The pushes are clean and you are set before the shot. Keep the movements short and efficient." },
    { label: "Rebound Control", text: "Steer pucks to the corners and swallow the ones you can. The fewer second chances you give up, the fewer goals go in." },
    { label: "Puck Handling", text: "Moves the puck well and starts the breakout. Know when to play it and when to leave it, and talk to the defence so they know what you are doing." },
    { label: "Reads", text: "Reads the play a step ahead. You know where the shot is coming from before it is taken. Keep scanning and stay patient." },
    { label: "Compete / Strength", text: "Competes on every puck and battles for every save. Strong in the crease and hard to move. Keep that edge." }
  ],
  off_tech: [
    { title: "Playing the puck behind the net", text: "Stop the puck clean and set it for the defence. Be quick and be sure, and know where you are putting it before you touch it." },
    { title: "Starting the breakout", text: "Your first pass starts the attack. Hit the open defenceman in stride and the breakout is clean." },
    { title: "Handling dump-ins", text: "Read the dump-in early and decide fast: play it or leave it. Talk to the defence so they know." },
    { title: "Communication with the defence", text: "You see the whole ice, so talk. Call the screen, call the man, and call the play." },
    { title: "Playing the puck under pressure", text: "When the forecheck is coming, make the simple play. A firm pass to the corner beats a turnover in front of your own net." }
  ],
  off_drills: ["Stop the puck and set it for the breakout", "First pass to the far defenceman in stride", "Dump-in reads, play it or leave it", "Talk through the breakout with the defence"],
  def_tech: [
    { title: "Positioning and depth", text: "Stay on your angle and at the right depth. Be big and square, and trust your positioning instead of chasing the play." },
    { title: "Save selection", text: "Pick the right save for the shot. Butterfly for the low shot, stay up for the high one, and be patient." },
    { title: "Rebound control", text: "Steer pucks to the corners and swallow the ones you can. The fewer second chances, the fewer goals." },
    { title: "Tracking through screens", text: "Find the puck through traffic and track it all the way in. Fight for your sightline and do not guess." },
    { title: "Post play and the rush", text: "Be set on the post and read the rush. Know when to challenge and when to hold your ground." }
  ],
  def_drills: ["Angle and depth, be square and set", "Rebound control, steer it to the corner", "Screen shots, fight for the sightline", "Post play, seal the post and read the pass"]
},
heideman: {
  kind: "goalie",
  stats: { "GP": "14", "GS": "14", "TOI": "812:06", "W": "7", "L": "2", "OTL": "4", "GA": "36", "GAA": "2.66", "SV%": "91.9%", "GSAX (SOG, thru Nov 22)": "-6.5" },
  stats_note: "14 CCHL regular-season games, Sep 18 - Dec 6, 2026. 7 wins, 2 losses, 4 overtime losses. Goals saved above expected is shots-on-goal only, through Nov 22, 2026 (the last four games are not in that figure). That number says he is stopping fewer than expected, and it is the gap to close.",
  identity: "Starting goaltender who has played the most minutes on the team, but the numbers say he is stopping fewer than he should. 91.9% save percentage and minus 6.5 goals saved above expected on shots on goal, through Nov 22. The job is positioning and tracking, because the saves are there when he is square and set.",
  identity_bullets: ["14 starts, the most minutes of any goalie on the team", "91.9% save percentage and a 2.66 goals-against average", "Minus 6.5 goals saved above expected on shots on goal, through Nov 22, which is the gap to close"],
  projected_role: "Starting goaltender, shares the net with Campbell, needs to get back to expected",
  identity_keys: [
    { title: "Get back to expected", bullets: ["Minus 6.5 goals saved above expected is the number to fix first", "The saves are there when you are square and set, so be square and set more often", "Trust your positioning, do not chase the play"] },
    { title: "Track the puck", bullets: ["Fight for your sightline through traffic and track the puck all the way in", "Do not guess, read the release and react to it", "Be patient on the shooter and let him make the first move"] },
    { title: "Control the rebounds", bullets: ["Steer pucks to the corners, not back into the slot", "Freeze the puck when there is traffic and let the defence reset", "The fewer second chances you give up, the fewer goals go in"] },
    { title: "Own the crease", bullets: ["Be big, be square, and be still", "Stay at the right depth, do not drift too deep", "Battle for every puck and every save"] }
  ],
  skills: [
    { label: "Positioning", text: "This is the work. When you are square and on your angle, the saves come. When you drift or chase, the goals go in. Stay set and trust your depth." },
    { label: "Movement", text: "The pushes are there, but they have to be clean and on time. Short, efficient movements, and be set before the shot." },
    { label: "Rebound Control", text: "Steer pucks to the corners and swallow the ones you can. Second chances are where the goals against are coming from." },
    { label: "Puck Handling", text: "Moves the puck well enough to start the breakout. Know when to play it and when to leave it, and talk to the defence." },
    { label: "Reads", text: "Reads the play well when he is patient. The work is in staying patient and not guessing, especially on the rush." },
    { label: "Compete / Strength", text: "Competes on every puck and battles for every save. The compete is there, the positioning has to match it." }
  ],
  off_tech: [
    { title: "Playing the puck behind the net", text: "Stop the puck clean and set it for the defence. Be quick and be sure." },
    { title: "Starting the breakout", text: "Your first pass starts the attack. Hit the open defenceman in stride." },
    { title: "Handling dump-ins", text: "Read the dump-in early and decide fast: play it or leave it. Talk to the defence." },
    { title: "Communication with the defence", text: "You see the whole ice, so talk. Call the screen, call the man, and call the play." },
    { title: "Playing the puck under pressure", text: "When the forecheck is coming, make the simple play. A firm pass to the corner beats a turnover in front of your own net." }
  ],
  off_drills: ["Stop the puck and set it for the breakout", "First pass to the far defenceman in stride", "Dump-in reads, play it or leave it", "Talk through the breakout with the defence"],
  def_tech: [
    { title: "Positioning and depth", text: "Stay on your angle and at the right depth. Be big and square, and trust your positioning instead of chasing the play. This is the number one fix." },
    { title: "Save selection", text: "Pick the right save for the shot. Butterfly for the low shot, stay up for the high one, and be patient." },
    { title: "Rebound control", text: "Steer pucks to the corners and swallow the ones you can. The fewer second chances, the fewer goals." },
    { title: "Tracking through screens", text: "Find the puck through traffic and track it all the way in. Fight for your sightline and do not guess." },
    { title: "Post play and the rush", text: "Be set on the post and read the rush. Know when to challenge and when to hold your ground." }
  ],
  def_drills: ["Angle and depth, be square and set", "Rebound control, steer it to the corner", "Screen shots, fight for the sightline", "Post play, seal the post and read the pass"]
},
delamaire: {
  kind: "skater",
  stats: { "GP": "13", "TOI": "193:54", "TOI/GP": "14:55", "G": "4", "A": "8", "P": "12", "P/GP": "0.92", "+/-": "+5", "SOG": "20", "CORSI": "51.0%", "Battles": "36.4%", "FO%": "57.1%", "Take-Give": "-24", "xG": "2.96" },
  stats_note: "13 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Nearly a point a game from a middle-six role, with battles and puck management as the work.",
  identity: "Productive middle-six forward. 12 points in 13 games, 4 goals on 2.96 expected goals, and a plus 5. He scores and he drives play at even strength, but the battles and the puck management are holding him back.",
  identity_bullets: ["12 points in 13 games, 0.92 points per game", "4 goals on 2.96 expected goals, he finishes above what the chances say", "51.0% CORSI, he drives play at even strength"],
  projected_role: "Middle-six winger, second power-play unit, scores at nearly a point a game",
  identity_keys: [
    { title: "Win more puck battles", bullets: ["36.4% on battles is the clearest gap in your game, and it is below the team line", "Get your body and stick into the battle first, not second", "Win the puck back and your line stays in the offensive zone"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 24, the puck is coming off your stick too often", "Make the simple play when there is nothing on, live to play another shift", "Fewer turnovers means more time with the puck and more points"] },
    { title: "Keep finishing", bullets: ["4 goals on 20 shots, and you score more than the chances say you should", "Get to the net front and the slot, that is where your goals come from", "Shoot with a purpose, you pick good spots"] },
    { title: "Keep the pace", bullets: ["0.92 points per game is a top-six pace, hold it", "Be reliable in your own end first, the offence follows", "Win your draws when you take them, 57.1% is a good start"] }
  ],
  skills: [
    { label: "Shooting", text: "4 goals on 20 shots. You finish above expected, so keep getting to the slot and shooting in stride." },
    { label: "Skating", text: "Good north-south speed. Use it to separate on the forecheck and to get back on the backcheck." },
    { label: "Puck Skills", text: "Clean hands and a good first pass, 8 assists in 13 games. The work is in protecting the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (36.4%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Reads the play well and finds the soft ice. 12 points in 13 games is the proof. Keep trusting that read." },
    { label: "Defensive Hockey Sense", text: "Plus 5 and 51.0% CORSI, you are fine without the puck. The battles number has to come up for the line to defend better." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Start the breakout with a clean first touch. Face the play, take the puck on your forehand, and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best when you enter the zone with the puck and a step on the defender." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes, not one." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. You create from the half-wall, so get there and stay dangerous." },
    { title: "Play without the puck offensively", text: "Move to the slot when your linemate has the puck. Your goals come from getting open, not from standing still." }
  ],
  off_drills: ["1-on-1 drive the net with a shot in stride", "Half-wall seam pass and one-timer", "Neutral-zone regroup and attack the blue line with speed", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the puck carrier with your stick in the lane. Do not let him walk to the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and trust the structure. Win your battle and the zone clears." },
    { title: "Defending the rush, gap", text: "Pick the carrier up at the blue line and take away his time. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break the other way." }
  ],
  def_drills: ["1-on-1 close the gap at the blue line", "D-zone battle and clear, win the puck first", "Backcheck through the middle and pick up your man", "High forward reload after a turnover"]
},
cox: {
  kind: "skater",
  stats: { "GP": "15", "TOI": "118:54", "TOI/GP": "7:56", "G": "1", "A": "4", "P": "5", "P/GP": "0.33", "+/-": "+4", "SOG": "7", "CORSI": "39.9%", "Battles": "41.1%", "FO%": "44.0%", "Take-Give": "-27", "xG": "1.05" },
  stats_note: "15 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Limited minutes at 7:56 a game, so the plan is about earning more ice time, not about a season of numbers.",
  identity: "Depth forward working for more ice time. 15 games at under 8 minutes a night, 5 points, and a plus 4. He does not hurt the team, but the possession and the puck management have to come up for the minutes to grow.",
  identity_bullets: ["5 points in 15 games on limited minutes", "Plus 4, he does not hurt the team when he is on the ice", "Only 7:56 a game, so this plan is about earning more ice time"],
  projected_role: "Depth forward, working toward a regular spot and more minutes",
  identity_keys: [
    { title: "Earn more ice time", bullets: ["7:56 a game is a depth role, the minutes grow when the details are right", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep putting you in"] },
    { title: "Win more puck battles", bullets: ["41.1% on battles is below the team line", "Get your body and stick into the battle first, not second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 27, the puck is coming off your stick too often", "Make the simple play when there is nothing on, live to play another shift", "Fewer turnovers means more trust and more minutes"] },
    { title: "Drive play forward", bullets: ["39.9% CORSI says the puck is going the wrong way too often", "Get the puck deep and go to work on the forecheck", "Do not try to do too much, do your job every shift"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 7 shots. Get to the net front and shoot in stride when the lane is there." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass, 4 assists in 15 games. Protect the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (41.1%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Finds the soft ice and makes the simple play. Keep it simple and the points will come with the minutes." },
    { label: "Defensive Hockey Sense", text: "Plus 4, he is responsible without the puck. The possession number has to come up for the role to grow." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Start the breakout with a clean first touch. Face the play, take the puck on your forehand, and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best when you enter the zone with the puck and a step on the defender." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes, not one." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. You create from the half-wall, so get there and stay dangerous." },
    { title: "Play without the puck offensively", text: "Move to the slot when your linemate has the puck. Your goals come from getting open, not from standing still." }
  ],
  off_drills: ["1-on-1 drive the net with a shot in stride", "Half-wall seam pass and one-timer", "Neutral-zone regroup and attack the blue line with speed", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the puck carrier with your stick in the lane. Do not let him walk to the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and trust the structure. Win your battle and the zone clears." },
    { title: "Defending the rush, gap", text: "Pick the carrier up at the blue line and take away his time. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break the other way." }
  ],
  def_drills: ["1-on-1 close the gap at the blue line", "D-zone battle and clear, win the puck first", "Backcheck through the middle and pick up your man", "High forward reload after a turnover"]
},
barnett: {
  kind: "skater",
  stats: { "GP": "11", "TOI": "95:40", "TOI/GP": "8:42", "G": "1", "A": "3", "P": "4", "P/GP": "0.36", "+/-": "+4", "SOG": "7", "CORSI": "39.4%", "Battles": "44.9%", "FO%": "41.7%", "Take-Give": "-21", "xG": "1.13" },
  stats_note: "11 CCHL regular-season games, Sep 18 - Dec 6, 2026. CORSI is even strength only. Limited minutes at 8:42 a game, so the plan is about earning more ice time, not about a season of numbers.",
  identity: "Depth forward working for more ice time. 11 games at under 9 minutes a night, 4 points, and a plus 4. He does not hurt the team, but the possession and the puck management have to come up for the minutes to grow.",
  identity_bullets: ["4 points in 11 games on limited minutes", "Plus 4, he does not hurt the team when he is on the ice", "Only 8:42 a game, so this plan is about earning more ice time"],
  projected_role: "Depth forward, working toward a regular spot and more minutes",
  identity_keys: [
    { title: "Earn more ice time", bullets: ["8:42 a game is a depth role, the minutes grow when the details are right", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep putting you in"] },
    { title: "Win more puck battles", bullets: ["44.9% on battles is below the team line", "Get your body and stick into the battle first, not second", "Winning the puck back is how your line stays in the offensive zone"] },
    { title: "Take care of the puck", bullets: ["Take-give is minus 21, the puck is coming off your stick too often", "Make the simple play when there is nothing on, live to play another shift", "Fewer turnovers means more trust and more minutes"] },
    { title: "Drive play forward", bullets: ["39.4% CORSI says the puck is going the wrong way too often", "Get the puck deep and go to work on the forecheck", "Do not try to do too much, do your job every shift"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 7 shots. Get to the net front and shoot in stride when the lane is there." },
    { label: "Skating", text: "Good speed. Use it on the forecheck to close the gap and on the backcheck to get to your man first." },
    { label: "Puck Skills", text: "Clean hands and a good first pass, 3 assists in 11 games. Protect the puck through contact." },
    { label: "Compete / Strength", text: "Competes hard but loses too many battles (44.9%). Get lower, get your stick in first, and win the 50-50s." },
    { label: "Offensive Hockey Sense", text: "Finds the soft ice and makes the simple play. Keep it simple and the points will come with the minutes." },
    { label: "Defensive Hockey Sense", text: "Plus 4, he is responsible without the puck. The possession number has to come up for the role to grow." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Start the breakout with a clean first touch. Face the play, take the puck on your forehand, and move it north in one motion." },
    { title: "Skating through the neutral zone", text: "Carry with speed and attack the blue line. You are at your best when you enter the zone with the puck and a step on the defender." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes, not one." },
    { title: "Play with the puck in the offensive zone", text: "Hold the puck on the wall and look for the seam. You create from the half-wall, so get there and stay dangerous." },
    { title: "Play without the puck offensively", text: "Move to the slot when your linemate has the puck. Your goals come from getting open, not from standing still." }
  ],
  off_drills: ["1-on-1 drive the net with a shot in stride", "Half-wall seam pass and one-timer", "Neutral-zone regroup and attack the blue line with speed", "Slot find and shoot off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the puck carrier with your stick in the lane. Do not let him walk to the middle." },
    { title: "Team defending in the defensive zone", text: "Stay on your side and trust the structure. Win your battle and the zone clears." },
    { title: "Defending the rush, gap", text: "Pick the carrier up at the blue line and take away his time. A tight gap starts the whole defensive play." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Be the high forward. Stay above the puck so a turnover does not turn into a break the other way." }
  ],
  def_drills: ["1-on-1 close the gap at the blue line", "D-zone battle and clear, win the puck first", "Backcheck through the middle and pick up your man", "High forward reload after a turnover"]
},
pasher: {
  kind: "skater",
  stats: { "GP": "1", "TOI": "14:36", "TOI/GP": "14:36", "G": "1", "A": "0", "P": "1", "P/GP": "1.00", "+/-": "+2", "SOG": "1", "CORSI": "37.1%", "Battles": "68.8%", "Take-Give": "-1", "xG": "0.03" },
  stats_note: "1 CCHL regular-season game, Nov 13, 2026 vs Kemptville. Almost no data, one game only, as an affiliate call-up. Everything below is about earning the next call-up, not about a season of numbers. CORSI is even strength only.",
  identity: "Affiliate defenceman with a strong first look. One game, one goal, plus 2, and 68.8% on battles. There is not enough here to judge him, so the plan is simple: earn the next call-up, defend hard, and build from there.",
  identity_bullets: ["1 goal in his only game, a good first look", "68.8% on battles in that game, the best part of his night", "Only 1 game as an affiliate, so this plan is about earning the next call-up, not fixing a season of numbers"],
  projected_role: "Affiliate defenceman, working toward a regular spot",
  identity_keys: [
    { title: "Earn the next call-up", bullets: ["One good game is a start, not a job", "Be reliable in your own end first, the offence follows", "Win your battles and the coaches will keep calling you up"] },
    { title: "Keep winning battles", bullets: ["68.8% in your only game is a strong sign, keep it up", "Get your body into the battle first and your stick in second", "Winning the puck back is how your pairing stays in the offensive zone"] },
    { title: "Defend the blue line", bullets: ["Stand up at the blue line and take away time and space", "Do not back in and give the carrier room", "A tight gap starts the whole defensive play"] },
    { title: "Keep it simple", bullets: ["Make the simple, fast first pass", "Get the puck out and go to work on the forecheck", "Do not try to do too much, do your job every shift"] }
  ],
  skills: [
    { label: "Shooting", text: "1 goal on 1 shot in his only game. Get pucks through from the point and pick your spots." },
    { label: "Skating", text: "Good feet for a defenceman. Use them to close the gap at the blue line instead of backing in." },
    { label: "Puck Skills", text: "Clean first pass. Move it north in one motion and do not force it under pressure." },
    { label: "Compete / Strength", text: "Strong on the puck, 68.8% on battles in his only game. Hard to move off it, keep that edge." },
    { label: "Offensive Hockey Sense", text: "Jumped in and scored in his only game. Know when to join the rush and when to stay home." },
    { label: "Defensive Hockey Sense", text: "Plus 2 in his only game. Reliable without the puck, but one game is too early to judge." }
  ],
  off_tech: [
    { title: "Defensive touches", text: "Take the puck with your head up and move it north in one motion. A clean first pass starts the whole breakout." },
    { title: "Skating through the neutral zone", text: "Carry the puck through the middle with speed when the lane is there. Join the rush when the play is on." },
    { title: "Neutral-zone touches", text: "Support the puck through the middle. Be an option on both sides so the breakout has two lanes." },
    { title: "Play with the puck in the offensive zone", text: "Walk the blue line and get pucks through to the net. Hold the line and keep the puck in." },
    { title: "Play without the puck offensively", text: "Jump down when the play is on your side and the coverage is set. Be a shooting option, not a spectator." }
  ],
  off_drills: ["Walk the line and shoot through traffic", "Breakout, skate it out and hit the far winger", "Join the rush, 4-on-3 attack", "Point shot, one-timer off the pass"],
  def_tech: [
    { title: "1v1 defending in the defensive zone", text: "Close on the carrier with your stick in the lane. Take away the middle and force him to the wall." },
    { title: "Team defending in the defensive zone", text: "Own your side and help on the walls. Win your battle and the puck comes out." },
    { title: "Defending the rush, gap", text: "Stand up at the blue line and take away time and space. Do not back in and give the carrier room." },
    { title: "Defending the rush, reads", text: "Read speed and numbers. If it is an odd-man rush, take the pass and force the shot from outside." },
    { title: "Defensive positioning in the offensive zone", text: "Hold the line when the puck is in deep, but be ready to get back the moment it turns over. Read the danger early." }
  ],
  def_drills: ["Gap up at the blue line, stand up and take away time", "1-on-1 close the gap and force the carrier wide", "D-zone battle on the wall, win the puck and clear", "Rush defend, read the speed and take the pass"]
},
ohare: {
  kind: "goalie",
  stats: { "GP": "0", "GS": "0", "TOI": "0:00", "W": "0", "L": "0", "OTL": "0", "GA": "0", "GAA": "-", "SV%": "-", "GSAX (SOG, thru Nov 22)": "-" },
  stats_note: "No CCHL regular-season games yet, Sep 18 - Dec 6, 2026. Affiliate goaltender who has not played a regular-season game. Everything below is about being ready for a debut and earning the next call-up, not about a season of numbers.",
  identity: "Affiliate goaltender waiting for a debut. No regular-season games yet, so there are no numbers to judge. The plan is simple: be ready every night, work the details in practice, and earn the first start.",
  identity_bullets: ["No regular-season games yet, so this plan is about being ready, not fixing numbers", "Affiliate goaltender, third on the depth chart", "Earn the debut by being the most prepared goalie in the room"],
  projected_role: "Affiliate goaltender, working toward a regular-season debut",
  identity_keys: [
    { title: "Be ready every night", bullets: ["A debut can come with no warning, so prepare the same way for every game", "Be ready early, the first shot matters as much as the last", "Study the shooters and know their tendencies before you play them"] },
    { title: "Own the details in practice", bullets: ["Positioning and tracking are the work when there are no games to judge", "Be square and set on every rep, not just the ones that count", "Control the rebounds in practice the way you will in a game"] },
    { title: "Control the rebounds", bullets: ["Steer pucks to the corners, not back into the slot", "Freeze the puck when there is traffic and let the defence reset", "The fewer second chances you give up, the fewer goals go in"] },
    { title: "Own the crease", bullets: ["Be big, be square, and be still", "Stay at the right depth, do not drift too deep", "Battle for every puck and every save"] }
  ],
  skills: [
    { label: "Positioning", text: "This is the work. Be square and on your angle on every rep, and trust your depth instead of chasing the play." },
    { label: "Movement", text: "Short, efficient pushes, and be set before the shot. Clean movements, on time, every time." },
    { label: "Rebound Control", text: "Steer pucks to the corners and swallow the ones you can. Second chances are where the goals against come from." },
    { label: "Puck Handling", text: "Stop the puck clean and set it for the defence. Know when to play it and when to leave it, and talk to the defence." },
    { label: "Reads", text: "Read the release and react to it, do not guess. Track the puck all the way in and be patient on the shooter." },
    { label: "Compete / Strength", text: "Battle for every puck and every save. Strong in the crease and hard to move, keep that edge." }
  ],
  off_tech: [
    { title: "Playing the puck behind the net", text: "Stop the puck clean and set it for the defence. Be quick and be sure." },
    { title: "Starting the breakout", text: "Your first pass starts the attack. Hit the open defenceman in stride." },
    { title: "Handling dump-ins", text: "Read the dump-in early and decide fast: play it or leave it. Talk to the defence." },
    { title: "Communication with the defence", text: "You see the whole ice, so talk. Call the screen, call the man, and call the play." },
    { title: "Playing the puck under pressure", text: "When the forecheck is coming, make the simple play. A firm pass to the corner beats a turnover in front of your own net." }
  ],
  off_drills: ["Stop the puck and set it for the breakout", "First pass to the far defenceman in stride", "Dump-in reads, play it or leave it", "Talk through the breakout with the defence"],
  def_tech: [
    { title: "Positioning and depth", text: "Stay on your angle and at the right depth. Be big and square, and trust your positioning instead of chasing the play." },
    { title: "Save selection", text: "Pick the right save for the shot. Butterfly for the low shot, stay up for the high one, and be patient." },
    { title: "Rebound control", text: "Steer pucks to the corners and swallow the ones you can. The fewer second chances, the fewer goals." },
    { title: "Tracking through screens", text: "Find the puck through traffic and track it all the way in. Fight for your sightline and do not guess." },
    { title: "Post play and the rush", text: "Be set on the post and read the rush. Know when to challenge and when to hold your ground." }
  ],
  def_drills: ["Angle and depth, be square and set", "Rebound control, steer it to the corner", "Screen shots, fight for the sightline", "Post play, seal the post and read the pass"]
}

};

module.exports = { DEV_PLANS };
