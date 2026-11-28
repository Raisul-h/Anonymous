/* AnonimosXD — demo data model.
   Everything is anonymous-by-design: no photos, no real identity in the user app. */
(function () {
  const A = (window.A = window.A || {});
  const KEY = "anonimosxd:demo:v1";
  const H = 3600 * 1000;
  const M = 60 * 1000;

  const seed = () => {
    const now = Date.now();
    const at = (hin) => now - hin * H;
    const min = (n) => now - n * M;
    const me = "Memos-48K2QX";

    return {
      v: 1,
      theme: "light",
      me: {
        username: me,
        aura: 1284,
        points: 340,
        bdt: 50,
        age: 22,
        birthdate: "12 March",
        favDate: "9 June",
        hobbies: "Lo-fi, late-night walks, bad poetry",
        movie: "Her",
        game: "Stardew Valley",
        actor: "Nawazuddin Siddiqui",
        joined: "March 2025",
        isListener: false,
        twoFA: false,
        storyReceipts: true,
      },
      daily: { storyAura: 4, auraCap: 40, adsWatched: 1, adsCap: 3, adPoints: 25 },
      auraLedger: [
        { id: "al1", delta: 4, reason: "Posted a Today's Story", at: at(3) },
        { id: "al2", delta: 2, reason: "W on “the small wins”", at: at(7) },
        { id: "al3", delta: 5, reason: "Became Homies with Memos-5T1WHD", at: at(26) },
        { id: "al4", delta: -2, reason: "Comment removed by moderation", at: at(40) },
        { id: "al5", delta: 9, reason: "Reactions on a text post", at: at(52) },
      ],
      walletTx: [
        { id: "wt1", label: "Bought 300 Aura Points", amount: 300, at: at(30), meta: "bKash · ৳240" },
        { id: "wt2", label: "Listened pack · 30 min", amount: -100, at: at(28), meta: "Femos-2L4SND" },
        { id: "wt3", label: "Rewarded ad", amount: 25, at: at(20), meta: "Daily cap 1 of 3" },
        { id: "wt4", label: "Bought 100 Aura Points", amount: 100, at: at(72), meta: "Nagad · ৳90" },
      ],
      stories: [
        {
          id: "st1", user: "Femos-7K2PQA", type: "text", bg: "maroon",
          text: "The city is quiet at 4am.\nSo am I.",
          createdAt: min(150), expiresAt: now + 21 * H, audience: "public",
          seen: false, reactions: { w: 12, love: 5 }, viewers: 8, mine: false,
        },
        {
          id: "st2", user: "Memos-5T1WHD", type: "voice", bg: "black",
          duration: 22, caption: "a tiny song for whoever needs it",
          createdAt: min(95), expiresAt: now + 22.5 * H, audience: "public",
          seen: false, reactions: { w: 9, love: 3 }, viewers: 11, mine: false,
        },
        {
          id: "st3", user: "Memos-9J4ZTB", type: "voice", bg: "maroon",
          duration: 14, caption: "read this out loud, slowly",
          createdAt: min(320), expiresAt: now + 18.5 * H, audience: "public",
          seen: true, reactions: { w: 6, love: 2 }, viewers: 7, mine: false,
        },
        {
          id: "st4", user: "Femos-8Q6YNB", type: "text", bg: "cream",
          text: "Rest is not something you earn.",
          createdAt: min(420), expiresAt: now + 17 * H, audience: "homies",
          seen: true, reactions: { w: 20, love: 7 }, viewers: 14, mine: false,
        },
        {
          id: "st5", user: "Femos-3M8RQC", type: "text", bg: "black",
          text: "Anyone else feel Sunday nights in their chest?",
          createdAt: min(70), expiresAt: now + 22.8 * H, audience: "public",
          seen: false, reactions: { w: 4, love: 1 }, viewers: 5, mine: false,
        },
      ],
      posts: [
        {
          id: "p1", kind: "post", user: "Femos-7K2PQA", type: "text", at: at(2),
          text: "Some days the noise in my head is louder than the city. Today I just let it be.",
          audience: "public", reactions: { w: 24, love: 12 }, reacted: null,
          comments: 5, shares: 1,
          commentList: [
            { user: "Memos-9J4ZTB", text: "Letting it be is underrated.", at: min(90) },
            { user: "Femos-8Q6YNB", text: "This helped me unclench a little.", at: min(70) },
          ],
        },
        {
          id: "p2", kind: "post", user: "Memos-9J4ZTB", type: "voice", at: at(4),
          duration: 42, caption: "A short note to anyone awake at 3am.",
          text: "Recorded this instead of texting my ex. Growth.",
          transcript: "I recorded this instead of texting my ex. If you’re up too, put your phone face down for a minute. The thought will still be there in the morning, and so will you.",
          mood: "Late night", lang: "English", city: "Dhaka", tone: "maroon",
          audience: "public", reactions: { w: 18, love: 6 }, reacted: null,
          comments: 3, shares: 0,
          commentList: [
            { user: "Femos-8Q6YNB", text: "The phone face down thing actually works.", at: min(140) },
            { user: "Memos-5T1WHD", text: "Proud of you for recording instead.", at: min(105) },
            { user: "Femos-7K2PQA", text: "Needed this at 3:12 exactly.", at: min(60) },
          ],
        },
        {
          id: "p3", kind: "post", user: "Memos-5T1WHD", type: "text", at: at(6),
          text: "Therapy today: I said “I’m fine” and my therapist just waited.\nTurns out I’m not fine. That’s okay.",
          audience: "homies", reactions: { w: 41, love: 22 }, reacted: null,
          comments: 9, shares: 2, commentList: [],
        },
        { id: "ad1", kind: "ad", brand: "MindCare BD", headline: "Therapists in Dhaka — credentials, not photos.", body: "Compare verified professionals by fee, language and specialty. Text-only profiles.", cta: "Explore therapists", impressions: 4120, clicks: 137 },
        {
          id: "p4", kind: "post", user: "Femos-8Q6YNB", type: "text", at: at(9),
          text: "Unpopular opinion: rest is productive. I said it.",
          audience: "public", reactions: { w: 12, love: 3 }, reacted: null,
          comments: 1, shares: 0, commentList: [],
        },
        {
          id: "p5", kind: "post", user: "Femos-3M8RQC", type: "voice", at: at(12),
          duration: 18, caption: "the 2am thought, voiced",
          text: "",
          transcript: "The 2am thought is not the truth. It’s just loud. I’m saying it out loud so it gets smaller.",
          mood: "Restless", lang: "English", city: "Sylhet", tone: "black",
          audience: "public", reactions: { w: 7, love: 2 }, reacted: null,
          comments: 2, shares: 0,
          commentList: [
            { user: "Memos-2X9QKD", text: "“Just loud” is going in my notes app.", at: min(160) },
            { user: "Femos-6T4YHR", text: "Saying it out loud does shrink it.", at: min(110) },
          ],
        },
        {
          id: "p6", kind: "post", user: "Memos-2X9QKD", type: "text", at: at(24),
          text: "First post. I’ve been lurking for months. Hi.",
          audience: "public", reactions: { w: 30, love: 14 }, reacted: null,
          comments: 11, shares: 0, commentList: [],
        },
        {
          id: "p7", kind: "post", user: "Femos-6T4YHR", type: "text", at: at(26),
          text: "Small win: I brushed my teeth, opened the curtains, and went outside.\nThat’s the whole update.",
          audience: "public", reactions: { w: 67, love: 31 }, reacted: null,
          comments: 8, shares: 3, commentList: [],
        },
        {
          id: "p8", kind: "post", user: "Femos-1C7HJX", type: "text", at: at(48),
          text: "If you’re reading this at 3am: drink some water, unclench your jaw.\nYou’re doing better than you think.",
          audience: "public", reactions: { w: 88, love: 44 }, reacted: null,
          comments: 12, shares: 6, commentList: [],
        },
      ],
      voices: [
        {
          id: "vc1", user: "Femos-2L4SND", at: min(94), duration: 36,
          caption: "I’m here for the 2am thoughts",
          transcript: "I’m here for the 2am thoughts. No advice unless you want it. If tonight is heavy, say it out loud once — I’ll be on the other side of the line.",
          mood: "Late night", lang: "English", city: "Dhaka", tone: "maroon",
          audience: "public", reactions: { w: 48, love: 26 }, reacted: null,
          shares: 4,
          commentList: [
            { user: "Memos-5T1WHD", text: "You answered when I called last week. Thank you.", at: min(80) },
            { user: "Femos-8Q6YNB", text: "This is why I keep the app open at night.", at: min(46) },
          ],
        },
        {
          id: "vc2", user: "Memos-5T1WHD", at: min(168), duration: 27,
          caption: "বাংলায় একটু সাহস",
          transcript: "আজ অনেক কষ্ট হচ্ছিল। তারপর মনে হলো, একা তো নই। তাই ভয়েসটা রেখে গেলাম। কাল সকালে আবার চেষ্টা করব।",
          mood: "Hopeful", lang: "বাংলা", city: "Chattogram", tone: "cream",
          audience: "public", reactions: { w: 62, love: 31 }, reacted: null,
          shares: 6,
          commentList: [
            { user: "Femos-3M8RQC", text: "কালকের সকালটা তোমার জন্য হোক।", at: min(150) },
            { user: "Memos-2X9QKD", text: "একা নও, ঠিকই বলেছ।", at: min(120) },
            { user: "Femos-7K2PQA", text: "এই ভয়েসটা বারবার শুনছি।", at: min(70) },
          ],
        },
        {
          id: "vc3", user: "Femos-3M8RQC", at: min(305), duration: 19,
          caption: "a breath, if you need one",
          transcript: "Breathe in for four. Hold for four. Out for six. Again. You don’t have to fix your whole life in the next minute. Just this one breath.",
          mood: "Grounding", lang: "English", city: "Sylhet", tone: "black",
          audience: "public", reactions: { w: 39, love: 22 }, reacted: null,
          shares: 8,
          commentList: [
            { user: "Femos-1C7HJX", text: "Did it twice. Shoulders are down now.", at: min(220) },
          ],
        },
        {
          id: "vc4", user: "Memos-9J4ZTB", at: min(480), duration: 46,
          caption: "to my younger self",
          transcript: "You’re going to survive the thing you think will end you. Not because you’re strong, but because you kept asking for help. Keep asking.",
          mood: "Reflective", lang: "English", city: "Dhaka", tone: "maroon",
          audience: "public", reactions: { w: 91, love: 57 }, reacted: null,
          shares: 11,
          commentList: [
            { user: "Femos-8Q6YNB", text: "“Keep asking” — I needed that.", at: min(430) },
            { user: "Memos-5T1WHD", text: "Saved. This one stays with me.", at: min(390) },
          ],
        },
        {
          id: "vc5", user: "Femos-8Q6YNB", at: min(700), duration: 23,
          caption: "the small wins list",
          transcript: "Today: drank water, opened a window, replied to one message. That’s three wins. I’m counting them before bed.",
          mood: "Small win", lang: "English", city: "Khulna", tone: "cream",
          audience: "public", reactions: { w: 27, love: 14 }, reacted: null,
          shares: 3,
          commentList: [
            { user: "Memos-9J4ZTB", text: "Three is a good number.", at: min(660) },
          ],
        },
        {
          id: "vc6", user: "Memos-2X9QKD", at: min(1100), duration: 31,
          caption: "প্রথম ভয়েস, প্রথম সাহস",
          transcript: "এটা আমার প্রথম ভয়েস। হাত কাঁপছে। কিন্তু বলতে চাই — কেউ যদি আজ একা লাগে, আমি শুনছি।",
          mood: "First time", lang: "বাংলা", city: "Sylhet", tone: "black",
          audience: "public", reactions: { w: 33, love: 19 }, reacted: null,
          shares: 2,
          commentList: [
            { user: "Femos-2L4SND", text: "প্রথম ভয়েসটাই সবচেয়ে সাহসী।", at: min(1050) },
            { user: "Femos-7K2PQA", text: "হাত কাঁপলেও কথা পৌঁছেছে।", at: min(980) },
          ],
        },
      ],
      homies: ["Femos-7K2PQA", "Memos-5T1WHD", "Femos-8Q6YNB", "Memos-9J4ZTB"],
      homieRequests: [
        {
          id: "hr1", from: "Femos-6T4YHR", at: min(40),
          note: "Saw you in the late-night feed. Your voice note felt familiar.",
        },
      ],
      relationshipRequests: [
        { id: "rr1", from: "Femos-8Q6YNB", type: "Talking stage", at: min(120) },
      ],
      suggestions: [
        { user: "Femos-3M8RQC", context: "3 homies in common · Dhaka" },
        { user: "Memos-2X9QKD", context: "Also posts at 2am · Bangla + English" },
        { user: "Memos-7B1NCV", context: "New in Dhaka · likes lo-fi" },
      ],
      chats: {
        "Femos-7K2PQA": [
          { from: "them", text: "Hey. That story about the city being quiet — I felt that.", at: min(160) },
          { from: "me", text: "Glad it landed. How’s tonight?", at: min(150) },
          { from: "them", text: "Loud. But I’m here.", at: min(146) },
        ],
        "Memos-5T1WHD": [
          { from: "them", text: "Thanks for listening yesterday. Means more than I can say.", at: at(20) },
        ],
      },
      mutes: [],
      blocks: [],
      cutOffs: [],
      savedListeners: ["Femos-2L4SND", "Memos-4Q8ZPL"],
      listenerBalance: 1500,
      healerBalance: 0,
      packs: [
        { id: "pk1", tier: "listener", seconds: 1800, pricePoints: 100, purchasedAt: at(120), expiresAt: now + 25 * 24 * H, label: "Listener pack · 30 min" },
      ],
      callHistory: [
        { id: "c1", who: "Femos-2L4SND", tier: "listener", at: at(50), seconds: 720, rating: 5 },
        { id: "c2", who: "Memos-4Q8ZPL", tier: "listener", at: at(96), seconds: 1080, rating: 4 },
        { id: "c3", who: "Femos-2L4SND", tier: "listener", at: at(140), seconds: 300, rating: 5 },
      ],
      listeners: [
        { user: "Femos-2L4SND", tier: "listener", status: "online", rating: 4.8, hours: 128, langs: ["English", "বাংলা"], tags: "Anxiety · late nights", bio: "I’m here for the 2am thoughts. No advice unless you want it.", lastTalked: at(50) },
        { user: "Memos-4Q8ZPL", tier: "listener", status: "offline", rating: 4.9, hours: 210, langs: ["English", "বাংলা"], tags: "Crisis-trained · grief", bio: "Slow conversations. No fixing, just company.", lastTalked: at(96) },
        { user: "Femos-1C7HJX", tier: "listener", status: "busy", rating: 4.7, hours: 76, langs: ["English", "বাংলা"], tags: "Student stress · family", bio: "I know what it’s like to be the ‘strong one’.", lastTalked: null },
        { user: "Memos-7B1NCV", tier: "listener", status: "online", rating: 4.6, hours: 54, langs: ["English", "বাংলা"], tags: "Loneliness · new city", bio: "New in Dhaka too. Let’s figure it out together.", lastTalked: null },
      ],
      healers: [
        { user: "Memos-6R9KVA", tier: "healer", status: "online", rating: 4.9, hours: 320, langs: ["English", "বাংলা"], tags: "Trauma-informed · 6 yrs", bio: "Vetted healer. Priority booking, no daily cap.", lastTalked: null },
        { user: "Femos-5N2WXD", tier: "healer", status: "online", rating: 4.8, hours: 198, langs: ["English", "বাংলা"], tags: "Burnout · sleep", bio: "Practical, gentle, and very patient with silences.", lastTalked: null },
      ],
      pendingCall: null,
      therapists: [
        {
          id: "farhana", name: "Dr. Farhana Rahman",
          degrees: "MBBS, MD (Psychiatry), M.Phil", specialty: "Adult psychiatry · Anxiety & panic",
          city: "Dhanmondi, Dhaka", rating: 4.9, reviewsCount: 34,
          fee: 1500, duration: 50, modes: ["Online", "In-person"], langs: ["English", "বাংলা"],
          reg: "BM&DC A-48213", verified: true, available: "Today",
          experience: 12, clinic: "House 12, Road 7, Dhanmondi, Dhaka 1205",
          email: "dr.farhana@clinicbd.example", conditions: "Anxiety, panic, stress, sleep",
          bio: "I work with adults navigating anxiety, panic and the quiet kind of burnout. Sessions are collaborative; we go at your pace.",
          slots: ["Today · 6:00 PM", "Tomorrow · 11:00 AM", "Sun · 5:30 PM"],
          reviews: [
            { user: "Femos-7K2PQA", rating: 5, text: "I didn’t have to explain myself twice. That alone was worth it.", at: "2 weeks ago" },
            { user: "Memos-2X9QKD", rating: 4, text: "Calm, direct, and never rushed.", at: "1 month ago" },
          ],
        },
        {
          id: "arif", name: "Dr. Arif Hossain",
          degrees: "MBBS, FCPS (Psychiatry)", specialty: "Depression · Bipolar spectrum",
          city: "Gulshan, Dhaka", rating: 4.8, reviewsCount: 51,
          fee: 2000, duration: 50, modes: ["In-person"], langs: ["English", "বাংলা"],
          reg: "BM&DC A-31980", verified: true, available: "This week",
          experience: 16, clinic: "Level 3, Gulshan Ave, Dhaka 1212",
          email: "dr.arif@clinicbd.example", conditions: "Depression, bipolar, medication reviews",
          bio: "Psychiatrist with a focus on mood disorders and thoughtful medication management. I keep explanations plain.",
          slots: ["Tue · 4:00 PM", "Thu · 6:30 PM"],
          reviews: [
            { user: "Memos-5T1WHD", rating: 5, text: "Explained the why behind every decision.", at: "3 weeks ago" },
          ],
        },
        {
          id: "nusrat", name: "Dr. Nusrat Jahan",
          degrees: "MBBS, M.Phil (Clinical Psychology)", specialty: "Adolescents · Trauma",
          city: "Uttara, Dhaka", rating: 4.7, reviewsCount: 28,
          fee: 1200, duration: 45, modes: ["Online"], langs: ["English", "বাংলা"],
          reg: "BM&DC A-55120", verified: true, available: "Tomorrow",
          experience: 9, clinic: "Online-only · Uttara, Dhaka",
          email: "dr.nusrat@clinicbd.example", conditions: "Teens, trauma, school stress",
          bio: "I work with adolescents and young adults. Quiet room, no judgement, and a plan we build together.",
          slots: ["Tomorrow · 3:00 PM", "Wed · 7:00 PM"],
          reviews: [
            { user: "Femos-8Q6YNB", rating: 5, text: "Kind without being soft. I felt taken seriously.", at: "1 week ago" },
          ],
        },
        {
          id: "tanvir", name: "Dr. Tanvir Ahmed",
          degrees: "MBBS, MD (Psychiatry)", specialty: "Addiction · Sleep",
          city: "Chattogram", rating: 4.6, reviewsCount: 19,
          fee: 1000, duration: 45, modes: ["Online", "In-person"], langs: ["বাংলা", "English"],
          reg: "BM&DC A-27641", verified: true, available: "Next week",
          experience: 8, clinic: "Agrabad, Chattogram 4100",
          email: "dr.tanvir@clinicbd.example", conditions: "Sleep, substance use, stress",
          bio: "Non-judgemental care for sleep and substance-use concerns, with practical steps between sessions.",
          slots: ["Mon · 11:00 AM"],
          reviews: [],
        },
      ],
      hires: [
        {
          id: "HR-2041", username: "Femos-7K2PQA", therapistId: "farhana", therapistName: "Dr. Farhana Rahman",
          fee: 1500, platformFeePct: 10, platformFee: 150, status: "paid_pending_acceptance",
          escrow: "held", createdAt: at(2), timeoutAt: now + 46 * H, slot: null,
          risk: false, source: "seed",
          contact: { name: "Nadia Islam", phone: "+880 1712-345678" },
          intake: { concern: "Panic at night, mostly before sleep. It’s been building for six months.", duration: "6–12 months", impact: 4, sleep: "3–4 hours", previous: "No previous therapy", meds: "None", safety: "no", mode: "Online", preferred: "Evenings · Sun–Wed", lang: "English", notes: "I’d like to understand what is happening before trying medication." },
        },
        {
          id: "HR-2040", username: "Memos-5T1WHD", therapistId: "farhana", therapistName: "Dr. Farhana Rahman",
          fee: 1500, platformFeePct: 10, platformFee: 150, status: "accepted",
          escrow: "held", createdAt: at(20), timeoutAt: now + 28 * H, slot: "Mon, 3 Nov · 7:00 PM",
          risk: false, source: "seed",
          contact: { name: "Tanvir", phone: "+880 1911-556622" },
          intake: { concern: "Low mood and a lot of self-criticism after losing a job.", duration: "1–3 months", impact: 3, sleep: "Broken sleep", previous: "Therapy in 2023", meds: "None", safety: "prefer not to say", mode: "Online", preferred: "Weeknights", lang: "English", notes: "" },
        },
        {
          id: "HR-2038", username: "Memos-9J4ZTB", therapistId: "nusrat", therapistName: "Dr. Nusrat Jahan",
          fee: 1200, platformFeePct: 10, platformFee: 120, status: "completed",
          escrow: "released", createdAt: at(240), timeoutAt: at(190), slot: "Fri, 24 Oct · 5:00 PM",
          risk: false, source: "seed", contact: { name: "S. A.", phone: "+880 1600-001122" },
          intake: { concern: "Overwhelmed at university.", duration: "3–6 months", impact: 3, sleep: "Fine", previous: "None", meds: "None", safety: "no", mode: "Online", preferred: "Afternoons", lang: "English", notes: "" },
        },
        {
          id: "HR-2036", username: "Femos-3M8RQC", therapistId: "tanvir", therapistName: "Dr. Tanvir Ahmed",
          fee: 1000, platformFeePct: 10, platformFee: 100, status: "expired",
          escrow: "refunded", createdAt: at(120), timeoutAt: at(72), slot: null,
          risk: false, source: "seed", contact: { name: "R. K.", phone: "+880 1700-889900" },
          intake: { concern: "Sleep.", duration: "1–3 months", impact: 2, sleep: "5 hours", previous: "None", meds: "None", safety: "no", mode: "Online", preferred: "Mornings", lang: "English", notes: "" },
        },
      ],
      listenerApplications: [
        {
          id: "LA-309", username: "Femos-3M8RQC", status: "under_review", at: at(30),
          realName: "Raisa Karim", phone: "+880 1822-119933", city: "Dhaka",
          langs: "English, বাংলা", experience: "Peer support volunteer, 1 year",
          motivation: "I want to be the person I needed at 19.", kyc: "kyc_raisa.pdf",
          availability: "Weeknights, 8pm–1am",
        },
        {
          id: "LA-308", username: "Memos-2X9QKD", status: "submitted", at: at(6),
          realName: "Tanvir Hasan", phone: "+880 1533-445566", city: "Sylhet",
          langs: "English, বাংলা", experience: "None formally",
          motivation: "People tell me I listen well.", kyc: null,
          availability: "Weekends",
        },
      ],
      myApplication: null,
      listenerWorkspace: {
        availability: "online",
        unpaidSeconds: 3720,
        rate: 2.5,
        rating: 4.8,
        todayCalls: 4,
        todaySeconds: 4260,
        payouts: [
          { id: "PO-118", at: at(240), seconds: 5400, rate: 2.5, amount: 225, method: "bKash", ref: "BKX-7719" },
          { id: "PO-112", at: at(500), seconds: 7200, rate: 2.5, amount: 300, method: "Nagad", ref: "NGD-2244" },
        ],
        inbox: [
          { id: "li1", kind: "call", from: "Femos-8Q6YNB", at: min(2), note: "Says it’s urgent but not a crisis.", secondsLeft: 48 },
          { id: "li2", kind: "chat", from: "Memos-7B1NCV", at: min(9), note: "“Hey, are you around to talk?”" },
        ],
      },
      reviewsGiven: {},
      reports: [
        {
          id: "RP-884", kind: "comment", priority: "normal", status: "open", at: min(24),
          reporter: "Femos-8Q6YNB", targetUser: "Memos-9J4ZTB", reason: "Harassment",
          comment: "nobody asked, you’re pathetic for posting this",
          parent: { user: "Memos-5T1WHD", at: at(6), text: "Therapy today: I said “I’m fine” and my therapist just waited.\nTurns out I’m not fine. That’s okay." },
        },
        {
          id: "RP-883", kind: "crisis", priority: "high", status: "open", at: min(7),
          reporter: "Automated safety check", targetUser: "Femos-6T4YHR", reason: "Self-harm language",
          story: "I can’t keep doing this. I’m so tired.", audience: "public", held: true,
        },
        {
          id: "RP-881", kind: "therapist", priority: "normal", status: "open", at: at(5),
          reporter: "Memos-2X9QKD", targetUser: "Dr. Tanvir Ahmed", reason: "Fee changed after enquiring",
          detail: "The listed fee was 1,000 BDT; the clinic asked for 1,400 at the desk.",
        },
      ],
      admin: {
        role: "Super admin",
        platformFeePct: 10,
        listenerRate: 2.5,
        healers: [{ who: "Memos-6R9KVA", seconds: 9600, rate: 3.5, flags: 0 }],
        payouts: [
          { id: "LS-102", who: "Femos-2L4SND", tier: "Listener", seconds: 12840, rate: 2.5, flags: 0, status: "unpaid" },
          { id: "LS-103", who: "Memos-4Q8ZPL", tier: "Listener", seconds: 5760, rate: 2.5, flags: 0, status: "unpaid" },
          { id: "LS-104", who: "Memos-7B1NCV", tier: "Listener", seconds: 3480, rate: 2.5, flags: 2, status: "under_review" },
        ],
        payoutHistory: [
          { id: "PO-118", who: "Femos-2L4SND", amount: 225, at: at(240), method: "bKash", ref: "BKX-7719" },
          { id: "PO-112", who: "Memos-4Q8ZPL", amount: 300, at: at(500), method: "Nagad", ref: "NGD-2244" },
        ],
        therapistEarnings: [
          { therapistId: "farhana", name: "Dr. Farhana Rahman", gross: 3000, fee: 300, net: 2700, mode: "session_fee", status: "unpaid" },
          { therapistId: "arif", name: "Dr. Arif Hossain", gross: 2000, fee: 200, net: 1800, mode: "session_fee", status: "unpaid" },
          { therapistId: "nusrat", name: "Dr. Nusrat Jahan", gross: 1200, fee: 120, net: 1080, mode: "per_minute", status: "unpaid" },
        ],
        therapistPayoutHistory: [
          { id: "TP-44", name: "Dr. Nusrat Jahan", amount: 1350, at: at(300), method: "Bank", ref: "DBBL-90321" },
        ],
      },
      settings: {
        loginAlerts: true,
        readReceipts: true,
        activityStatus: true,
        storyReceipts: true,
        privateArchive: false,
        voiceMasking: false,
        sensitiveFilter: true,
        adPersonalization: false,
        quietHours: false,
        notifications: { reactions: true, comments: true, homies: true, storyViews: false, email: false, sms: false },
        privacy: {
          posts: "Public", requests: "Everyone", search: "Everyone", auraVisible: "Homies",
          calls: "Homies", profileDetails: "Homies", storyAudience: "Public",
        },
        mutedWords: ["diet", "gym"],
      },
      highlights: [
        { id: "hl1", kind: "text", label: "Story · 3am thoughts", body: "The city is quiet at 4am. So am I." },
        { id: "hl2", kind: "voice", label: "Voice · For the sleepless", body: "A 22-second note, recorded at 3:12am." },
        { id: "hl3", kind: "text", label: "Post · Small wins", body: "I went outside today. That’s the whole update." },
      ],
      ui: {
        feedTab: "global",
        listenerTab: "owned",
        therapyMode: "all",
        therapySort: "recommended",
        therapyQuery: "",
        homieQuery: "",
        adminTab: "overview",
        therapistTab: "requests",
        therapistId: "farhana",
        firstBoot: true,
      },
    };
  };

  const api = {
    state: null,
    seed,
    init() {
      let loaded = null;
      try {
        loaded = JSON.parse(localStorage.getItem(KEY) || "null");
      } catch (e) {
        loaded = null;
      }
      if (loaded && loaded.v === 1 && loaded.me) {
        api.state = loaded;
        // guards for older demo state
        if (!api.state.ui) api.state.ui = seed().ui;
        if (!api.state.settings) api.state.settings = seed().settings;
        if (!Array.isArray(api.state.voices)) {
          const base = seed();
          api.state.voices = base.voices;
          (api.state.posts || []).forEach((p) => {
            if (p.type !== "voice" || !p.id) return;
            const original = base.posts.find((x) => x.id === p.id && x.type === "voice");
            if (!original) return;
            ["transcript", "mood", "lang", "city", "tone"].forEach((k) => {
              if (!p[k] && original[k]) p[k] = original[k];
            });
            if ((!p.commentList || !p.commentList.length) && original.commentList && original.commentList.length) {
              p.commentList = original.commentList;
            }
          });
        }
      } else {
        api.state = seed();
      }
      return api.state;
    },
    save() {
      clearTimeout(api._t);
      api._t = setTimeout(() => {
        try {
          localStorage.setItem(KEY, JSON.stringify(api.state));
        } catch (e) { /* storage full / private mode */ }
      }, 120);
    },
    saveNow() {
      clearTimeout(api._t);
      try {
        localStorage.setItem(KEY, JSON.stringify(api.state));
      } catch (e) { /* ignore */ }
    },
    reset() {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      api.state = seed();
      api.saveNow();
    },
    activeStories() {
      const s = api.state;
      const now = Date.now();
      return s.stories
        .filter((x) => x.expiresAt > now)
        .filter((x) => !s.blocks.includes(x.user) && !s.mutes.includes(x.user))
        .filter((x) => api.canSee(x, x.user))
        .sort((a, b) => Number(a.seen) - Number(b.seen));
    },
    canSee(item, author) {
      const s = api.state;
      if (s.blocks.includes(author)) return false;
      const mine = author === s.me.username;
      if (mine) return true;
      const aud = item.audience || "public";
      if (aud === "public") return true;
      if (aud === "only_me") return false;
      if (aud === "homies") return s.homies.includes(author);
      if (aud === "homies_benched") return s.homies.includes(author);
      return true;
    },
    visiblePosts(tab) {
      const s = api.state;
      return s.posts.filter((p) => {
        if (p.kind === "ad") return true;
        if (s.blocks.includes(p.user)) return false;
        if (!api.canSee(p, p.user)) return false;
        if (p.user === s.me.username) return true;
        if (tab === "homies") return s.homies.includes(p.user);
        return true;
      });
    },
    myStory() {
      return api.activeStories().filter((x) => x.user === api.state.me.username);
    },
    voices() {
      const s = api.state;
      const list = [];
      const reactionsOf = (x) => ({
        w: Number((x.reactions || {}).w) || 0,
        love: Number((x.reactions || {}).love) || 0,
      });
      (s.voices || []).forEach((v) => {
        const commentList = Array.isArray(v.commentList) ? v.commentList : [];
        list.push({
          id: v.id, source: "voice", user: v.user,
          at: Number(v.at) || 0, duration: Number(v.duration) || 0,
          caption: v.caption || "",
          transcript: v.transcript || v.caption || "",
          mood: v.mood || "Voice note", lang: v.lang || "English", city: v.city || "",
          tone: v.tone || "maroon", audience: v.audience || "public",
          reactions: reactionsOf(v), reacted: v.reacted || null,
          shares: Number(v.shares) || 0,
          replies: commentList.length, commentList, ref: v,
        });
      });
      (s.posts || []).forEach((p) => {
        if (p.kind !== "post" || p.type !== "voice") return;
        const commentList = Array.isArray(p.commentList) ? p.commentList : [];
        const fallback = p.text || p.caption || "";
        list.push({
          id: p.id, source: "post", postId: p.id, user: p.user,
          at: Number(p.at) || 0, duration: Number(p.duration) || 0,
          caption: p.caption || fallback,
          transcript: p.transcript || fallback,
          mood: p.mood || "Voice note", lang: p.lang || "English", city: p.city || "",
          tone: p.tone || "maroon", audience: p.audience || "public",
          reactions: reactionsOf(p), reacted: p.reacted || null,
          shares: Number(p.shares) || 0,
          replies: commentList.length || Number(p.comments) || 0,
          commentList, ref: p,
        });
      });
      return list
        .filter((x) => !s.blocks.includes(x.user) && !s.mutes.includes(x.user))
        .filter((x) => api.canSee(x, x.user))
        .sort((a, b) => b.at - a.at);
    },
    myTherapists() {
      return api.state.hires.filter((h) => h.username === api.state.me.username);
    },
    therapist(id) {
      return api.state.therapists.find((t) => t.id === id);
    },
    listener(user) {
      return api.state.listeners.find((l) => l.user === user);
    },
    healer(user) {
      return api.state.healers.find((h) => h.user === user);
    },
    isHomie(user) {
      return api.state.homies.includes(user);
    },
    addAura(delta, reason) {
      const s = api.state;
      s.me.aura = Math.max(0, s.me.aura + delta);
      s.auraLedger.unshift({ id: "al" + Date.now(), delta, reason, at: Date.now() });
      s.auraLedger = s.auraLedger.slice(0, 40);
      api.save();
    },
    addPoints(delta, label, meta) {
      const s = api.state;
      s.me.points = Math.max(0, s.me.points + delta);
      s.walletTx.unshift({ id: "wt" + Date.now(), label, amount: delta, at: Date.now(), meta: meta || "" });
      s.walletTx = s.walletTx.slice(0, 40);
      api.save();
    },
    addBDT(delta) {
      api.state.me.bdt = Math.max(0, api.state.me.bdt + delta);
      api.save();
    },
    fmtMinutes(totalSeconds) {
      const m = Math.floor(totalSeconds / 60);
      const s = Math.floor(totalSeconds % 60);
      return { m, s, label: `${m} min` };
    },
  };

  A.data = api;
})();
