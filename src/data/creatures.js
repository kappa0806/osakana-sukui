// 生き物データ
// - svgUrl 指定ありのものは src/assets/creatures/*.svg (外部トレース素材)を使う
// - svgUrl なしのものは svg 文字列をインライン展開(自前トレース)
// - 向き規約:
//     水平移動組は SVG 自然状態で「左向き」(頭が小さい x)
//     critter.js 側で右進行時に scaleX(-1) を適用
//     peek 組は SVG 縦向き(頭が上)
// - trivia: 図鑑の詳細モーダルに出す3歳児向けの短いうんちく
// - hp: 捕まえるのに必要なタップ回数 (省略=1、大物は2〜3)
// - rarity: "rare" を指定するとスポーン確率が下がり、キラキラの光背がつく

const SVG_BOX = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">` +
  `<g stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd">${body}</g></svg>`;

export const CREATURES = [
  // --- 通常移動 ---

  // アジ
  {
    id: "aji",
    name: "アジ",
    scene: "water",
    praise: "すごい!",
    speed: 118,
    bobAmp: 9,
    bobSpeed: 2.3,
    aspectRatio: 2.67,
    svgUrl: "./assets/creatures/horse_mackerel.svg",
    trivia: "ぎんいろに ひかる おさかな。からあげに すると おいしいよ。",
  },

  // クマノミ (小さい。実物 〜8cm)
  {
    id: "clownfish",
    name: "クマノミ",
    scene: "water",
    praise: "かわいい!",
    speed: 102,
    bobAmp: 11,
    bobSpeed: 2.5,
    aspectRatio: 1.43,
    sizeScale: 0.65,
    svgUrl: "./assets/creatures/clownfish.svg",
    trivia: "オレンジに しろい しましま。イソギンチャクと なかよし。",
  },

  // ブリ (大きめ。実物 〜1m)
  {
    id: "buri",
    name: "ブリ",
    scene: "water",
    praise: "はやい!",
    speed: 172,
    bobAmp: 7,
    bobSpeed: 2.9,
    aspectRatio: 2.68,
    hp: 2,
    sizeScale: 1.35,
    svgUrl: "./assets/creatures/yellowtail.svg",
    trivia: "おおきく なると なまえが かわる しゅっせうお。",
  },

  // ヒラメ (〜80cm、大きめの平べったいさかな)
  {
    id: "flounder",
    name: "ヒラメ",
    scene: "water",
    praise: "ぺたっ!",
    speed: 70,
    bobAmp: 4,
    bobSpeed: 1.6,
    aspectRatio: 1.65,
    sizeScale: 1.15,
    svgUrl: "./assets/creatures/flounder.svg",
    trivia: "すなに ぺたっと くっつく。めが みぎに ふたつ ならぶよ。",
  },

  // タコ (ためて泳ぐ。人気者なので多めに出す)
  {
    id: "octopus",
    name: "タコ",
    scene: "water",
    praise: "つかまえた!",
    speed: 110,
    bobAmp: 6,
    bobSpeed: 1.4,
    aspectRatio: 0.73,
    swimPattern: "burst",
    burstCycleMs: 2400,
    weight: 18,
    sizeScale: 1.1,
    svgUrl: "./assets/creatures/octopus.svg",
    trivia: "あしが 8ぽん。スミを はいて にげる めいじん。",
  },

  // イカ (ためて泳ぐ。人気者なので多めに出す)
  {
    id: "squid",
    name: "イカ",
    scene: "water",
    praise: "ふわふわ!",
    speed: 130,
    bobAmp: 8,
    bobSpeed: 1.8,
    aspectRatio: 0.81,
    swimPattern: "burst",
    burstCycleMs: 1900,
    weight: 18,
    sizeScale: 1.0,
    svgUrl: "./assets/creatures/squid.svg",
    trivia: "あしが 10ぽん。すいすい およぐよ。",
  },

  // カニ (砂の上を横歩き)
  // weight を多めに設定して目立たせる(サンゴやイソギンチャクに紛れて見つけにくいため)。
  {
    id: "crab",
    name: "カニ",
    scene: "water",
    praise: "かっこいい!",
    speed: 72,
    bobAmp: 3,
    bobSpeed: 6.0,
    aspectRatio: 1.9,
    floorHugger: true,
    hopping: true,
    sizeScale: 0.85,
    weight: 15,
    svgUrl: "./assets/creatures/crab.svg",
    trivia: "よこに かに あるき。はさみで つまむよ。",
  },

  // マグロ (大物でレア。実物 2〜3m)
  {
    id: "tuna",
    name: "マグロ",
    scene: "water",
    praise: "かっとばせ!",
    speed: 160,
    bobAmp: 6,
    bobSpeed: 2.8,
    aspectRatio: 2.11,
    hp: 3,
    rarity: "rare",
    sizeScale: 1.7,
    svgUrl: "./assets/creatures/tuna.svg",
    trivia: "うみを びゅんびゅん およぐ。おすしで にんき。",
  },

  // サケ (〜80cm、少し大きめ)
  {
    id: "salmon",
    name: "サケ",
    scene: "water",
    praise: "ピンク!",
    speed: 132,
    bobAmp: 8,
    bobSpeed: 2.5,
    aspectRatio: 2.94,
    sizeScale: 1.15,
    svgUrl: "./assets/creatures/salmon.svg",
    trivia: "みが ピンクいろ。かわを さかのぼる がんばりや。",
  },

  // マダイ
  {
    id: "sea_bream",
    name: "マダイ",
    scene: "water",
    praise: "たいりょう!",
    speed: 110,
    bobAmp: 9,
    bobSpeed: 2.2,
    aspectRatio: 1.44,
    svgUrl: "./assets/creatures/sea_bream.svg",
    trivia: "あかくて きれい。おいわいの せき に でてくるよ。",
  },

  // フグ
  {
    id: "pufferfish",
    name: "フグ",
    scene: "water",
    praise: "ぷくっ!",
    speed: 54,
    bobAmp: 10,
    bobSpeed: 1.8,
    aspectRatio: 1.93,
    svgUrl: "./assets/creatures/pufferfish.svg",
    trivia: "びっくり すると ぷくーっと ふくらむよ。",
  },

  // マンボウ (大物でレア。実物 〜2m)
  {
    id: "sunfish",
    name: "マンボウ",
    scene: "water",
    praise: "のっしり!",
    speed: 46,
    bobAmp: 5,
    bobSpeed: 1.3,
    aspectRatio: 0.78,
    hp: 2,
    rarity: "rare",
    sizeScale: 1.55,
    svgUrl: "./assets/creatures/sunfish.svg",
    trivia: "のっそり およぐ まんまるい おおきなさかな。",
  },

  // エイ (大きめの平べったいさかな)
  {
    id: "ray",
    name: "エイ",
    scene: "water",
    praise: "ひらひら!",
    speed: 62,
    bobAmp: 7,
    bobSpeed: 1.5,
    aspectRatio: 0.89,
    sizeScale: 1.25,
    svgUrl: "./assets/creatures/ray.svg",
    trivia: "ひらひら うみを とぶみたいに およぐ。",
  },

  // クラゲ (少し小さめ)
  {
    id: "jellyfish",
    name: "クラゲ",
    scene: "water",
    praise: "ふわふわ!",
    speed: 40,
    bobAmp: 12,
    bobSpeed: 1.1,
    aspectRatio: 0.94,
    sizeScale: 0.85,
    svgUrl: "./assets/creatures/jellyfish.svg",
    trivia: "ふわふわ ゆらゆら。ほねも こころも やわらかい。",
  },

  // エビ (小さい)
  {
    id: "shrimp",
    name: "エビ",
    scene: "water",
    praise: "ぴょこん!",
    speed: 88,
    bobAmp: 7,
    bobSpeed: 3.2,
    aspectRatio: 1.05,
    sizeScale: 0.75,
    svgUrl: "./assets/creatures/shrimp.svg",
    trivia: "せなかを まげて ぴょこん と はねるよ。",
  },

  // カツオ
  { id: "bonito", name: "カツオ", scene: "water", praise: "びゅーん!", speed: 150, bobAmp: 6, bobSpeed: 2.7, aspectRatio: 2.06, svgUrl: "./assets/creatures/bonito.svg",
    trivia: "びゅーん!はやくて つよい さかな。" },
  // カジキ (大物でレア。実物 〜3m)
  { id: "marlin", name: "カジキ", scene: "water", praise: "つきさす!", speed: 175, bobAmp: 5, bobSpeed: 2.6, aspectRatio: 2.18, hp: 3, rarity: "rare", sizeScale: 1.7, svgUrl: "./assets/creatures/marlin.svg",
    trivia: "はなが つるぎ みたい。うみの すごい ハンター。" },
  // サバ
  { id: "mackerel", name: "サバ", scene: "water", praise: "きらり!", speed: 128, bobAmp: 8, bobSpeed: 2.5, aspectRatio: 2.99, svgUrl: "./assets/creatures/mackerel.svg",
    trivia: "せなかに くろい もよう。しおやきが おいしい。" },
  // イワシ (小さい)
  { id: "sardine", name: "イワシ", scene: "water", praise: "きらきら!", speed: 122, bobAmp: 8, bobSpeed: 2.6, aspectRatio: 3.53, sizeScale: 0.78, svgUrl: "./assets/creatures/sardine.svg",
    trivia: "むれで およぐ ちいさな おさかな。" },
  // ニシン
  { id: "herring", name: "ニシン", scene: "water", praise: "ぴかぴか!", speed: 120, bobAmp: 8, bobSpeed: 2.5, aspectRatio: 2.63, svgUrl: "./assets/creatures/herring.svg",
    trivia: "たまごは かずのこ。おしょうがつの ごちそう。" },
  // サンマ
  { id: "pacific_saury", name: "サンマ", scene: "water", praise: "すいーっ!", speed: 130, bobAmp: 7, bobSpeed: 2.6, aspectRatio: 3.96, svgUrl: "./assets/creatures/pacific_saury.svg",
    trivia: "ほそながい あきの おさかな。やくと いい におい。" },
  // サヨリ
  { id: "halfbeak", name: "サヨリ", scene: "water", praise: "つんつん!", speed: 118, bobAmp: 7, bobSpeed: 2.4, aspectRatio: 7.14, svgUrl: "./assets/creatures/halfbeak.svg",
    trivia: "したあごが ぴょこん と ながい ふしぎさん。" },
  // トビウオ
  { id: "flying_fish", name: "トビウオ", scene: "water", praise: "とんだ!", speed: 138, bobAmp: 10, bobSpeed: 2.4, aspectRatio: 1.90, svgUrl: "./assets/creatures/flying_fish.svg",
    trivia: "うみから とびだして そらを とぶよ!" },
  // ワカサギ (すごく小さい)
  { id: "smelt", name: "ワカサギ", scene: "water", praise: "ちっちゃ!", speed: 110, bobAmp: 7, bobSpeed: 2.7, aspectRatio: 3.02, sizeScale: 0.7, svgUrl: "./assets/creatures/smelt.svg",
    trivia: "こおりに あなを あけて つる ちっちゃいさかな。" },
  // キス
  { id: "whiting", name: "キス", scene: "water", praise: "しゃきっ!", speed: 112, bobAmp: 7, bobSpeed: 2.6, aspectRatio: 3.42, svgUrl: "./assets/creatures/whiting.svg",
    trivia: "すなはまが だいすき。てんぷらで おいしい。" },
  // カマス
  { id: "barracuda", name: "カマス", scene: "water", praise: "するどい!", speed: 145, bobAmp: 6, bobSpeed: 2.5, aspectRatio: 3.97, svgUrl: "./assets/creatures/barracuda.svg",
    trivia: "はが するどい。むれで えさを おいかける。" },
  // タチウオ (SVGは縦長なので横向きに回転して泳がせる。レア。〜1.5m)
  { id: "cutlassfish", name: "タチウオ", scene: "water", praise: "ぎらり!", speed: 100, bobAmp: 6, bobSpeed: 2.3, aspectRatio: 4.28, rotateSvg: -90, rarity: "rare", sizeScale: 1.3, svgUrl: "./assets/creatures/cutlassfish.svg",
    trivia: "ぎんいろで かたなみたい。うみでは たてに およぐよ。" },
  // ウナギ (〜1m、長い)
  { id: "eel", name: "ウナギ", scene: "water", praise: "にょろにょろ!", speed: 80, bobAmp: 9, bobSpeed: 2.0, aspectRatio: 1.09, sizeScale: 1.1, svgUrl: "./assets/creatures/eel.svg",
    trivia: "にょろにょろ ながい。かばやきは なつの ごちそう。" },
  // アナゴ (〜90cm)
  { id: "conger_eel", name: "アナゴ", scene: "water", praise: "にょろ!", speed: 82, bobAmp: 9, bobSpeed: 2.0, aspectRatio: 1.85, sizeScale: 1.1, svgUrl: "./assets/creatures/conger_eel.svg",
    trivia: "すなの あなに もぐるのが すきな にょろさん。" },
  // タラ (〜1m、ぽってり)
  { id: "cod", name: "タラ", scene: "water", praise: "ぽってり!", speed: 92, bobAmp: 7, bobSpeed: 2.0, aspectRatio: 2.51, sizeScale: 1.15, svgUrl: "./assets/creatures/cod.svg",
    trivia: "つめたい うみの おさかな。なべに ぴったり。" },
  // カンパチ (大物、〜1.5m)
  { id: "greater_amberjack", name: "カンパチ", scene: "water", praise: "すごい!", speed: 155, bobAmp: 6, bobSpeed: 2.7, aspectRatio: 2.26, hp: 2, sizeScale: 1.3, svgUrl: "./assets/creatures/greater_amberjack.svg",
    trivia: "ブリの なかま。あたまに はちの じが みえる。" },
  // ホッケ
  { id: "arabesque_greenling", name: "ホッケ", scene: "water", praise: "ひらり!", speed: 105, bobAmp: 8, bobSpeed: 2.3, aspectRatio: 2.40, svgUrl: "./assets/creatures/arabesque_greenling.svg",
    trivia: "ひらきに すると いばーん。ごはんが すすむ。" },
  // クロダイ
  { id: "black_seabream", name: "クロダイ", scene: "water", praise: "しぶい!", speed: 104, bobAmp: 8, bobSpeed: 2.2, aspectRatio: 1.43, svgUrl: "./assets/creatures/black_seabream.svg",
    trivia: "くろい たい。ちぬ とも よばれる。" },
  // ノドグロ (レア)
  { id: "blackthroat_seaperch", name: "ノドグロ", scene: "water", praise: "ごちそう!", speed: 98, bobAmp: 7, bobSpeed: 2.2, aspectRatio: 2.18, rarity: "rare", svgUrl: "./assets/creatures/blackthroat_seaperch.svg",
    trivia: "のどが くろい。とろけるように おいしい ごちそう。" },
  // メバル
  { id: "black_rockfish", name: "メバル", scene: "water", praise: "おめめ!", speed: 86, bobAmp: 7, bobSpeed: 2.1, aspectRatio: 1.84, svgUrl: "./assets/creatures/black_rockfish.svg",
    trivia: "おおきな おめめ!はるの おさかな。" },
  // カサゴ
  { id: "scorpionfish", name: "カサゴ", scene: "water", praise: "ちくちく!", speed: 72, bobAmp: 6, bobSpeed: 1.9, aspectRatio: 1.82, svgUrl: "./assets/creatures/scorpionfish.svg",
    trivia: "いわに まぎれて えさを まつ。ちくちく とげに ちゅうい。" },
  // イシダイ
  { id: "striped_beakfish", name: "イシダイ", scene: "water", praise: "しましま!", speed: 102, bobAmp: 8, bobSpeed: 2.2, aspectRatio: 1.50, svgUrl: "./assets/creatures/striped_beakfish.svg",
    trivia: "しろと くろの しましま。かたい ものも ばりばり。" },
  // カワハギ
  { id: "filefish", name: "カワハギ", scene: "water", praise: "すべすべ!", speed: 76, bobAmp: 7, bobSpeed: 2.0, aspectRatio: 1.47, svgUrl: "./assets/creatures/filefish.svg",
    trivia: "かわを ぺろんと むいて たべる おさかな。" },
  // キンメダイ (レア)
  { id: "splendid_alfonsino", name: "キンメダイ", scene: "water", praise: "きらーん!", speed: 108, bobAmp: 8, bobSpeed: 2.2, aspectRatio: 2.59, rarity: "rare", svgUrl: "./assets/creatures/splendid_alfonsino.svg",
    trivia: "めが きんいろに きらーん と ひかる。" },
  // アンコウ (大物でレア、〜1.2m)
  { id: "anglerfish", name: "アンコウ", scene: "water", praise: "ぱくん!", speed: 60, bobAmp: 6, bobSpeed: 1.6, aspectRatio: 1.07, hp: 2, rarity: "rare", sizeScale: 1.3, svgUrl: "./assets/creatures/anglerfish.svg",
    trivia: "あたまの ランプで エサを よんで ぱくん!" },
  // ハタハタ
  { id: "sandfish", name: "ハタハタ", scene: "water", praise: "すべるー!", speed: 94, bobAmp: 7, bobSpeed: 2.2, aspectRatio: 2.39, svgUrl: "./assets/creatures/sandfish.svg",
    trivia: "ゆきの ふる うみで とれる あきたの おさかな。" },
  // カレイ (〜70cm)
  { id: "olive_flounder", name: "カレイ", scene: "water", praise: "ぺたん!", speed: 68, bobAmp: 4, bobSpeed: 1.6, aspectRatio: 1.65, sizeScale: 1.15, svgUrl: "./assets/creatures/olive_flounder.svg",
    trivia: "ヒラメと にてる。めが ひだりに ならんで いるよ。" },
  // かい (小さい、底を這う)
  { id: "shell", name: "かい", scene: "water", praise: "ぱかっ!", speed: 30, bobAmp: 4, bobSpeed: 1.0, aspectRatio: 1.07, floorHugger: true, sizeScale: 0.7, svgUrl: "./assets/creatures/shell.svg",
    trivia: "ぱかっと あく ふしぎな おうち。すなの なか に いる。" },

  // --- 隠れ家から出入り ---

  // ウツボ
  {
    id: "moray",
    name: "ウツボ",
    scene: "water",
    praise: "ドキドキ!",
    speed: 0,
    behavior: "peek",
    hideoutType: "rock",
    popDistance: 88,
    stayMs: 1800,
    emergeMs: 450,
    hideMs: 450,
    aspectRatio: 0.92,
    trivia: "いわの あなから にょきっ!するどい はに ちゅうい。",
    svg: SVG_BOX(216, 234, `
      <path d="M 27 55 L 20 65 L 20 77 L 48 81 L 47 84 L 31 89 L 30 92 L 33 95 L 40 97 L 80 95 L 107 103 L 127 104 L 140 114 L 144 125 L 142 134 L 135 145 L 115 161 L 109 169 L 104 181 L 104 197 L 112 209 L 127 217 L 148 221 L 174 219 L 174 216 L 158 214 L 147 209 L 140 200 L 140 194 L 149 178 L 163 166 L 162 163 L 148 153 L 148 150 L 155 150 L 171 158 L 179 145 L 165 141 L 161 134 L 168 133 L 184 137 L 187 131 L 187 122 L 168 120 L 162 114 L 190 113 L 189 95 L 173 100 L 159 100 L 157 98 L 159 94 L 185 83 L 176 66 L 172 66 L 156 81 L 144 84 L 145 78 L 165 57 L 164 54 L 152 47 L 143 68 L 134 77 L 129 78 L 128 74 L 138 39 L 123 34 L 114 59 L 108 65 L 104 65 L 108 30 L 92 27 L 61 31 L 39 49 Z M 49 53 L 54 49 L 62 50 L 66 55 L 66 64 L 74 64 L 78 71 L 74 75 L 69 75 L 64 71 L 64 66 L 52 66 L 48 61 Z" fill="#dbc57d"/>
      <path d="M 149 150 L 151 155 L 163 163 L 168 161 L 164 156 Z M 162 134 L 162 137 L 166 140 L 181 143 L 183 138 Z M 163 114 L 163 116 L 170 119 L 185 121 L 190 119 L 190 115 Z M 187 86 L 184 85 L 166 92 L 158 98 L 171 99 L 188 94 Z M 172 62 L 166 58 L 149 75 L 145 83 L 161 76 L 172 65 Z M 140 41 L 130 77 L 140 70 L 147 58 L 150 45 Z M 121 33 L 110 31 L 105 64 L 109 63 L 115 55 Z" fill="#b79350"/>
      <path d="M 190 94 L 192 110 L 194 110 L 196 94 Z M 180 59 L 176 65 L 186 82 L 190 82 L 192 76 L 184 60 Z M 158 33 L 153 46 L 168 54 L 174 46 Z M 128 19 L 124 33 L 140 38 L 144 24 Z M 83 26 L 109 29 L 112 15 L 93 12 L 86 17 Z" fill="#c2a571"/>
      <path d="M 194 82 L 188 84 L 190 93 L 195 92 Z M 177 50 L 174 50 L 169 55 L 169 58 L 173 62 L 180 58 L 180 54 Z M 146 26 L 141 40 L 152 44 L 157 31 Z M 113 16 L 111 30 L 122 32 L 126 18 Z" fill="#a17a48"/>
      <path d="M 67 65 L 65 67 L 65 71 L 67 73 L 74 74 L 77 71 L 77 68 L 74 65 Z" fill="#e4cab3"/>
      <path d="M 55 50 L 50 54 L 49 59 L 53 65 L 59 66 L 63 64 L 65 56 L 61 51 Z M 55 51 L 60 55 L 57 60 L 54 60 L 51 57 L 52 53 Z" fill="#716155"/>
      <path d="M 54 53 L 53 57 L 57 58 L 58 54 Z" fill="#f7f3ea"/>
    `),
  },

  // タツノオトシゴ (横から入って くるんと 回って 帰る)
  {
    id: "seahorse",
    name: "タツノオトシゴ",
    scene: "water",
    praise: "くるん!",
    speed: 0,
    behavior: "slide",
    slideInMs: 1000,
    flipMs: 900,
    slideOutMs: 1000,
    aspectRatio: 0.59,
    svgUrl: "./assets/creatures/seahorse_left.svg",
    trivia: "しっぽを くるん。パパが たまごを まもるよ。",
  },

  // チンアナゴ(体を出しすぎず、頭と胴の上半分だけ砂から覗かせる)
  {
    id: "garden_eels",
    name: "チンアナゴ",
    scene: "water",
    praise: "ふたりぐみ!",
    speed: 0,
    behavior: "peek",
    hideoutType: "sand",
    popDistance: 60,
    stayMs: 2400,
    emergeMs: 650,
    hideMs: 650,
    aspectRatio: 0.74,
    svgUrl: "./assets/creatures/garden_eels.svg",
    trivia: "すなから にょろっと ならんで でてくる なかよし。",
  },
];

export const CREATURES_BY_BEHAVIOR = {
  normal: CREATURES.filter((c) => (c.behavior ?? "normal") === "normal"),
  peek: CREATURES.filter((c) => c.behavior === "peek"),
  slide: CREATURES.filter((c) => c.behavior === "slide"),
};

export const CREATURE_BY_ID = Object.fromEntries(
  CREATURES.map((c) => [c.id, c])
);
