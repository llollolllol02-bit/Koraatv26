package com.kora.app.data

import com.kora.app.model.*

object DemoFootballRepository {

    val LEAGUES: List<League> = listOf(
        League(LeagueId.EPL, "EPL", "الدوري الإنجليزي الممتاز", "Premier League", "إنجلترا", "England", "2026/27", "الجولة 15", "Matchday 15", false),
        League(LeagueId.LALIGA, "LAL", "الدوري الإسباني", "La Liga", "إسبانيا", "Spain", "2026/27", "الجولة 16", "Matchday 16", false),
        League(LeagueId.SERIEA, "SA", "الدوري الإيطالي", "Serie A", "إيطاليا", "Italy", "2026/27", "الجولة 15", "Matchday 15", false),
        League(LeagueId.BUNDESLIGA, "BUN", "الدوري الألماني", "Bundesliga", "ألمانيا", "Germany", "2026/27", "الجولة 13", "Matchday 13", false),
        League(LeagueId.LIGUE1, "L1", "الدوري الفرنسي", "Ligue 1", "فرنسا", "France", "2026/27", "الجولة 14", "Matchday 14", false),
        League(LeagueId.UCL, "UCL", "دوري أبطال أوروبا", "UEFA Champions League", "أوروبا", "Europe", "2026/27", "مرحلة الدوري · الجولة 6", "League Phase · MD 6", true),
        League(LeagueId.UEL, "UEL", "الدوري الأوروبي", "UEFA Europa League", "أوروبا", "Europe", "2026/27", "مرحلة الدوري · الجولة 6", "League Phase · MD 6", true)
    )

    val TEAMS: Map<String, Team> = listOf(
        // EPL
        Team("ars", "ARS", "أرسنال", "Arsenal", "أرسنال", "Arsenal", LeagueId.EPL, "ملعب الإمارات", "Emirates Stadium", "ميكيل أرتيتا", "Mikel Arteta"),
        Team("liv", "LIV", "ليفربول", "Liverpool", "ليفربول", "Liverpool", LeagueId.EPL, "أنفيلد", "Anfield", "أرني سلوت", "Arne Slot"),
        Team("mci", "MCI", "مانشستر سيتي", "Manchester City", "مان سيتي", "Man City", LeagueId.EPL, "ملعب الاتحاد", "Etihad Stadium", "بيب غوارديولا", "Pep Guardiola"),
        Team("che", "CHE", "تشيلسي", "Chelsea", "تشيلسي", "Chelsea", LeagueId.EPL, "ستامفورد بريدج", "Stamford Bridge", "إنزو ماريسكا", "Enzo Maresca"),
        Team("mun", "MUN", "مانشستر يونايتد", "Manchester United", "مان يونايتد", "Man Utd", LeagueId.EPL, "أولد ترافورد", "Old Trafford", "روبن أموريم", "Ruben Amorim"),
        Team("tot", "TOT", "توتنهام هوتسبير", "Tottenham Hotspur", "توتنهام", "Tottenham", LeagueId.EPL, "ملعب توتنهام", "Tottenham Stadium", "أنجي بوستيكوغلو", "Ange Postecoglou"),
        Team("avl", "AVL", "أستون فيلا", "Aston Villa", "أستون فيلا", "Aston Villa", LeagueId.EPL, "فيلا بارك", "Villa Park", "أوناي إيمري", "Unai Emery"),
        Team("new", "NEW", "نيوكاسل يونايتد", "Newcastle United", "نيوكاسل", "Newcastle", LeagueId.EPL, "سانت جيمس بارك", "St. James' Park", "إيدي هاو", "Eddie Howe"),
        // La Liga
        Team("rma", "RMA", "ريال مدريد", "Real Madrid", "ريال مدريد", "Real Madrid", LeagueId.LALIGA, "سانتياغو برنابيو", "Santiago Bernabeu", "تشابي ألونسو", "Xabi Alonso"),
        Team("bar", "BAR", "برشلونة", "FC Barcelona", "برشلونة", "Barcelona", LeagueId.LALIGA, "سبوتيفاي كامب نو", "Spotify Camp Nou", "هانزي فليك", "Hansi Flick"),
        Team("atm", "ATM", "أتلتيكو مدريد", "Atletico Madrid", "أتلتيكو", "Atletico", LeagueId.LALIGA, "ميتروبوليتانو", "Metropolitano", "دييغو سيميوني", "Diego Simeone"),
        Team("ath", "ATH", "أتلتيك بيلباو", "Athletic Club", "بيلباو", "Athletic", LeagueId.LALIGA, "سان ماميس", "San Mames", "إرنستو فالفيردي", "Ernesto Valverde"),
        Team("vil", "VIL", "فياريال", "Villarreal", "فياريال", "Villarreal", LeagueId.LALIGA, "لا سيراميكا", "La Ceramica", "مارسيلينو", "Marcelino"),
        Team("rso", "RSO", "ريال سوسيداد", "Real Sociedad", "سوسيداد", "Real Sociedad", LeagueId.LALIGA, "ريالي أرينا", "Reale Arena", "إيمانول ألغواسيل", "Imanol Alguacil"),
        // Serie A
        Team("int", "INT", "إنتر ميلان", "Inter Milan", "إنتر", "Inter", LeagueId.SERIEA, "جوزيبي مياتزا", "San Siro", "سيموني إنزاغي", "Simone Inzaghi"),
        Team("juv", "JUV", "يوفنتوس", "Juventus", "يوفنتوس", "Juventus", LeagueId.SERIEA, "أليانز ستاديوم", "Allianz Stadium", "تياغو موتا", "Thiago Motta"),
        Team("acm", "ACM", "إيه سي ميلان", "AC Milan", "ميلان", "AC Milan", LeagueId.SERIEA, "سان سيرو", "San Siro", "سيرجيو كونسيساو", "Sergio Conceicao"),
        Team("nap", "NAP", "نابولي", "Napoli", "نابولي", "Napoli", LeagueId.SERIEA, "دييغو أرماندو مارادونا", "Maradona Stadium", "أنطونيو كونتي", "Antonio Conte"),
        Team("ata", "ATA", "أتالانتا", "Atalanta", "أتالانتا", "Atalanta", LeagueId.SERIEA, "جيويس ستاديوم", "Gewiss Stadium", "جيان بييرو غاسبيريني", "Gian Piero Gasperini"),
        Team("rom", "ROM", "روما", "AS Roma", "روما", "Roma", LeagueId.SERIEA, "الأولمبيكو", "Stadio Olimpico", "كلاوديو رانييري", "Claudio Ranieri"),
        // Bundesliga
        Team("bay", "BAY", "بايرن ميونخ", "Bayern Munich", "بايرن", "Bayern", LeagueId.BUNDESLIGA, "أليانز أرينا", "Allianz Arena", "فينسنت كومباني", "Vincent Kompany"),
        Team("lev", "LEV", "باير ليفركوزن", "Bayer Leverkusen", "ليفركوزن", "Leverkusen", LeagueId.BUNDESLIGA, "باي أرينا", "BayArena", "تشابي", "Coach"),
        Team("bvb", "BVB", "بوروسيا دورتموند", "Borussia Dortmund", "دورتموند", "Dortmund", LeagueId.BUNDESLIGA, "سيغنال إيدونا بارك", "Signal Iduna Park", "نوري شاهين", "Nuri Sahin"),
        Team("rbl", "RBL", "آر بي لايبزيغ", "RB Leipzig", "لايبزيغ", "Leipzig", LeagueId.BUNDESLIGA, "ريد بول أرينا", "Red Bull Arena", "ماركو روزه", "Marco Rose"),
        Team("ein", "EIN", "آينتراخت فرانكفورت", "Eintracht Frankfurt", "فرانكفورت", "Frankfurt", LeagueId.BUNDESLIGA, "دويتشه بنك بارك", "Deutsche Bank Park", "دينو توبمولر", "Dino Toppmoller"),
        // Ligue 1
        Team("psg", "PSG", "باريس سان جيرمان", "Paris Saint-Germain", "باريس", "PSG", LeagueId.LIGUE1, "بارك دي برينس", "Parc des Princes", "لويس إنريكي", "Luis Enrique"),
        Team("mar", "MAR", "أولمبيك مرسيليا", "Olympique Marseille", "مرسيليا", "Marseille", LeagueId.LIGUE1, "فيلودروم", "Orange Velodrome", "روبرتو دي زيربي", "Roberto De Zerbi"),
        Team("mon", "MON", "موناكو", "AS Monaco", "موناكو", "Monaco", LeagueId.LIGUE1, "لويس الثاني", "Stade Louis II", "أدي هوتر", "Adi Hutter"),
        Team("lil", "LIL", "ليل", "LOSC Lille", "ليل", "Lille", LeagueId.LIGUE1, "بيير موروا", "Pierre-Mauroy", "برونو جينيسيو", "Bruno Genesio"),
        Team("lyo", "LYO", "أولمبيك ليون", "Olympique Lyon", "ليون", "Lyon", LeagueId.LIGUE1, "غروباما ستاديوم", "Groupama Stadium", "بيير ساج", "Pierre Sage")
    ).associateBy { it.id }

    fun buildBroadcastersForLeague(leagueId: LeagueId, index: Int): List<MatchBroadcaster> {
        val list = mutableListOf(
            MatchBroadcaster(
                id = "mb-bein-${leagueId.id}-$index",
                name = "beIN SPORTS",
                channelLabel = "beIN SPORTS HD ${(index % 3) + 1}",
                region = BroadcastRegion.MENA,
                commentaryAr = "العربية / الإنجليزية",
                commentaryEn = "Arabic / English",
                quality = "4K UHD",
                officialUrl = if (leagueId == LeagueId.SERIEA) "https://www.starzplay.com" else "https://www.bein.com"
            ),
            MatchBroadcaster(
                id = "mb-tod-${leagueId.id}-$index",
                name = "TOD",
                channelLabel = "TOD App Live",
                region = BroadcastRegion.MENA,
                commentaryAr = "العربية",
                commentaryEn = "Arabic",
                quality = "4K UHD",
                officialUrl = "https://www.tod.tv"
            ),
            MatchBroadcaster(
                id = "mb-uk-${leagueId.id}-$index",
                name = if (leagueId == LeagueId.UCL || leagueId == LeagueId.UEL) "TNT Sports" else "Sky Sports",
                channelLabel = if (leagueId == LeagueId.UCL || leagueId == LeagueId.UEL) "TNT Sports 1" else "Sky Sports Premier",
                region = BroadcastRegion.UK,
                commentaryAr = "الإنجليزية",
                commentaryEn = "English",
                quality = "4K UHD",
                officialUrl = if (leagueId == LeagueId.UCL || leagueId == LeagueId.UEL) "https://www.tntsports.co.uk" else "https://www.skysports.com"
            ),
            MatchBroadcaster(
                id = "mb-eu-${leagueId.id}-$index",
                name = if (leagueId == LeagueId.LALIGA) "Movistar+" else "DAZN",
                channelLabel = if (leagueId == LeagueId.LALIGA) "Movistar LaLiga TV" else "DAZN 1 Europe",
                region = BroadcastRegion.EUROPE,
                commentaryAr = "متعدد اللغات",
                commentaryEn = "Multi-language",
                quality = "1080p HD",
                officialUrl = if (leagueId == LeagueId.LALIGA) "https://www.movistarplus.es" else "https://www.dazn.com"
            ),
            MatchBroadcaster(
                id = "mb-us-${leagueId.id}-$index",
                name = if (leagueId == LeagueId.EPL) "NBC Sports" else "Paramount+",
                channelLabel = if (leagueId == LeagueId.EPL) "NBC Peacock" else "Paramount+ Live",
                region = BroadcastRegion.US,
                commentaryAr = "الإنجليزية / الإسبانية",
                commentaryEn = "English / Spanish",
                quality = "4K UHD",
                officialUrl = if (leagueId == LeagueId.EPL) "https://www.nbcsports.com" else "https://www.paramountplus.com"
            )
        )
        return list
    }

    val MATCHES: List<Match> = listOf(
        // TODAY - LIVE & UPCOMING & FINISHED
        Match(
            id = "m-ars-liv",
            leagueId = LeagueId.EPL,
            homeTeamId = "ars",
            awayTeamId = "liv",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "17:30",
            status = MatchStatus.LIVE,
            minute = 68,
            homeScore = 2,
            awayScore = 2,
            halfTimeHome = 1,
            halfTimeAway = 1,
            venueAr = "ملعب الإمارات، لندن",
            venueEn = "Emirates Stadium, London",
            roundAr = "الجولة 15",
            roundEn = "Matchday 15",
            broadcasters = buildBroadcastersForLeague(LeagueId.EPL, 0),
            events = listOf(
                MatchEvent("e1", 14, null, "home", EventType.GOAL, "بوكايو ساكا", "Bukayo Saka", "مارتن أوديغارد", "Martin Odegaard"),
                MatchEvent("e2", 29, null, "away", EventType.GOAL, "محمد صلاح", "Mohamed Salah", "ألكسيس ماك أليستر", "Alexis Mac Allister"),
                MatchEvent("e3", 41, null, "home", EventType.YELLOW_CARD, "ديكلان رايس", "Declan Rice"),
                MatchEvent("e4", 54, null, "away", EventType.GOAL, "لويس دياز", "Luis Diaz", "ترينت ألكسندر أرنولد", "Trent Alexander-Arnold"),
                MatchEvent("e5", 62, null, "home", EventType.PENALTY, "كاي هافيرتز", "Kai Havertz")
            ),
            stats = MatchStats(52, 48, 13, 11, 6, 5, 1.84, 1.67, 6, 4, 9, 11, 462, 418),
            lineups = MatchLineups(
                "4-3-3", "4-2-3-1",
                listOf("David Raya", "Ben White", "William Saliba", "Gabriel Magalhaes", "Jurrien Timber", "Declan Rice", "Martin Odegaard", "Mikel Merino", "Bukayo Saka", "Kai Havertz", "Gabriel Martinelli"),
                listOf("Alisson Becker", "Trent Alexander-Arnold", "Ibrahima Konate", "Virgil van Dijk", "Andrew Robertson", "Ryan Gravenberch", "Alexis Mac Allister", "Dominik Szoboszlai", "Mohamed Salah", "Diogo Jota", "Luis Diaz")
            ),
            isFeatured = true,
            isDemo = true
        ),
        Match(
            id = "m-rma-atm",
            leagueId = LeagueId.LALIGA,
            homeTeamId = "rma",
            awayTeamId = "atm",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "20:00",
            status = MatchStatus.LIVE,
            minute = 34,
            homeScore = 1,
            awayScore = 0,
            halfTimeHome = 1,
            halfTimeAway = 0,
            venueAr = "سانتياغو برنابيو، مدريد",
            venueEn = "Santiago Bernabeu, Madrid",
            roundAr = "الجولة 16",
            roundEn = "Matchday 16",
            broadcasters = buildBroadcastersForLeague(LeagueId.LALIGA, 1),
            events = listOf(
                MatchEvent("e6", 19, null, "home", EventType.GOAL, "كيليان مبابي", "Kylian Mbappe", "جود بيلينغهام", "Jude Bellingham"),
                MatchEvent("e7", 28, null, "away", EventType.YELLOW_CARD, "رودريغو دي بول", "Rodrigo De Paul")
            ),
            stats = MatchStats(58, 42, 8, 4, 4, 1, 1.12, 0.43, 4, 1, 5, 8, 310, 224),
            lineups = MatchLineups(
                "4-3-3", "5-3-2",
                listOf("Thibaut Courtois", "Dani Carvajal", "Antonio Rudiger", "Eder Militao", "Ferland Mendy", "Federico Valverde", "Aurelien Tchouameni", "Jude Bellingham", "Rodrygo", "Kylian Mbappe", "Vinicius Jr"),
                listOf("Jan Oblak", "Nahuel Molina", "Jose Gimenez", "Robin Le Normand", "Reinildo", "Marcos Llorente", "Koke", "Rodrigo De Paul", "Conor Gallagher", "Antoine Griezmann", "Julian Alvarez")
            ),
            isFeatured = true,
            isDemo = true
        ),
        Match(
            id = "m-int-juv",
            leagueId = LeagueId.SERIEA,
            homeTeamId = "int",
            awayTeamId = "juv",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "19:45",
            status = MatchStatus.HT,
            minute = 45,
            homeScore = 1,
            awayScore = 1,
            halfTimeHome = 1,
            halfTimeAway = 1,
            venueAr = "سان سيرو، ميلانو",
            venueEn = "San Siro, Milan",
            roundAr = "الجولة 15",
            roundEn = "Matchday 15",
            broadcasters = buildBroadcastersForLeague(LeagueId.SERIEA, 2),
            events = listOf(
                MatchEvent("e8", 22, null, "home", EventType.GOAL, "لاوتارو مارتينيز", "Lautaro Martinez", "نيكولو باريلا", "Nicolo Barella"),
                MatchEvent("e9", 39, null, "away", EventType.GOAL, "دوشان فلاهوفيتش", "Dusan Vlahovic", "كينان يلديز", "Kenan Yildiz")
            ),
            stats = MatchStats(54, 46, 9, 7, 3, 2, 1.24, 0.96, 5, 2, 7, 6, 288, 241),
            isDemo = true
        ),
        Match(
            id = "m-bay-lev",
            leagueId = LeagueId.BUNDESLIGA,
            homeTeamId = "bay",
            awayTeamId = "lev",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "15:30",
            status = MatchStatus.FINISHED,
            homeScore = 3,
            awayScore = 1,
            halfTimeHome = 2,
            halfTimeAway = 0,
            venueAr = "أليانز أرينا، ميونخ",
            venueEn = "Allianz Arena, Munich",
            roundAr = "الجولة 13",
            roundEn = "Matchday 13",
            broadcasters = buildBroadcastersForLeague(LeagueId.BUNDESLIGA, 0),
            events = listOf(
                MatchEvent("e10", 12, null, "home", EventType.GOAL, "هاري كين", "Harry Kane", "جمال موسيالا", "Jamal Musiala"),
                MatchEvent("e11", 33, null, "home", EventType.GOAL, "مايكل أوليس", "Michael Olise"),
                MatchEvent("e12", 59, null, "away", EventType.GOAL, "فلوريان فيرتز", "Florian Wirtz"),
                MatchEvent("e13", 81, null, "home", EventType.GOAL, "هاري كين", "Harry Kane", "جوشوا كيميش", "Joshua Kimmich")
            ),
            stats = MatchStats(61, 39, 17, 9, 8, 3, 2.54, 0.91, 8, 3, 10, 13, 612, 394),
            isDemo = true
        ),
        Match(
            id = "m-psg-mar",
            leagueId = LeagueId.LIGUE1,
            homeTeamId = "psg",
            awayTeamId = "mar",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "21:00",
            status = MatchStatus.UPCOMING,
            venueAr = "بارك دي برينس، باريس",
            venueEn = "Parc des Princes, Paris",
            roundAr = "الجولة 14",
            roundEn = "Matchday 14",
            broadcasters = buildBroadcastersForLeague(LeagueId.LIGUE1, 1),
            isDemo = true
        ),
        Match(
            id = "m-mci-che",
            leagueId = LeagueId.EPL,
            homeTeamId = "mci",
            awayTeamId = "che",
            dateTab = DateTab.TODAY,
            dateIso = "2026-12-06",
            kickoffTime = "20:30",
            status = MatchStatus.UPCOMING,
            venueAr = "ملعب الاتحاد، مانشستر",
            venueEn = "Etihad Stadium, Manchester",
            roundAr = "الجولة 15",
            roundEn = "Matchday 15",
            broadcasters = buildBroadcastersForLeague(LeagueId.EPL, 2),
            isDemo = true
        ),

        // YESTERDAY - FINISHED
        Match(
            id = "m-bar-ath",
            leagueId = LeagueId.LALIGA,
            homeTeamId = "bar",
            awayTeamId = "ath",
            dateTab = DateTab.YESTERDAY,
            dateIso = "2026-12-05",
            kickoffTime = "21:00",
            status = MatchStatus.FINISHED,
            homeScore = 2,
            awayScore = 0,
            halfTimeHome = 1,
            halfTimeAway = 0,
            venueAr = "سبوتيفاي كامب نو، برشلونة",
            venueEn = "Spotify Camp Nou, Barcelona",
            roundAr = "الجولة 16",
            roundEn = "Matchday 16",
            broadcasters = buildBroadcastersForLeague(LeagueId.LALIGA, 0),
            events = listOf(
                MatchEvent("e14", 24, null, "home", EventType.GOAL, "لامين يامال", "Lamine Yamal", "بيدري", "Pedri"),
                MatchEvent("e15", 71, null, "home", EventType.GOAL, "روبرت ليفاندوفسكي", "Robert Lewandowski", "رافينيا", "Raphinha")
            ),
            stats = MatchStats(67, 33, 16, 6, 7, 2, 2.18, 0.55, 7, 2, 8, 12, 684, 332),
            isDemo = true
        ),
        Match(
            id = "m-nap-acm",
            leagueId = LeagueId.SERIEA,
            homeTeamId = "nap",
            awayTeamId = "acm",
            dateTab = DateTab.YESTERDAY,
            dateIso = "2026-12-05",
            kickoffTime = "20:45",
            status = MatchStatus.FINISHED,
            homeScore = 1,
            awayScore = 2,
            halfTimeHome = 0,
            halfTimeAway = 1,
            venueAr = "ملعب دييغو مارادونا، نابولي",
            venueEn = "Maradona Stadium, Naples",
            roundAr = "الجولة 15",
            roundEn = "Matchday 15",
            broadcasters = buildBroadcastersForLeague(LeagueId.SERIEA, 1),
            events = listOf(
                MatchEvent("e16", 31, null, "away", EventType.GOAL, "رافائيل لياو", "Rafael Leao"),
                MatchEvent("e17", 63, null, "home", EventType.GOAL, "روميلو لوكاكو", "Romelu Lukaku"),
                MatchEvent("e18", 84, null, "away", EventType.GOAL, "كريستيان بوليسيتش", "Christian Pulisic")
            ),
            isDemo = true
        ),
        Match(
            id = "m-bvb-rbl",
            leagueId = LeagueId.BUNDESLIGA,
            homeTeamId = "bvb",
            awayTeamId = "rbl",
            dateTab = DateTab.YESTERDAY,
            dateIso = "2026-12-05",
            kickoffTime = "18:30",
            status = MatchStatus.FINISHED,
            homeScore = 2,
            awayScore = 2,
            halfTimeHome = 1,
            halfTimeAway = 1,
            venueAr = "سيغنال إيدونا بارك، دورتموند",
            venueEn = "Signal Iduna Park, Dortmund",
            roundAr = "الجولة 13",
            roundEn = "Matchday 13",
            broadcasters = buildBroadcastersForLeague(LeagueId.BUNDESLIGA, 1),
            isDemo = true
        ),

        // TOMORROW - UCL & UEL CONTINENTAL + UPCOMING
        Match(
            id = "m-ucl-rma-mci",
            leagueId = LeagueId.UCL,
            homeTeamId = "rma",
            awayTeamId = "mci",
            dateTab = DateTab.TOMORROW,
            dateIso = "2026-12-07",
            kickoffTime = "21:00",
            status = MatchStatus.UPCOMING,
            venueAr = "سانتياغو برنابيو، مدريد",
            venueEn = "Santiago Bernabeu, Madrid",
            roundAr = "دوري أبطال أوروبا · الجولة 6",
            roundEn = "Champions League · MD 6",
            broadcasters = buildBroadcastersForLeague(LeagueId.UCL, 0),
            isFeatured = true,
            isDemo = true
        ),
        Match(
            id = "m-ucl-bay-bar",
            leagueId = LeagueId.UCL,
            homeTeamId = "bay",
            awayTeamId = "bar",
            dateTab = DateTab.TOMORROW,
            dateIso = "2026-12-07",
            kickoffTime = "21:00",
            status = MatchStatus.UPCOMING,
            venueAr = "أليانز أرينا، ميونخ",
            venueEn = "Allianz Arena, Munich",
            roundAr = "دوري أبطال أوروبا · الجولة 6",
            roundEn = "Champions League · MD 6",
            broadcasters = buildBroadcastersForLeague(LeagueId.UCL, 1),
            isDemo = true
        ),
        Match(
            id = "m-uel-mun-rom",
            leagueId = LeagueId.UEL,
            homeTeamId = "mun",
            awayTeamId = "rom",
            dateTab = DateTab.TOMORROW,
            dateIso = "2026-12-07",
            kickoffTime = "20:00",
            status = MatchStatus.UPCOMING,
            venueAr = "أولد ترافورد، مانشستر",
            venueEn = "Old Trafford, Manchester",
            roundAr = "الدوري الأوروبي · الجولة 6",
            roundEn = "Europa League · MD 6",
            broadcasters = buildBroadcastersForLeague(LeagueId.UEL, 0),
            isDemo = true
        ),
        Match(
            id = "m-uel-tot-lyo",
            leagueId = LeagueId.UEL,
            homeTeamId = "tot",
            awayTeamId = "lyo",
            dateTab = DateTab.TOMORROW,
            dateIso = "2026-12-07",
            kickoffTime = "20:00",
            status = MatchStatus.UPCOMING,
            venueAr = "ملعب توتنهام، لندن",
            venueEn = "Tottenham Stadium, London",
            roundAr = "الدوري الأوروبي · الجولة 6",
            roundEn = "Europa League · MD 6",
            broadcasters = buildBroadcastersForLeague(LeagueId.UEL, 1),
            isDemo = true
        )
    )

    val STANDINGS: Map<LeagueId, List<StandingRow>> = mapOf(
        LeagueId.EPL to listOf(
            StandingRow(1, "liv", 15, 11, 3, 1, 33, 12, 36, listOf('W', 'W', 'D', 'W', 'W'), "ucl"),
            StandingRow(2, "ars", 15, 10, 3, 2, 30, 14, 33, listOf('W', 'D', 'W', 'W', 'D'), "ucl"),
            StandingRow(3, "che", 15, 9, 4, 2, 31, 16, 31, listOf('W', 'W', 'W', 'D', 'W'), "ucl"),
            StandingRow(4, "mci", 15, 9, 2, 4, 29, 19, 29, listOf('W', 'L', 'W', 'W', 'D'), "ucl"),
            StandingRow(5, "avl", 15, 8, 3, 4, 24, 18, 27, listOf('W', 'D', 'L', 'W', 'W'), "uel"),
            StandingRow(6, "new", 15, 7, 4, 4, 22, 17, 25, listOf('D', 'W', 'W', 'L', 'D'), "uecl"),
            StandingRow(7, "tot", 15, 7, 2, 6, 28, 20, 23, listOf('L', 'W', 'L', 'W', 'W'), null),
            StandingRow(8, "mun", 15, 6, 4, 5, 20, 18, 22, listOf('W', 'D', 'W', 'L', 'D'), null)
        ),
        LeagueId.LALIGA to listOf(
            StandingRow(1, "bar", 16, 12, 2, 2, 42, 16, 38, listOf('W', 'W', 'L', 'W', 'W'), "ucl"),
            StandingRow(2, "rma", 16, 11, 3, 2, 35, 14, 36, listOf('W', 'D', 'W', 'W', 'W'), "ucl"),
            StandingRow(3, "atm", 16, 10, 4, 2, 29, 12, 34, listOf('W', 'W', 'D', 'W', 'W'), "ucl"),
            StandingRow(4, "ath", 16, 8, 5, 3, 24, 15, 29, listOf('D', 'W', 'W', 'D', 'L'), "ucl"),
            StandingRow(5, "vil", 16, 8, 4, 4, 27, 22, 28, listOf('W', 'L', 'D', 'W', 'D'), "uel"),
            StandingRow(6, "rso", 16, 7, 3, 6, 19, 16, 24, listOf('W', 'W', 'L', 'L', 'W'), "uecl")
        ),
        LeagueId.SERIEA to listOf(
            StandingRow(1, "int", 15, 10, 4, 1, 34, 14, 34, listOf('W', 'W', 'D', 'W', 'D'), "ucl"),
            StandingRow(2, "nap", 15, 10, 2, 3, 25, 13, 32, listOf('W', 'W', 'L', 'W', 'L'), "ucl"),
            StandingRow(3, "ata", 15, 10, 1, 4, 36, 17, 31, listOf('W', 'W', 'W', 'W', 'D'), "ucl"),
            StandingRow(4, "juv", 15, 7, 7, 1, 24, 11, 28, listOf('D', 'W', 'D', 'W', 'D'), "ucl"),
            StandingRow(5, "acm", 15, 8, 3, 4, 26, 16, 27, listOf('W', 'D', 'W', 'L', 'W'), "uel"),
            StandingRow(6, "rom", 15, 6, 4, 5, 21, 19, 22, listOf('D', 'W', 'L', 'W', 'D'), "uecl")
        ),
        LeagueId.BUNDESLIGA to listOf(
            StandingRow(1, "bay", 13, 10, 2, 1, 41, 11, 32, listOf('W', 'W', 'W', 'D', 'W'), "ucl"),
            StandingRow(2, "ein", 13, 8, 3, 2, 31, 17, 27, listOf('W', 'W', 'W', 'D', 'L'), "ucl"),
            StandingRow(3, "lev", 13, 7, 5, 1, 29, 18, 26, listOf('D', 'W', 'W', 'W', 'L'), "ucl"),
            StandingRow(4, "rbl", 13, 7, 3, 3, 22, 15, 24, listOf('L', 'D', 'W', 'W', 'D'), "ucl"),
            StandingRow(5, "bvb", 13, 6, 4, 3, 25, 19, 22, listOf('W', 'D', 'L', 'W', 'D'), "uel")
        ),
        LeagueId.LIGUE1 to listOf(
            StandingRow(1, "psg", 14, 11, 3, 0, 39, 11, 36, listOf('W', 'W', 'D', 'W', 'W'), "ucl"),
            StandingRow(2, "mar", 14, 9, 2, 3, 29, 17, 29, listOf('W', 'W', 'L', 'W', 'W'), "ucl"),
            StandingRow(3, "mon", 14, 9, 2, 3, 26, 14, 29, listOf('L', 'W', 'W', 'D', 'W'), "ucl"),
            StandingRow(4, "lil", 14, 7, 5, 2, 22, 13, 26, listOf('W', 'D', 'W', 'D', 'W'), "ucl"),
            StandingRow(5, "lyo", 14, 7, 3, 4, 24, 18, 24, listOf('W', 'W', 'D', 'L', 'W'), "uel")
        ),
        LeagueId.UCL to listOf(
            StandingRow(1, "liv", 5, 5, 0, 0, 13, 2, 15, listOf('W', 'W', 'W', 'W', 'W'), "ucl"),
            StandingRow(2, "int", 5, 4, 1, 0, 9, 1, 13, listOf('D', 'W', 'W', 'W', 'W'), "ucl"),
            StandingRow(3, "bar", 5, 4, 0, 1, 18, 6, 12, listOf('L', 'W', 'W', 'W', 'W'), "ucl"),
            StandingRow(4, "ars", 5, 3, 1, 1, 10, 3, 10, listOf('W', 'D', 'L', 'W', 'W'), "ucl"),
            StandingRow(5, "bay", 5, 3, 0, 2, 12, 7, 9, listOf('W', 'L', 'L', 'W', 'W'), "ucl"),
            StandingRow(6, "rma", 5, 3, 0, 2, 11, 8, 9, listOf('W', 'L', 'W', 'L', 'W'), "ucl")
        ),
        LeagueId.UEL to listOf(
            StandingRow(1, "ath", 5, 4, 1, 0, 11, 3, 13, listOf('D', 'W', 'W', 'W', 'W'), "ucl"),
            StandingRow(2, "ein", 5, 4, 1, 0, 10, 5, 13, listOf('D', 'W', 'W', 'W', 'W'), "ucl"),
            StandingRow(3, "lyo", 5, 3, 1, 1, 11, 6, 10, listOf('W', 'W', 'L', 'D', 'W'), "ucl"),
            StandingRow(4, "tot", 5, 3, 1, 1, 9, 6, 10, listOf('W', 'W', 'W', 'L', 'D'), "ucl"),
            StandingRow(5, "mun", 5, 2, 3, 0, 9, 6, 9, listOf('D', 'D', 'D', 'W', 'W'), "ucl"),
            StandingRow(6, "rom", 5, 2, 2, 1, 7, 5, 8, listOf('D', 'L', 'W', 'D', 'D'), "ucl")
        )
    )

    val SCORERS: Map<LeagueId, List<ScorerRow>> = mapOf(
        LeagueId.EPL to listOf(
            ScorerRow(1, "محمد صلاح", "Mohamed Salah", "liv", 15, 13, 8, 10.4, 29, 1310),
            ScorerRow(2, "إيرلينغ هالاند", "Erling Haaland", "mci", 15, 12, 2, 11.8, 31, 1340),
            ScorerRow(3, "كول بالمر", "Cole Palmer", "che", 15, 10, 6, 8.2, 24, 1285),
            ScorerRow(4, "بوكايو ساكا", "Bukayo Saka", "ars", 14, 8, 9, 6.7, 21, 1190)
        ),
        LeagueId.LALIGA to listOf(
            ScorerRow(1, "روبرت ليفاندوفسكي", "Robert Lewandowski", "bar", 16, 15, 3, 13.1, 33, 1360),
            ScorerRow(2, "كيليان مبابي", "Kylian Mbappe", "rma", 16, 12, 4, 10.6, 29, 1380),
            ScorerRow(3, "رافينيا", "Raphinha", "bar", 16, 10, 7, 7.9, 25, 1345),
            ScorerRow(4, "فينيسيوس جونيور", "Vinicius Jr", "rma", 15, 9, 6, 7.4, 22, 1290)
        ),
        LeagueId.SERIEA to listOf(
            ScorerRow(1, "لاوتارو مارتينيز", "Lautaro Martinez", "int", 15, 11, 3, 9.6, 26, 1260),
            ScorerRow(2, "دوشان فلاهوفيتش", "Dusan Vlahovic", "juv", 15, 10, 2, 8.9, 24, 1290),
            ScorerRow(3, "ماتيو ريتيغي", "Mateo Retegui", "ata", 15, 10, 3, 8.5, 22, 1180)
        ),
        LeagueId.BUNDESLIGA to listOf(
            ScorerRow(1, "هاري كين", "Harry Kane", "bay", 13, 14, 5, 11.9, 30, 1120),
            ScorerRow(2, "عمر مرموش", "Omar Marmoush", "ein", 13, 12, 7, 9.4, 27, 1140),
            ScorerRow(3, "جمال موسيالا", "Jamal Musiala", "bay", 12, 8, 4, 6.5, 19, 980)
        ),
        LeagueId.LIGUE1 to listOf(
            ScorerRow(1, "برادلي باركولا", "Bradley Barcola", "psg", 14, 10, 4, 8.1, 23, 1120),
            ScorerRow(2, "ميسون غرينوود", "Mason Greenwood", "mar", 14, 9, 3, 7.4, 21, 1180),
            ScorerRow(3, "جوناثان ديفيد", "Jonathan David", "lil", 14, 9, 2, 8.3, 20, 1160)
        ),
        LeagueId.UCL to listOf(
            ScorerRow(1, "روبرت ليفاندوفسكي", "Robert Lewandowski", "bar", 5, 7, 1, 5.4, 14, 430),
            ScorerRow(2, "هاري كين", "Harry Kane", "bay", 5, 6, 2, 4.9, 13, 440),
            ScorerRow(3, "رافينيا", "Raphinha", "bar", 5, 5, 3, 3.8, 11, 425)
        ),
        LeagueId.UEL to listOf(
            ScorerRow(1, "عمر مرموش", "Omar Marmoush", "ein", 5, 5, 2, 4.1, 12, 420),
            ScorerRow(2, "برونو فرنانديز", "Bruno Fernandes", "mun", 5, 4, 3, 3.5, 10, 440),
            ScorerRow(3, "سون هيونغ مين", "Son Heung-min", "tot", 5, 4, 2, 3.3, 9, 390)
        )
    )

    val LICENSED_CHANNELS: List<LicensedChannel> = listOf(
        LicensedChannel("ch-bein-1", "beIN SPORTS", "beIN SPORTS HD 1", "beIN SPORTS HD 1", BroadcastRegion.MENA, listOf(LeagueId.EPL, LeagueId.UCL, LeagueId.UEL), "4K UHD", "العربية", "Arabic", "https://www.bein.com", "ناقل رسمي حصري · الشرق الأوسط وشمال أفريقيا", "Official Exclusive Rights · MENA", "استوديو الدوري الإنجليزي · أرسنال × ليفربول", "Premier League Live Studio · Arsenal vs Liverpool"),
        LicensedChannel("ch-bein-2", "beIN SPORTS", "beIN SPORTS HD 2", "beIN SPORTS HD 2", BroadcastRegion.MENA, listOf(LeagueId.LALIGA, LeagueId.UCL), "4K UHD", "العربية", "Arabic", "https://www.bein.com", "ناقل رسمي حصري · الشرق الأوسط وشمال أفريقيا", "Official Exclusive Rights · MENA", "ديربي مدريد · ريال مدريد × أتلتيكو", "Madrid Derby · Real Madrid vs Atletico"),
        LicensedChannel("ch-tod", "TOD", "منصة TOD للبث الرقمي", "TOD Official Streaming", BroadcastRegion.MENA, listOf(LeagueId.EPL, LeagueId.LALIGA, LeagueId.BUNDESLIGA, LeagueId.LIGUE1, LeagueId.UCL, LeagueId.UEL), "4K UHD", "العربية / الإنجليزية / الفرنسية", "Arabic / English / French", "https://www.tod.tv", "بث رقمي مرخص · الشرق الأوسط وشمال أفريقيا", "Licensed OTT Platform · MENA", "بث متعدد الكاميرات · جميع مباريات اليوم", "Multi-Cam Live Feed · Today's Matches"),
        LicensedChannel("ch-starzplay", "STARZPLAY Sports", "أبوظبي الرياضية / STARZPLAY", "AD Sports / STARZPLAY", BroadcastRegion.MENA, listOf(LeagueId.SERIEA), "1080p HD", "العربية / الإنجليزية", "Arabic / English", "https://www.starzplay.com", "الناقل الرسمي للدوري الإيطالي · MENA", "Official Serie A Broadcaster · MENA", "ديربي إيطاليا · إنتر × يوفنتوس", "Derby d'Italia · Inter vs Juventus"),
        LicensedChannel("ch-sky", "Sky Sports", "Sky Sports Main Event", "Sky Sports Main Event", BroadcastRegion.UK, listOf(LeagueId.EPL, LeagueId.BUNDESLIGA), "4K UHD", "الإنجليزية", "English", "https://www.skysports.com", "الناقل الرسمي · المملكة المتحدة", "Official Broadcaster · UK & Ireland", "Super Sunday · Arsenal vs Liverpool", "Super Sunday · Arsenal vs Liverpool"),
        LicensedChannel("ch-tnt", "TNT Sports", "TNT Sports 1 UHD", "TNT Sports 1 UHD", BroadcastRegion.UK, listOf(LeagueId.EPL, LeagueId.UCL, LeagueId.UEL, LeagueId.SERIEA), "4K UHD", "الإنجليزية", "English", "https://www.tntsports.co.uk", "ناقل رسمي لدوري الأبطال · المملكة المتحدة", "Official UEFA Broadcaster · UK", "Champions League Live Coverage", "Champions League Live Coverage"),
        LicensedChannel("ch-dazn", "DAZN", "DAZN 1 Europe", "DAZN 1 Europe", BroadcastRegion.EUROPE, listOf(LeagueId.LALIGA, LeagueId.SERIEA, LeagueId.BUNDESLIGA, LeagueId.LIGUE1, LeagueId.UCL), "1080p HD", "متعدد اللغات الأوروبية", "Multi-language EU", "https://www.dazn.com", "بث رياضي مرخص · الاتحاد الأوروبي", "Licensed Sports OTT · European Union", "European Matchday Simulcast", "European Matchday Simulcast"),
        LicensedChannel("ch-movistar", "Movistar+", "Movistar LaLiga TV", "Movistar LaLiga TV", BroadcastRegion.EUROPE, listOf(LeagueId.LALIGA, LeagueId.UCL, LeagueId.UEL), "4K UHD", "الإسبانية", "Spanish", "https://www.movistarplus.es", "ناقل رسمي · إسبانيا", "Official Broadcaster · Spain", "El Derbi Madrileño · Live", "El Derbi Madrileño · Live"),
        LicensedChannel("ch-paramount", "Paramount+ / NBC", "Paramount+ & NBC Sports", "Paramount+ & NBC Sports", BroadcastRegion.US, listOf(LeagueId.EPL, LeagueId.SERIEA, LeagueId.UCL, LeagueId.UEL), "4K UHD", "الإنجليزية / الإسبانية", "English / Spanish", "https://www.paramountplus.com", "ناقل رسمي · الولايات المتحدة", "Official Broadcaster · United States", "European Football Whip-Around", "European Football Whip-Around")
    )
}
