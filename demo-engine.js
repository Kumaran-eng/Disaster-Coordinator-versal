/* Client-side Wayanad Disaster Coordinator Engine (Zero API calls, zero login, Vercel static demo) */
(() => {
  const STORAGE_KEY = 'cs_vercel_demo_state_v1';
  const CHANNEL_NAME = 'cs_vercel_demo_bus_v1';
  const bus = typeof BroadcastChannel === 'function' ? new BroadcastChannel(CHANNEL_NAME) : null;

  const WAYANAD_LANDMARKS = {
    kalpetta: [11.6085, 76.0827],
    meppadi: [11.5542, 76.1298],
    'meppadi bridge': [11.5568, 76.1312],
    chooralmala: [11.4988, 76.1533],
    mundakkai: [11.4822, 76.1565],
    'sulthan bathery': [11.6626, 76.2638],
    bathery: [11.6626, 76.2638],
    mananthavady: [11.8014, 76.0044],
    vythiri: [11.5515, 76.0405],
    padinjarathara: [11.6695, 75.9935],
    pulpally: [11.7918, 76.1684],
    panamaram: [11.7418, 76.0748],
    ambalavayal: [11.6177, 76.2102],
    kuppadi: [11.6788, 76.2465],
    vellamunda: [11.7248, 75.9522],
    thirunelly: [11.9116, 75.9958],
    pozuthana: [11.5772, 76.0174],
    thariyode: [11.6226, 75.9977],
    banasura: [11.6708, 75.9577],
    kuruva: [11.8219, 76.0921],
    lakkidi: [11.5125, 76.0185],
    thamarassery: [11.4146, 75.9369],
    muttil: [11.6254, 76.1211],
    kainatty: [11.6227, 76.0853],
    kenichira: [11.7096, 76.1536],
    meenangadi: [11.6562, 76.1714],
    karlad: [11.6485, 75.9844],
    chembra: [11.5469, 76.0897],
    pookode: [11.5425, 76.0273],
    kambalakkad: [11.6624, 76.0598],
    wayanad: [11.6854, 76.1320],
    'மேப்பாடி': [11.5542, 76.1298],
    'கல்பெட்டா': [11.6085, 76.0827],
    'வைத்திரி': [11.5515, 76.0405],
    'മേപ്പാടി': [11.5542, 76.1298],
    'കൽപ്പറ്റ': [11.6085, 76.0827],
    'വൈത്തിരി': [11.5515, 76.0405],
  };

  const PEOPLE_HAZARD_RE = /\b(rock\s*fall|rockfall|land\s*slide|landslide|mudslide|road\s*block(?:ed|age)?|bridge\s*(?:collapse|washed|damaged|blocked|broken)|tree\s*(?:fallen|fell|blocking)|flood(?:ed|ing)?|submerged|debris\s*blocking)\b/i;
  const CLEARANCE_RE = /\b(cleared|all clear|road clear(?:ed)?|bridge clear(?:ed)?|area clear(?:ed)?|block(?:age)? clear(?:ed)?|debris removed|route open|reopened|traffic resumed|obstacle clear(?:ed)?|path clear(?:ed)?|water receded|flood receded|hazard cleared)\b/i;
  const NOT_CLEARED_RE = /\b(not\s+(?:yet\s+|been\s+)?clear(?:ed)?|isn't\s+clear(?:ed)?|is\s+not\s+clear(?:ed)?|still\s+blocked)\b/i;

  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  const nowIso = () => new Date().toISOString();

  function seedState() {
    const tNow = nowIso();
    return {
      teams: {
        food: {
          user_id: 'demo_food_1',
          display_name: 'Kalpetta Community Kitchen',
          role: 'food',
          location_label: 'Kalpetta, Wayanad',
          latitude: 11.6085,
          longitude: 76.0827,
          food_people: 120,
          rescue_teams: 0,
          equipment: [],
          ambulances: 0,
          beds: 0,
          doctors: 0,
          available: true,
          updated_at: tNow,
        },
        rescue: {
          user_id: 'demo_rescue_1',
          display_name: 'Meppadi Water & Hill Rescue',
          role: 'rescue',
          location_label: 'Meppadi, Wayanad',
          latitude: 11.5542,
          longitude: 76.1298,
          food_people: 0,
          rescue_teams: 3,
          equipment: ['Boats', 'Rescue Radar', 'Ropes & Harnesses'],
          ambulances: 0,
          beds: 0,
          doctors: 0,
          available: true,
          updated_at: tNow,
        },
        hospital: {
          user_id: 'demo_hospital_1',
          display_name: 'Sulthan Bathery District Hospital',
          role: 'hospital',
          location_label: 'Sulthan Bathery, Wayanad',
          latitude: 11.6626,
          longitude: 76.2638,
          food_people: 0,
          rescue_teams: 0,
          equipment: [],
          ambulances: 4,
          beds: 25,
          doctors: 6,
          available: true,
          updated_at: tNow,
        },
      },
      extraTeams: [
        {
          user_id: 'demo_food_2',
          display_name: 'Vythiri Relief Kitchen',
          role: 'food',
          location_label: 'Vythiri, Wayanad',
          latitude: 11.5515,
          longitude: 76.0405,
          food_people: 80,
          rescue_teams: 0,
          equipment: [],
          ambulances: 0,
          beds: 0,
          doctors: 0,
          available: true,
        },
      ],
      officerReports: [
        {
          id: 'rep_seed_1',
          officer_id: 'demo_officer_1',
          officer_name: 'Local officer',
          raw_message: 'Rockfall blocking one lane near Meppadi bridge',
          hazard_type: 'rockfall',
          severity: 'high',
          summary: 'Rockfall partial blockage near Meppadi bridge',
          location_label: 'meppadi bridge',
          latitude: 11.5568,
          longitude: 76.1312,
          status: 'active',
          created_at: tNow,
        },
      ],
      requests: [],
      assignments: [],
      notifications: {
        people: [],
        food: [],
        rescue: [],
        hospital: [],
        local_officer: [],
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = seedState();
    saveState(fresh, null);
    return fresh;
  }

  function saveState(state, eventNotice = { type: 'state.updated' }) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (eventNotice && bus) {
      try { bus.postMessage(eventNotice); } catch (_) {}
    }
    if (eventNotice) {
      window.dispatchEvent(new CustomEvent('cs-demo-event', { detail: eventNotice }));
    }
  }

  function pushNotification(state, role, type, payload) {
    if (!state.notifications[role]) state.notifications[role] = [];
    const item = { id: uid(), type, payload, createdAt: nowIso() };
    state.notifications[role].unshift(item);
    state.notifications[role] = state.notifications[role].slice(0, 40);
    return item;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const r = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2
      + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return 2 * r * Math.asin(Math.sqrt(a));
  }

  function geocodeLandmark(text) {
    const norm = String(text || '').toLowerCase().trim();
    let best = null;
    let bestLen = 0;
    for (const [name, coords] of Object.entries(WAYANAD_LANDMARKS)) {
      if (norm.includes(name) && name.length > bestLen) {
        best = coords;
        bestLen = name.length;
      }
    }
    if (best) return { latitude: best[0], longitude: best[1], matched: true };
    return { latitude: 11.6085, longitude: 76.0827, matched: false };
  }

  function extractPeopleCount(text) {
    const m = String(text || '').match(/(\d{1,5})\s*(?:people|persons?|members?|patients?|victims?|kids?|children|elderly|adults?|villagers?|packs?|meals?|பேர்|பேருக்கு|ആളുകൾ|लोग|ಜನ)/i)
      || String(text || '').match(/\bfor\s+(\d{1,5})\b/i)
      || String(text || '').match(/^\s*(\d{1,4})\s*$/);
    return m ? Math.max(1, Number(m[1])) : 0;
  }

  function detectCategory(text) {
    const t = String(text || '').toLowerCase();
    if (/(hospital|medical|doctor|ambulance|injured|bleeding|trauma|medicine|clinic|oxygen|pregnant|sick|மருத்துவ|ആശുപത്രി|अस्पताल)/i.test(t)) return 'hospital';
    if (/(rescue|trapped|stranded|flood|landslide|rockfall|collapsed|evacuate|boat|rubble|மீட்பு|രക്ഷാ|बचाव)/i.test(t)) return 'rescue';
    if (/(food|meal|water|ration|hungry|rice|bread|kitchen|milk|baby food|packet|உணவு|ഭക്ഷണം|खाना)/i.test(t)) return 'food';
    return 'other';
  }

  function detectRescueType(text, category) {
    if (category !== 'rescue') return null;
    const t = String(text || '').toLowerCase();
    if (/(flood|water|drown|river|submerged|rising water|boat)/i.test(t)) return 'flood';
    if (/(collapse|rubble|trapped under|building|wall|radar)/i.test(t)) return 'structural';
    if (/(stranded|rooftop|hill|cut off|isolated|cliff)/i.test(t)) return 'stranded';
    return 'other';
  }

  function detectUrgency(text) {
    const t = String(text || '').toLowerCase();
    if (/(critical|dying|unconscious|heavy bleeding|drowning|collapsed|life[- ]threatening|emergency)/i.test(t)) return 'critical';
    if (/(urgent|immediately|fast|quick|trapped|injured|flood|elderly|baby|children)/i.test(t)) return 'urgent';
    return 'normal';
  }

  function triageRequest(message, locationLabel) {
    const category = detectCategory(message);
    const peopleCount = extractPeopleCount(message);
    const urgency = detectUrgency(message);
    const rescueType = detectRescueType(message, category);

    if (category === 'other') {
      return {
        route: 'needs_human',
        category: 'other',
        people_count: peopleCount,
        urgency,
        rescue_type: null,
        summary: message.slice(0, 140),
        clarification_question: `Could you clarify what type of support is needed near ${locationLabel}: food, rescue, or hospital care?`,
      };
    }
    if (peopleCount < 1) {
      return {
        route: 'needs_count',
        category,
        people_count: 0,
        urgency,
        rescue_type: rescueType,
        summary: `${category} support near ${locationLabel}`,
        clarification_question: `How many people need ${category} support near ${locationLabel}?`,
      };
    }
    return {
      route: category,
      category,
      people_count: peopleCount,
      urgency,
      rescue_type: rescueType,
      summary: `${category} needed for ${peopleCount} near ${locationLabel}`,
      clarification_question: null,
    };
  }

  function checkRouteHazards(state, lat, lon, radiusKm = 5.0, excludeReqId = null) {
    const hazards = [];
    for (const r of state.officerReports) {
      if ((r.status || 'active') === 'cleared') continue;
      const dist = haversineKm(lat, lon, r.latitude, r.longitude);
      if (dist <= radiusKm) {
        hazards.push({
          id: r.id,
          source: 'officer',
          status: r.status || 'active',
          hazard_type: r.hazard_type,
          severity: r.severity,
          summary: r.summary,
          location_label: r.location_label,
          latitude: r.latitude,
          longitude: r.longitude,
          distance_km: Number(dist.toFixed(2)),
        });
      }
    }
    const uToSev = { critical: 'critical', urgent: 'high', normal: 'medium' };
    for (const req of state.requests) {
      if (req.status === 'completed' || (excludeReqId && req.id === excludeReqId)) continue;
      const m = `${req.raw_message} ${req.summary}`.match(PEOPLE_HAZARD_RE);
      if (!m) continue;
      const dist = haversineKm(lat, lon, req.latitude, req.longitude);
      if (dist <= radiusKm) {
        const kw = m[1].toLowerCase();
        const hType = kw.includes('rock') ? 'rockfall' : kw.includes('land') ? 'landslide' : kw.includes('flood') ? 'flood' : 'road_blockage';
        hazards.push({
          id: req.id,
          source: 'people',
          status: 'active',
          hazard_type: hType,
          severity: uToSev[req.urgency] || 'medium',
          summary: req.summary,
          location_label: req.location_label,
          latitude: req.latitude,
          longitude: req.longitude,
          distance_km: Number(dist.toFixed(2)),
        });
      }
    }
    hazards.sort((a, b) => a.distance_km - b.distance_km);
    if (hazards.length) {
      const top = hazards[0];
      top.suggestion = `Caution: ${top.hazard_type.replaceAll('_', ' ')} (${top.severity}) reported ${top.distance_km} km near ${top.location_label}. Use alternate approach or coordinate clearance.`;
    }
    return hazards;
  }

  function hazardsBlockingRoute(teamLat, teamLon, reqLat, reqLon, hazards) {
    const blockingTypes = new Set(['rockfall', 'landslide', 'flood', 'road_blockage']);
    const kmPerLat = 111.32;
    const kmPerLon = 111.32 * Math.cos((((teamLat + reqLat) / 2) * Math.PI) / 180);
    const bx = (reqLon - teamLon) * kmPerLon;
    const by = (reqLat - teamLat) * kmPerLat;
    const segLenSq = bx * bx + by * by;
    const blocking = [];
    for (const h of hazards) {
      if (!blockingTypes.has(h.hazard_type)) continue;
      const dReq = haversineKm(h.latitude, h.longitude, reqLat, reqLon);
      const dTeam = haversineKm(h.latitude, h.longitude, teamLat, teamLon);
      if (dReq < 0.15) continue;
      if (dTeam <= 1.5) { blocking.push(h); continue; }
      if (segLenSq <= 0.01) continue;
      const hx = (h.longitude - teamLon) * kmPerLon;
      const hy = (h.latitude - teamLat) * kmPerLat;
      const t = (hx * bx + hy * by) / segLenSq;
      if (t >= 0.02 && t <= 0.98) {
        const perp = Math.hypot(hx - t * bx, hy - t * by);
        if (perp <= 1.5) blocking.push(h);
      }
    }
    return blocking;
  }

  function allTeamsPool(state) {
    return [state.teams.food, state.teams.rescue, state.teams.hospital, ...(state.extraTeams || [])].filter(Boolean);
  }

  function findTeamById(state, id) {
    return allTeamsPool(state).find((t) => t.user_id === id);
  }

  function doctorsNeeded(urgency, count) {
    if (urgency === 'critical') return Math.max(1, count);
    if (urgency === 'urgent') return Math.max(1, Math.ceil(count / 3));
    return 1;
  }

  function dispatchRequest(state, req) {
    const advisories = checkRouteHazards(state, req.latitude, req.longitude, 5.0, req.id);
    req.route_advisories = advisories;
    const pool = allTeamsPool(state)
      .filter((t) => t.role === req.category && t.available)
      .map((t) => ({
        team: t,
        dist: haversineKm(t.latitude, t.longitude, req.latitude, req.longitude),
        blocked: hazardsBlockingRoute(t.latitude, t.longitude, req.latitude, req.longitude, advisories).length > 0,
      }))
      .sort((a, b) => Number(a.blocked) - Number(b.blocked) || a.dist - b.dist);

    const eligible = pool.filter(({ team }) => {
      if (req.category === 'food') return (team.food_people || 0) > 0;
      if (req.category === 'rescue') return (team.rescue_teams || 0) > 0;
      return (team.beds || 0) > 0 && (team.doctors || 0) >= 1;
    });

    const notes = [];
    if (!eligible.length) {
      req.status = 'unmatched';
      pushNotification(state, 'people', 'request.unmatched', { requestId: req.id, status: 'unmatched' });
      return;
    }

    if (pool.some((p) => p.blocked) && eligible.some((p) => !p.blocked)) {
      notes.push(`Route-aware coordinator avoided blocked corridor near ${advisories[0]?.location_label || 'hazard'}.`);
    }

    const assignedNames = [];
    if (req.category === 'food' || req.category === 'hospital') {
      let remaining = req.people_count;
      for (const { team, dist } of eligible) {
        if (remaining <= 0) break;
        const cap = req.category === 'food'
          ? team.food_people
          : Math.min(team.beds, req.urgency === 'critical' ? team.doctors : req.urgency === 'urgent' ? team.doctors * 3 : team.beds);
        const take = Math.min(remaining, cap);
        if (take <= 0) continue;
        const docsRes = req.category === 'hospital' ? Math.min(team.doctors, doctorsNeeded(req.urgency, take)) : 0;
        let ambDisp = 0;
        if (req.category === 'food') team.food_people -= take;
        else {
          team.beds -= take;
          team.doctors -= docsRes;
          if (team.ambulances > 0) { team.ambulances -= 1; ambDisp = 1; }
        }
        remaining -= take;
        assignedNames.push(team.display_name);
        const aid = uid();
        state.assignments.unshift({
          assignment_id: aid,
          request_id: req.id,
          team_id: team.user_id,
          assignment_status: 'offered',
          distance_km: Number(dist.toFixed(2)),
          allocated_count: take,
          doctors_reserved: docsRes,
          ambulance_dispatched: ambDisp,
          route_advisories: advisories,
          raw_message: req.raw_message,
          category: req.category,
          people_count: req.people_count,
          urgency: req.urgency,
          rescue_type: req.rescue_type,
          parent_request_id: req.parent_request_id || null,
          agent_notes: notes.join(' '),
          location_label: req.location_label,
          latitude: req.latitude,
          longitude: req.longitude,
          created_at: nowIso(),
        });
        pushNotification(state, team.role, 'assignment.offered', {
          assignmentId: aid,
          requestId: req.id,
          category: req.category,
          locationLabel: req.location_label,
          routeAdvisories: advisories,
          message: `New ${req.category} request (${take} people) near ${req.location_label}.`,
        });
      }
      if (assignedNames.length > 1) {
        notes.push(`Split across ${assignedNames.length} teams to cover ${req.people_count} people.`);
        state.assignments.filter((a) => a.request_id === req.id).forEach((a) => { a.agent_notes = notes.join(' '); });
      }
      req.agent_notes = notes.join(' ');
    } else {
      // Rescue: prefer equipment match (Boats for flood, Rescue Radar for structural)
      const neededEq = req.rescue_type === 'flood' ? 'Boats' : req.rescue_type === 'structural' ? 'Rescue Radar' : null;
      const equipRanked = [...eligible].sort((a, b) => {
        const ha = neededEq && (a.team.equipment || []).includes(neededEq) ? 0 : 1;
        const hb = neededEq && (b.team.equipment || []).includes(neededEq) ? 0 : 1;
        return ha - hb || Number(a.blocked) - Number(b.blocked) || a.dist - b.dist;
      });
      const picked = equipRanked[0];
      picked.team.rescue_teams = Math.max(0, picked.team.rescue_teams - 1);
      assignedNames.push(picked.team.display_name);
      if (neededEq && (picked.team.equipment || []).includes(neededEq)) {
        notes.push(`Matched ${neededEq} equipment for ${req.rescue_type} rescue.`);
      }
      const aid = uid();
      state.assignments.unshift({
        assignment_id: aid,
        request_id: req.id,
        team_id: picked.team.user_id,
        assignment_status: 'offered',
        distance_km: Number(picked.dist.toFixed(2)),
        allocated_count: req.people_count,
        doctors_reserved: 0,
        ambulance_dispatched: 0,
        route_advisories: advisories,
        raw_message: req.raw_message,
        category: 'rescue',
        people_count: req.people_count,
        urgency: req.urgency,
        rescue_type: req.rescue_type,
        parent_request_id: req.parent_request_id || null,
        agent_notes: notes.join(' '),
        location_label: req.location_label,
        latitude: req.latitude,
        longitude: req.longitude,
        created_at: nowIso(),
      });
      pushNotification(state, 'rescue', 'assignment.offered', {
        assignmentId: aid,
        requestId: req.id,
        category: 'rescue',
        locationLabel: req.location_label,
        routeAdvisories: advisories,
      });
    }

    if (assignedNames.length) {
      req.status = 'offered';
      req.team_name = assignedNames.join(', ');
      req.assigned_teams = assignedNames.map((n) => ({ display_name: n, allocated_count: Math.ceil(req.people_count / assignedNames.length) }));
      pushNotification(state, 'people', 'request.offered', {
        requestId: req.id,
        teamName: req.team_name,
        distanceKm: eligible[0].dist.toFixed(1),
        status: 'offered',
      });
    }

    // Auto-pair Rescue route clearance if a Food/Hospital request has active blockage within 2km
    if (!req.parent_request_id && (req.category === 'food' || req.category === 'hospital') && advisories.some((h) => h.distance_km <= 2.5 && ['rockfall', 'landslide', 'flood', 'road_blockage'].includes(h.hazard_type))) {
      const topH = advisories[0];
      const clrId = `clr_${uid()}`;
      const clrReq = {
        id: clrId,
        raw_message: `Auto route clearance: ${topH.hazard_type.replaceAll('_', ' ')} near ${topH.location_label}`,
        category: 'rescue',
        people_count: 1,
        urgency: 'urgent',
        summary: `Clear ${topH.hazard_type} for ${req.category} route`,
        rescue_type: topH.hazard_type === 'flood' ? 'flood' : 'other',
        parent_request_id: req.id,
        location_label: topH.location_label,
        latitude: topH.latitude,
        longitude: topH.longitude,
        status: 'triaging',
        route_advisories: advisories,
        created_at: nowIso(),
      };
      state.requests.unshift(clrReq);
      dispatchRequest(state, clrReq);
    }
  }

  function analyzeOfficerReport(message, explicitSeverity = '') {
    const text = String(message || '').toLowerCase();
    const isClearance = !NOT_CLEARED_RE.test(text) && CLEARANCE_RE.test(text);
    let hazardType = 'other';
    if (/\b(rock ?fall|boulder|rockslide)\b/.test(text)) hazardType = 'rockfall';
    else if (/\b(land ?slide|mudslide|debris flow)\b/.test(text)) hazardType = 'landslide';
    else if (/\b(flood|waterlogging|inundat)\b/.test(text)) hazardType = 'flood';
    else if (/\b(blocked|roadblock|fallen tree|closure|clear)\b/.test(text)) hazardType = 'road_blockage';

    let severity = 'medium';
    if (isClearance) severity = 'low';
    else if (['low', 'medium', 'high', 'critical'].includes(explicitSeverity)) severity = explicitSeverity;
    else if (/\b(critical|trapped|life[- ]threatening)\b/.test(text)) severity = 'critical';
    else if (/\b(high|major|severe|blocked|rockfall|landslide)\b/.test(text)) severity = 'high';
    else if (/\b(low|minor|small)\b/.test(text)) severity = 'low';

    return { hazard_type: hazardType, severity, is_clearance: isClearance, summary: message.trim().slice(0, 160) };
  }

  function voiceChatTurn(history) {
    const userMsgs = history.filter((h) => h.role === 'user').map((h) => h.text).join(' ');
    const isTamil = /[\u0B80-\u0BFF]/.test(userMsgs);
    const isMal = /[\u0D00-\u0D7F]/.test(userMsgs);
    const lang = isTamil ? 'ta-IN' : isMal ? 'ml-IN' : 'en-IN';
    const category = detectCategory(userMsgs);
    const cat = category === 'other' ? null : category;
    const count = extractPeopleCount(userMsgs) || null;
    const geo = geocodeLandmark(userMsgs);
    let location = null;
    for (const name of Object.keys(WAYANAD_LANDMARKS).sort((a, b) => b.length - a.length)) {
      if (userMsgs.toLowerCase().includes(name)) { location = name; break; }
    }
    if (!location && geo.matched) location = 'Wayanad';
    const mLoc = userMsgs.match(/\b(?:at|near|in|to)\s+([A-Za-z\s]{3,32})/i);
    if (!location && mLoc) location = mLoc[1].trim();
    const urgency = detectUrgency(userMsgs);
    const complete = Boolean(cat && location && count);

    let reply;
    if (isTamil) {
      if (complete) reply = `புரிந்தது — ${location} பகுதியில் ${count} பேருக்கு ${cat} உதவி உடனடியாக அனுப்பப்படுகிறது.`;
      else if (!cat) reply = 'உங்களுக்கு உணவு, மீட்பு அல்லது மருத்துவ உதவி — எது தேவை?';
      else if (!location) reply = 'புரிந்தது. நீங்கள் எந்த இடத்தில் இருக்கிறீர்கள்?';
      else reply = 'எத்தனை பேருக்கு உதவி தேவை?';
    } else if (isMal) {
      if (complete) reply = `മനസ്സിലായി — ${location} ഭാഗത്ത് ${count} പേർക്കുള്ള ${cat} സഹായം ഉടൻ അയയ്ക്കുന്നു.`;
      else if (!cat) reply = 'ഭക്ഷണം, രക്ഷാപ്രവർത്തനം, അല്ലെങ്കിൽ ആശുപത്രി സഹായം — ഏതാണ് ആവശ്യം?';
      else if (!location) reply = 'നിങ്ങൾ എവിടെയാണ് ഉള്ളത്?';
      else reply = 'എത്ര പേർക്കാണ് സഹായം വേണ്ടത്?';
    } else {
      if (complete) reply = `Got it — dispatching ${cat} support for ${count} people at ${location}.`;
      else if (!cat) reply = 'What kind of help do you need: food, rescue, or hospital?';
      else if (!location) reply = `Got it, ${cat} help. Which place or landmark in Wayanad are you at?`;
      else reply = `Okay, ${cat} help at ${location}. How many people need help?`;
    }
    return { reply, language: lang, category: cat, location, people_count: count, urgency, complete };
  }

  function refreshActiveAdvisories(state) {
    for (const a of state.assignments) {
      if (!['offered', 'accepted'].includes(a.assignment_status)) continue;
      a.route_advisories = checkRouteHazards(state, a.latitude, a.longitude, 5.0, a.request_id);
    }
  }

  async function request(path, options = {}, activeRole = 'people') {
    await new Promise((r) => setTimeout(r, path === '/api/requests' ? 420 : 180));
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const state = loadState();

    if (path === '/api/geocode' && method === 'POST') {
      return geocodeLandmark(body.location_label);
    }
    if (path === '/api/voice-chat' && method === 'POST') {
      return voiceChatTurn(body.history || []);
    }
    if (path === '/api/notifications') {
      return { notifications: state.notifications[activeRole] || [] };
    }
    if (path === '/api/requests/mine') {
      return { requests: state.requests.filter((r) => !r.parent_request_id) };
    }
    if (path === '/api/requests' && method === 'POST') {
      const msg = String(body.message || '').trim();
      const loc = String(body.location_label || '').trim();
      const lat = Number(body.latitude) || geocodeLandmark(loc).latitude;
      const lon = Number(body.longitude) || geocodeLandmark(loc).longitude;
      const triage = triageRequest(msg, loc);
      const req = {
        id: uid(),
        requester_name: 'Citizen Demo',
        raw_message: msg,
        category: triage.category,
        people_count: triage.people_count,
        urgency: triage.urgency,
        summary: triage.summary,
        rescue_type: triage.rescue_type,
        location_label: loc,
        latitude: lat,
        longitude: lon,
        status: triage.route === 'needs_count' ? 'needs_count' : triage.route === 'needs_human' ? 'needs_human' : 'triaging',
        clarification_question: triage.clarification_question,
        route_advisories: [],
        created_at: nowIso(),
      };
      state.requests.unshift(req);
      if (['food', 'rescue', 'hospital'].includes(triage.route)) dispatchRequest(state, req);
      else if (req.clarification_question) pushNotification(state, 'people', 'request.clarification', { question: req.clarification_question });
      if (PEOPLE_HAZARD_RE.test(msg)) refreshActiveAdvisories(state);
      pushNotification(state, 'people', 'request.created', { requestId: req.id });
      saveState(state, { type: 'request.updated', role: req.category });
      return {
        requestId: req.id,
        category: req.category,
        peopleCount: req.people_count,
        summary: req.summary,
        status: req.status,
        clarificationQuestion: req.clarification_question,
        routeAdvisories: req.route_advisories,
        requester: { displayName: 'Citizen Demo' },
      };
    }
    const clarifyM = path.match(/^\/api\/requests\/([^/]+)\/clarify$/);
    if (clarifyM && method === 'POST') {
      const req = state.requests.find((r) => r.id === clarifyM[1]);
      if (!req) throw new Error('Request not found');
      req.raw_message = `${req.raw_message} · ${body.message}`;
      const triage = triageRequest(req.raw_message, req.location_label);
      req.category = triage.category;
      req.people_count = triage.people_count;
      req.urgency = triage.urgency;
      req.rescue_type = triage.rescue_type;
      req.clarification_question = triage.clarification_question;
      req.status = ['food', 'rescue', 'hospital'].includes(triage.route) ? 'triaging' : triage.route;
      if (['food', 'rescue', 'hospital'].includes(triage.route)) dispatchRequest(state, req);
      saveState(state, { type: 'request.updated', role: req.category });
      return {
        requestId: req.id,
        category: req.category,
        peopleCount: req.people_count,
        status: req.status,
        clarificationQuestion: req.clarification_question,
        requester: { displayName: 'Citizen Demo' },
      };
    }
    if (path === '/api/team/profile' && method === 'GET') {
      return { profile: state.teams[activeRole] || null };
    }
    if (path === '/api/team/profile' && method === 'PUT') {
      const t = state.teams[activeRole];
      Object.assign(t, {
        location_label: body.location_label || t.location_label,
        latitude: Number(body.latitude) || t.latitude,
        longitude: Number(body.longitude) || t.longitude,
        available: Boolean(body.available),
        food_people: Number(body.food_people ?? t.food_people),
        rescue_teams: Number(body.rescue_teams ?? t.rescue_teams),
        equipment: Array.isArray(body.equipment) ? body.equipment : t.equipment,
        ambulances: Number(body.ambulances ?? t.ambulances),
        beds: Number(body.beds ?? t.beds),
        doctors: Number(body.doctors ?? t.doctors),
        updated_at: nowIso(),
      });
      pushNotification(state, activeRole, 'team.profile.updated', { available: t.available });
      let retried = 0;
      if (t.available) {
        for (const r of state.requests) {
          if (r.status === 'unmatched' && r.category === activeRole) {
            dispatchRequest(state, r);
            if (r.status === 'offered') retried++;
          }
        }
      }
      saveState(state, { type: 'team.updated', role: activeRole });
      return { profile: t, retriedRequests: retried };
    }
    if (path === '/api/team/assignments') {
      const primaryTeamId = state.teams[activeRole]?.user_id;
      const list = state.assignments.filter((a) => a.team_id === primaryTeamId || (a.category === activeRole && findTeamById(state, a.team_id)?.role === activeRole));
      return { assignments: list };
    }
    const respM = path.match(/^\/api\/assignments\/([^/]+)\/respond$/);
    if (respM && method === 'POST') {
      const asgn = state.assignments.find((a) => a.assignment_id === respM[1]);
      if (!asgn) throw new Error('Assignment not found');
      asgn.assignment_status = body.response;
      const req = state.requests.find((r) => r.id === asgn.request_id);
      const team = findTeamById(state, asgn.team_id);
      if (body.response === 'declined' && team && req) {
        if (asgn.category === 'food') team.food_people += asgn.allocated_count;
        else if (asgn.category === 'rescue') team.rescue_teams += 1;
        else {
          team.beds += asgn.allocated_count;
          team.doctors += asgn.doctors_reserved;
          if (asgn.ambulance_dispatched) team.ambulances += 1;
        }
        req.status = 'triaging';
        dispatchRequest(state, req);
      } else if (req) {
        req.status = 'accepted';
        pushNotification(state, 'people', 'request.accepted', { teamName: team?.display_name || 'Response team', status: 'accepted' });
      }
      saveState(state, { type: 'assignment.updated', role: asgn.category });
      return { ok: true, status: asgn.assignment_status };
    }
    const compM = path.match(/^\/api\/assignments\/([^/]+)\/complete$/);
    if (compM && method === 'POST') {
      const asgn = state.assignments.find((a) => a.assignment_id === compM[1]);
      if (!asgn) throw new Error('Assignment not found');
      asgn.assignment_status = 'completed';
      const team = findTeamById(state, asgn.team_id);
      if (team && asgn.category === 'hospital' && asgn.ambulance_dispatched) team.ambulances += 1;
      const req = state.requests.find((r) => r.id === asgn.request_id);
      const stillOpen = state.assignments.some((a) => a.request_id === asgn.request_id && ['offered', 'accepted'].includes(a.assignment_status));
      if (req && !stillOpen) {
        req.status = 'completed';
        pushNotification(state, 'people', 'request.completed', { teamName: team?.display_name || 'Team', status: 'completed' });
      }
      if (asgn.category === 'rescue' && (req?.parent_request_id || body.road_cleared)) {
        for (const r of state.officerReports) {
          if (r.status !== 'cleared' && haversineKm(asgn.latitude, asgn.longitude, r.latitude, r.longitude) <= 2.5) {
            r.status = 'cleared';
          }
        }
        refreshActiveAdvisories(state);
      }
      saveState(state, { type: 'assignment.completed', role: asgn.category });
      return { ok: true, status: 'completed' };
    }
    if (path === '/api/officer/reports' && method === 'GET') {
      return { reports: state.officerReports };
    }
    if (path === '/api/officer/reports' && method === 'POST') {
      const loc = String(body.location_label || '').trim();
      const geo = geocodeLandmark(loc);
      const lat = Number(body.latitude) || geo.latitude;
      const lon = Number(body.longitude) || geo.longitude;
      const analysis = analyzeOfficerReport(body.message, String(body.severity || '').trim().toLowerCase());
      const rep = {
        id: uid(),
        officer_id: 'demo_officer_1',
        officer_name: 'Local officer',
        raw_message: String(body.message || '').trim(),
        hazard_type: analysis.hazard_type,
        severity: analysis.severity,
        summary: analysis.summary,
        location_label: loc,
        latitude: lat,
        longitude: lon,
        status: analysis.is_clearance ? 'cleared' : 'active',
        created_at: nowIso(),
      };
      state.officerReports.unshift(rep);
      let clearedCount = 0;
      if (analysis.is_clearance) {
        for (const r of state.officerReports) {
          if (r.id !== rep.id && r.status !== 'cleared' && haversineKm(lat, lon, r.latitude, r.longitude) <= 3.0) {
            r.status = 'cleared';
            clearedCount += 1;
          }
        }
        pushNotification(state, 'local_officer', 'hazard.cleared', { hazardType: rep.hazard_type, locationLabel: loc });
      } else {
        pushNotification(state, 'local_officer', 'officer.reported', { hazardType: rep.hazard_type, locationLabel: loc, summary: rep.summary });
      }
      refreshActiveAdvisories(state);
      saveState(state, { type: 'officer.updated' });
      return {
        report: {
          id: rep.id,
          hazardType: rep.hazard_type,
          severity: rep.severity,
          locationLabel: rep.location_label,
          latitude: rep.latitude,
          longitude: rep.longitude,
          status: rep.status,
          isClearance: analysis.is_clearance,
          clearedCount,
        },
      };
    }
    const repStatM = path.match(/^\/api\/officer\/reports\/([^/]+)\/status$/);
    if (repStatM && method === 'POST') {
      const rep = state.officerReports.find((r) => r.id === repStatM[1]);
      if (!rep) throw new Error('Report not found');
      rep.status = body.status || 'cleared';
      refreshActiveAdvisories(state);
      if (rep.status === 'cleared') pushNotification(state, 'local_officer', 'hazard.cleared', { hazardType: rep.hazard_type, locationLabel: rep.location_label });
      saveState(state, { type: 'officer.updated' });
      return { ok: true, status: rep.status };
    }
    throw new Error(`Unhandled demo route: ${method} ${path}`);
  }

  function resetDemoState() {
    const fresh = seedState();
    saveState(fresh, { type: 'demo.reset' });
    return fresh;
  }

  function subscribe(callback) {
    if (bus) bus.addEventListener('message', (e) => callback(e.data));
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) callback({ type: 'storage.sync' });
    });
    window.addEventListener('cs-demo-event', (e) => callback(e.detail));
  }

  window.DemoApi = { request, resetDemoState, subscribe };
})();
