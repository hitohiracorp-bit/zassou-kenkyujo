/* くさぐすり研究所 — データ
   草の「効き目」は子どもの理屈（＋むかしからの言い伝え）。ほんものの薬ではない。 */

const WEEDS = {
  yomogi:    { name: 'ヨモギ', col: '#7C9B67', smell: 1, tags: { mogusa: 3, chidome: 2 },
               note: '葉っぱのうらが白っぽい。お灸（きゅう）の「もぐさ」や、草もちの もとになる。' },
  dokudami:  { name: 'ドクダミ', col: '#3D6B3A', smell: 3, tags: { dokudami: 3, nikibi: 2 },
               note: 'ハートの葉っぱ。もむと すごい においがする。むかしは「十薬（じゅうやく）」と よばれた。' },
  oobako:    { name: 'オオバコ', col: '#5A8A3A', smell: 0, tags: { fumare: 3, kizu: 2 },
               note: '道の まんなかでも ふまれて へっちゃら。くきを からめて「草ずもう」が できる。' },
  tanpopo:   { name: 'タンポポ', col: '#E9B82A', smell: 0, tags: { kiiro: 2, kawaii: 1, nigai: 1 },
               note: 'くきを おると 白い しるが 出る。なめると にがい（なめないでね）。' },
  shirotsume:{ name: 'シロツメクサ', col: '#E6EADC', smell: 0, tags: { kanmuri: 3, happy: 2, kawaii: 1 },
               note: 'クローバー。花を あんで 花かんむりが 作れる。' },
  yotsuba:   { name: '四つ葉のクローバー', col: '#3C9A4A', smell: 0, tags: { lucky: 5, happy: 3 }, rare: true,
               note: 'めったに ない。見つけた人は しあわせに なる…らしい。モモが 見つけるのが うまい。' },
  enokoro:   { name: 'エノコログサ', col: '#B7BA5E', smell: 0, tags: { inu: 4, jarasu: 3 },
               note: 'ねこじゃらし。ほんとうの 名前は「犬っころ草」。子犬の しっぽに にてるから。' },
  sugina:    { name: 'スギナ', col: '#4F8A5B', smell: 0, tags: { haeru: 4, shibutoi: 2 },
               note: 'つくしの 親。根っこで つながっていて、ぬいても ぬいても 生えてくる。' },
  katabami:  { name: 'カタバミ', col: '#79A83F', smell: 0, tags: { pika: 4 },
               note: 'ハートが 3まいの 葉っぱ。葉っぱで 10円玉を こすると ピカピカに なる。' },
  tsuyukusa: { name: 'ツユクサ', col: '#3D6FD1', smell: 0, tags: { ao: 3, iromizu: 3, kawaii: 1 },
               note: '朝に さく 青い花。花を つぶすと 青い 色水が できる。' },
  hekuso:    { name: 'ヘクソカズラ', col: '#B98AA4', smell: 5, tags: { kusai: 5, kawaii: 2 },
               note: '名前の いみは「へ」＋「くそ」。もむと ほんとうに そういう においが する。花は かわいい。' },
  onamomi:   { name: 'オナモミ', col: '#7D8A3E', smell: 0, tags: { hittsuku: 4 },
               note: 'ひっつき虫。服に なげると くっつく。ソウマが いつも つけて かえってくる。' },
  nazuna:    { name: 'ナズナ', col: '#9DBA6A', smell: 0, tags: { oto: 3, nanakusa: 2 },
               note: 'ぺんぺん草。ハートの 実を 下に ひっぱって くきを ふると、ぺんぺん 音が する。春の七草。' },
  hakobe:    { name: 'ハコベ', col: '#8CC46A', smell: 0, tags: { kotori: 3, nanakusa: 2, yawara: 2 },
               note: '小さな 白い 花。小鳥の ごはんに なる。これも 春の七草。' },
  akamanma:  { name: 'イヌタデ', col: '#D2607A', smell: 0, tags: { mamagoto: 4, aka: 2 },
               note: 'あだ名は「あかまんま」。赤い つぶを おままごとの 赤飯（せきはん）に する。' },
  karasu:    { name: 'カラスノエンドウ', col: '#7E5FA8', smell: 0, tags: { pipi: 4, genki: 1 },
               note: 'さやの 中みを 出して ふくと「ピーッ」と 笛に なる。名前は 実が まっくろに なるから。' },
  hebiichigo:{ name: 'ヘビイチゴ', col: '#E0443A', smell: 0, tags: { aka: 3, kawaii: 2 },
               note: '赤くて おいしそう。でも 味が ほとんど しない。名前は「ヘビが たべそうな 所に ある」から。' },
  fuguri:    { name: 'オオイヌノフグリ', col: '#5B8BE0', smell: 0, tags: { ao: 3, kawaii: 3 },
               note: '青くて 小さな 花。名前の いみは ヒナが 教えて くれない。お父さんに 聞いてね。' },
  // ---- 虫（くすりに 入れたら あとで にがす）
  dangomushi:{ name: 'ダンゴムシ', col: '#6E6E78', smell: 0, bug: true, tags: { marumaru: 4, mushi: 2 },
               note: 'さわると まるまる。じつは 虫じゃなくて エビや カニの なかま。' },
  tentou:    { name: 'テントウムシ', col: '#D93A2E', smell: 1, bug: true, tags: { lucky: 2, kawaii: 2, mushi: 1 },
               note: 'おてんとさま（たいよう）に むかって とぶから テントウムシ。つかむと くさい 黄色い しるを 出す。' },
  batta:     { name: 'バッタ', col: '#78B03A', smell: 0, bug: true, tags: { genki: 4, tobu: 3, mushi: 2 },
               note: 'ちかづくと ピョーン。ソウマが いつも おいかけて いる。' },
  nukegara:  { name: 'セミの ぬけがら', col: '#B8823A', smell: 0, bug: true, tags: { dappi: 4, mushi: 1 },
               note: 'セミが 大人に なって ぬいだ 服。中は からっぽ。ソウマの 宝物。' },
  // ---- よその家の 実（だまって とったら ダメ）
  kaki:      { name: 'カキ', col: '#E8812A', smell: 0, fruit: true, tags: { amai: 3, kimochi: 2, aka: 1 },
               note: 'あまい カキ。よその家の 木に なっている。ほしいときは「ください」って 言おう。' },
  shibugaki: { name: 'しぶガキ（かじりかけ）', col: '#C4642A', smell: 2, fruit: true, tags: { shibui: 4, chidome: 2 },
               note: '見た目は あまい カキと おなじ。かじると 口の 中が ギューッと なる。むかしは しぶを 紙や 木に ぬった。' },
  mikan:     { name: 'ミカン', col: '#F2A21E', smell: -2, fruit: true, tags: { atataka: 2, kimochi: 2, kankitsu: 3 },
               note: '皮の いい においで、ほかの においが ちょっと きえる。皮を おふろに 入れると ぽかぽか。' },
  yamagobo:  { name: 'ヨウシュヤマゴボウ', col: '#4A1F4F', poison: true,
               note: 'ぶどうみたいな 実だけど 毒！ さわらない・たべない・つぶさない。ヒナが ぜったい 止める。' }
};
const WEED_ORDER = ['yomogi', 'dokudami', 'oobako', 'tanpopo', 'shirotsume', 'yotsuba', 'enokoro', 'sugina', 'katabami', 'tsuyukusa', 'hekuso', 'onamomi',
  'nazuna', 'hakobe', 'akamanma', 'karasu', 'hebiichigo', 'fuguri', 'dangomushi', 'tentou', 'batta', 'nukegara', 'kaki', 'shibugaki', 'mikan', 'yamagobo'];
const COMMON = ['yomogi', 'dokudami', 'oobako', 'tanpopo', 'shirotsume', 'enokoro', 'sugina', 'katabami', 'tsuyukusa', 'hekuso', 'onamomi', 'nazuna', 'hakobe', 'akamanma', 'karasu', 'hebiichigo', 'fuguri'];
const BUGS = ['dangomushi', 'tentou', 'batta', 'nukegara'];
const FRUITS = ['kaki', 'shibugaki', 'mikan'];

const WATERS = [
  { id: 'suidou', name: '水道の水', tags: {}, smell: 0 },
  { id: 'mugicha', name: '水とうの 麦茶', tags: { mugicha: 2 }, smell: 0 },
  { id: 'tamari', name: '水たまりの 水', tags: { doro: 3 }, smell: 1 }
];
const FINISHES = [
  { id: 'mazeru', name: 'まぜるだけ', tags: {} },
  { id: 'suri', name: '石で すりつぶす', tags: {}, grind: true },
  { id: 'hinata', name: '日なたに おく', tags: { atataka: 3 } },
  { id: 'furu', name: '100回 ふる', tags: { awa: 3 } }
];
const USES = [
  { id: 'nuru', name: 'ぬる', tags: { nuru: 2 } },
  { id: 'haru', name: 'はる', tags: { haru: 2 } },
  { id: 'kagu', name: 'かがせる', tags: { kagu: 2 } },
  { id: 'makura', name: 'まくらの下', tags: { makura: 2 } },
  { id: 'furi', name: 'ふりかける', tags: { furi: 2 } }
];

/* 町の人。need＝その人に「効く」理屈（重み）。マイナスは逆効果。tol＝がまんできる におい */
const PATIENTS = {
  jii: { who: 'jii', name: 'となりの じいちゃん', ail: 'こしが いたい', tol: 3, key: ['yomogi'],
    need: { mogusa: 3, atataka: 3, nuru: 2, haru: 1 },
    hint: 'ヨモギは お灸（きゅう）に なるんだって。あたためるのが いいのかも。',
    use: { nuru: 'こしに ぬりぬり…', haru: 'こしに ぺたり…', kagu: 'くんくん…', makura: 'まくらの 下に…', furi: 'こしに ぱらぱら…' },
    say: { A: 'おお…？ ほんとに あったかくて 楽じゃ', B: 'なおった なおった！ ありがとうな', C: 'う、うむ。なおった…ような 気がするぞい', D: 'なおったぁぁ！ ほれ、この とおり！（こしを ひねる）' },
    hon: { A: '（ヨモギか…ばあさんも よく 使っとったな）', B: '（孫みたいで うれしいのう）', C: '（こしは いたい。でも 言えん）', D: '（いま ぐきって いった）' },
    smell: '（くさい。でも この子らの 前だ。たえろ わし）' },
  pochi: { who: 'pochi', name: 'ポチ（となりの 犬）', ail: 'げんきが ない', tol: 1, key: ['enokoro', 'enokoro'],
    need: { inu: 4, jarasu: 4, genki: 2, kagu: 1 },
    hint: 'エノコログサって「犬っころ草」なんだって。犬の 草だ！ ピョンピョン とぶ バッタも すきかも。',
    use: { nuru: 'せなかに ぬりぬり…', haru: 'はなに ぺたり…', kagu: 'はなの 前で ふりふり…', makura: '犬小屋に そっと…', furi: 'ぱらぱら…' },
    say: { A: 'ワン！ワンワン！（大はしゃぎで とびつく）', B: 'ワン！（しっぽ ふりふり）', C: '…ワン。（いちおう しっぽを ふる）', D: 'ワ、ワンッ！！（むりやり しっぽを ふる）' },
    hon: { A: '（あそんで くれるの！？ だいすき！）', B: '（なんか くれた。うれしい）', C: '（おなかが すいてた だけ なんだけどな）', D: '（よく わかんないけど よろこんどこ）' },
    smell: '（犬の はなは 人の 何千倍も きくんだ。わかってくれ）' },
  sensei: { who: 'sensei', name: 'たんにんの 森先生', ail: '月曜日が つらい', tol: 2, key: ['shirotsume', 'shirotsume', 'shirotsume'],
    need: { kanmuri: 3, happy: 3, lucky: 3, kimochi: 2, makura: 1 },
    hint: '先生、しあわせが たりないんだと 思う。クローバーとか…四つ葉 とか…テントウムシも しあわせを はこぶって。',
    use: { nuru: 'おでこに ぬりぬり…', haru: 'おでこに ぺたり…', kagu: 'くんくん…', makura: 'まくらの 下に そっと…', furi: 'あたまに ぱらぱら…' },
    say: { A: '…先生、ちょっと 泣きそうです。ありがとう', B: 'なおった！ 先生 月曜日 だいすき！', C: 'う、うん！ 月曜日…たのしみ だなぁ…', D: '月曜日 さいこーー！！（目が しんでいる）' },
    hon: { A: '（先生に なって よかった）', B: '（あしたも 月曜日だったら どうしよう）', C: '（月曜日は くすりでは なおらない）', D: '（いえに かえりたい）' },
    smell: '（職員室で「におう」って 言われる…）' },
  ane: { who: 'ane', name: '中学生の お姉ちゃん', ail: 'おでこに ニキビ', tol: 4, key: ['dokudami'],
    need: { dokudami: 4, nikibi: 3, nuru: 2, kimochi: -2, mushi: -4 },
    hint: 'ドクダミは むかしから はだに 使われたって。においは すごいけど。おまじないは「そういうの いい」って 言いそう。虫は ぜったい ムリだって。',
    use: { nuru: 'おでこに ぬりぬり…', haru: 'おでこに ぺたり…', kagu: 'くんくん…', makura: 'まくらの 下に…', furi: 'あたまに ぱらぱら…' },
    say: { A: 'え、まって。ちょっと いいかも…？', B: 'あ、ありがと。なおった なおった', C: '…うん。なおった。もう いい？', D: 'なおった！！ だから もう 近よらないで！' },
    hon: { A: '（ドクダミ、あとで しらべよ）', B: '（弟たち、かわいい とこ あるじゃん）', C: '（あした 写真とる 日 なんだけど）', D: '（ニキビより こっちの ほうが はずかしい）' },
    smell: '（あした 学校 いけない におい）' },
  tou: { who: 'tou', name: 'ヒナの お父さん', ail: 'かみの毛が うすい', tol: 3, key: ['sugina', 'onamomi'],
    need: { haeru: 4, shibutoi: 2, furi: 2, hittsuku: 2, dappi: 2, pika: -4 },
    hint: 'スギナは ぬいても ぬいても 生えてくるの。かみの毛も…？ セミの ぬけがらは「生まれかわり」の しるし。あと カタバミは ピカピカに なるから ダメ。',
    use: { nuru: 'あたまに ぬりぬり…', haru: 'あたまに ぺたり…', kagu: 'くんくん…', makura: 'まくらの 下に…', furi: 'あたまに ぱらぱら…' },
    say: { A: '…お父さん、なんだか 生えてきた 気が する', B: 'なおった！ ふっさふさだ！', C: 'お、おう。ふさふさ…だな…？', D: 'ふっさふさだーー！！（かがみを 見ない）' },
    hon: { A: '（気のせいでも うれしい）', B: '（あしたの 朝 かがみを 見るのが こわい）', C: '（きのうと おなじだ）', D: '（ピカピカに なった）' },
    smell: '（会社で なんて 言われるだろう）' },
  baa: { who: 'baa', name: 'だがし屋の おばあちゃん', ail: 'ひざが いたい', tol: 3, key: ['yomogi'],
    need: { mogusa: 3, atataka: 2, haru: 2, kimochi: 2 },
    hint: 'おばあちゃん、むかし ヨモギで 草もちを 作ってたって。おまじないも すきそう。ミカンの 皮を おふろに 入れると ぽかぽか するって。',
    use: { nuru: 'ひざに ぬりぬり…', haru: 'ひざに ぺたり…', kagu: 'くんくん…', makura: 'ざぶとんの 下に…', furi: 'ひざに ぱらぱら…' },
    say: { A: 'あらまあ…ほんとに ぽかぽか するよ', B: 'なおったよ。ほら、うまい棒 おまけね', C: 'あら…あら、なおった かねぇ', D: 'なおった なおった！（ひざが ガクガク）' },
    hon: { A: '（むかしを 思いだすねぇ）', B: '（この子らが 来てくれるのが いちばんの くすり）', C: '（あしたは 雨だね。ひざで わかる）', D: '（ことしで 88さい。たえる）' },
    smell: '（お店に におい うつったら どうしようかね）' },
  souma: { who: 'souma', name: 'ソウマ（じぶん）', ail: 'ころんで ひざを すりむいた', tol: 5, key: ['yomogi', 'oobako'],
    need: { chidome: 3, fumare: 2, haru: 2, kizu: 1 },
    hint: 'ヨモギは 血を とめるって 言い伝えが あるよ。オオバコも。しぶい ものは ギュッと しめるんだって。…でも ほんとは まず 水で あらうの。',
    use: { nuru: 'ひざに ぬりぬり…', haru: 'ひざに ぺたっ', kagu: 'くんくん…', makura: 'まくらの 下に…', furi: 'ひざに ぱらぱら…' },
    say: { A: 'すげー！ いたくない！ おれ てんさい！', B: 'なおった！ もう 走れる！', C: 'な、なおった！ いたくねーし！', D: 'なおったーー！！（なみだめ）' },
    hon: { A: '（こんど ころんだら また これ）', B: '（ちょっと しみる）', C: '（めっちゃ しみる）', D: '（ほんとは めっちゃ いたい）' },
    smell: '（自分の ひざが くさい）',
    after: 'ヒナ「ほんとうは、すりむいたら 水道で あらって、ばんそうこう だよ」' },
  kaa: { who: 'kaa', name: 'モモの お母さん', ail: 'つかれた', tol: 2, key: ['tsuyukusa'],
    need: { kimochi: 3, iromizu: 2, ao: 2, kawaii: 2, makura: 2, kankitsu: 2 },
    hint: 'お母さん、きれいな ものが 見たいって 言ってた。ツユクサの 色水とか、かわいい 花とか…。ミカンの においも すきだって。',
    use: { nuru: 'かたに ぬりぬり…', haru: 'かたに ぺたり…', kagu: 'くんくん…', makura: 'まくらもとに かざる…', furi: 'ぱらぱら…' },
    say: { A: '…きれい。お母さん、げんき 出ちゃった', B: 'なおった！ ありがとう、モモ', C: 'あ、ありがとう。なおった…わよ？', D: 'なおったー！！（洗たく物が ふえた かお）' },
    hon: { A: '（この 色、ずっと とっておきたい）', B: '（ごはん 作る げんきは 出た）', C: '（つかれは とれない。でも かわいい）', D: '（その くすりが ついた 服、だれが あらうの）' },
    smell: '（へやの においが…まどを あけよう）' }
};
const PAT_POOL = ['jii', 'pochi', 'sensei', 'ane', 'tou', 'baa', 'souma', 'kaa'];

const DAYS = [
  { name: '月曜日', place: '川の 土手', theme: 'dote' },
  { name: '火曜日', place: 'はらっぱの 空き地', theme: 'akichi' },
  { name: '水曜日', place: '神社の うら', theme: 'jinja' },
  { name: '木曜日', place: '田んぼの あぜ道', theme: 'aze' }
];

/* 野原でのおしゃべり */
const TALK = {
  souma: ['これ たべれる？', 'あの 家の カキ、うまそう…', 'ぬけがら あつめようぜ', 'バッタ いた！', 'ぜんぶ くすりに なる 気が する', 'のませようぜ！', 'おれ はだしで いける', 'あっち いこうぜ！'],
  hina: ['近くの 草の 名前は わたしが 見るね', 'よその 家の 木の 実は、だまって とったら ダメだよ', '虫は あとで にがそうね', '毒の 草には さわらないで', '図鑑に のってた！', 'ふくろは 10本まで だよ', '先に 2人ぶんの 草を そろえよう'],
  momo: ['おまじないは まかせて', 'ダンゴムシ まるまった！', 'ハチ こわい…', '四つ葉 さがすね', 'クローバー あったら おしえて', 'もう 足 つかれた'],
};

const TITLES = [
  { min: 80, t: '草ぐすり はかせ', d: 'おとなたちが、ほんとうに ちょっと 楽に なった。言い伝えも、ばかに できない。' },
  { min: 60, t: '町の 小さな くすりやさん', d: '半分くらいは 本当に うれしかった みたい。のこり半分は やさしさ。' },
  { min: 40, t: 'おとなに 気を つかわせ隊', d: 'みんな「なおった」と 言った。目は 笑って いなかった。' },
  { min: 0, t: '町じゅうの おとなを 名優に した人たち', d: '全員が 名演技で「なおった」と 言いきった。この町の おとなは、とても やさしい。' }
];

/* 6カ月ごとの 称号（上から じゅんに 見て、さいしょに 当てはまった ものが その期間の 称号）
   p＝その期間の きろく。e(k)＝できごとの 回数、avg＝ほんとに効いた度の へいきん、act＝演技力の へいきん */
const SHOGO = [
  { id: 'meii', t: '町の 名医（ほぼ）', d: 'はなまるを 12回 以上。町の おとなは もう 演技を しなくて いい。', hint: 'はなまるを たくさん', f: (p, e, avg) => p.A >= 12 },
  { id: 'hakase', t: '草ぐすり はかせ', d: 'ほんとうに 効いた度の へいきんが 80 以上。言い伝えを 使いこなした。', hint: '効いた度の へいきんを とても 高く', f: (p, e, avg) => p.deliv >= 8 && avg >= 80 },
  { id: 'kakidoro', t: 'カキどろぼう 未遂の 常習犯', d: 'よその家の おばあちゃんに 3回 以上 おこられた。もう 顔を おぼえられている。', hint: 'よその家で なにかを 3回', f: (p, e) => e('scold') >= 3 },
  { id: 'shibu', t: 'しぶガキ ソムリエ', d: 'しぶガキを 3回 以上 かじった。「この しぶさは 木曜日の 木だな」', hint: 'しぶい ものを なんども', f: (p, e) => e('shibu') >= 3 },
  { id: 'nioi', t: 'においの テロリスト', d: 'くさい くすりを 6回 以上 とどけた。町の 空気を かえた。', hint: 'くさい くすりを たくさん とどける', f: (p, e) => e('stink') >= 6 },
  { id: 'yotsuba', t: '四つ葉 ハンター', d: '四つ葉を 5まい 以上 見つけた。しあわせを 取りすぎ。', hint: '四つ葉を たくさん', f: (p, e) => e('yotsuba') >= 5 },
  { id: 'hachi', t: 'ハチの おともだち（一方的）', d: 'ハチに 5回 以上 おいかけられた。ハチの ほうは そう 思って いない。', hint: 'ハチに なんども', f: (p, e) => e('bee') >= 5 },
  { id: 'fun', t: '犬の ふん マイスター', d: '犬の ふんを 5回 以上 ふんだ。くつの うらが ベテラン。', hint: '野原の 茶色い ものを なんども', f: (p, e) => e('poop') >= 5 },
  { id: 'dango', t: 'ダンゴムシ 大臣', d: 'ダンゴムシを 8ひき 以上 つかまえた（ちゃんと にがした）。', hint: 'まるまる 虫を たくさん', f: (p, e) => e('dango') >= 8 },
  { id: 'mushi', t: '虫とり 名人', d: '虫を 15ぴき 以上 つかまえた。ソウマが 弟子入りを ねがい出た。', hint: '虫を たくさん', f: (p, e) => e('bug') >= 15 },
  { id: 'pochi', t: 'ポチの 主治医', d: 'ポチを 3回 以上 なおした。ポチは しっぽで 診察代を はらう。', hint: 'となりの 犬を なんども', f: (p) => (p.healed.pochi || 0) >= 3 },
  { id: 'getsuyo', t: '森先生の 月曜日 係', d: '森先生を 3回 以上 なおした。月曜日の 朝、先生が 待っている。', hint: '先生を なんども', f: (p) => (p.healed.sensei || 0) >= 3 },
  { id: 'fusa', t: 'ふっさふさ 研究員', d: 'ヒナの お父さんを 3回 以上 なおした。研究は つづく。', hint: 'お父さんの あたまを なんども', f: (p) => (p.healed.tou || 0) >= 3 },
  { id: 'koshi', t: 'じいちゃんの こし 番', d: 'となりの じいちゃんを 3回 以上 なおした。', hint: 'じいちゃんを なんども', f: (p) => (p.healed.jii || 0) >= 3 },
  { id: 'ane', t: 'お姉ちゃんに きらわれ隊', d: '中学生の お姉ちゃんに 3回 以上 めいわくを かけた。もう 目を あわせて くれない。', hint: 'お姉ちゃんに なんども…', f: (p) => (p.meiwaku.ane || 0) >= 3 },
  { id: 'meiyu', t: '町じゅうの おとなを 名優に した人', d: '演技力の へいきんが 70% 以上。この町の おとなは アカデミー賞 級。', hint: 'おとなに 演技を させまくる', f: (p, e, avg, act) => p.deliv >= 8 && act >= 70 },
  { id: 'stop', t: 'ヒナの ストップ係（の 世話を かけた人）', d: '毒の 草で 6回 以上 止められた。ヒナの 声が かれた。', hint: '毒の 草に なんども 近づく', f: (p, e) => e('poison') >= 6 },
  { id: 'oma', t: 'おまじない 信者', d: 'モモの おまじないを 12回 以上 入れた。ちちんぷいぷいが 口ぐせに なった。', hint: 'おまじないを たくさん', f: (p, e) => e('oma') >= 12 },
  { id: 'gori', t: 'ゴリゴリ 職人', d: '石で すりつぶした 回数が 10回 以上。うでが ふとく なった。', hint: 'すりつぶしを たくさん', f: (p, e) => e('grind') >= 10 },
  { id: 'mikan', t: 'ミカンで ごまかし隊', d: 'ミカンを 5回 以上 くすりに 入れた。においは ミカンで けす 主義。', hint: 'あの 実を くすりに たくさん', f: (p, e) => e('mikanuse') >= 5 },
  { id: 'kudasai', t: '「ください」が 言える 子', d: 'よその家で 5回 以上 実を もらった。おばあちゃんの お気に入り。', hint: 'ちゃんと 言って もらう', f: (p, e) => e('given') >= 5 },
  { id: 'meiwaku', t: 'めいわく 大王', d: 'なおした 人より めいわくを かけた 人の ほうが 多い。それでも みんな「なおった」と 言った。', hint: 'なおすより めいわく', f: (p, e, avg, act, h, m) => m >= 8 && m > h },
  { id: 'kusuriya', t: '町の 小さな くすりやさん', d: '効いた度の へいきんが 60 以上。半分くらいは 本当に うれしかった みたい。', hint: '効いた度の へいきんを 高く', f: (p, e, avg) => p.deliv >= 6 && avg >= 60 },
  { id: 'yasashisa', t: 'おとなの やさしさに ささえられた人', d: '効いた度の へいきんが 30 未満。みんな やさしかった。', hint: '…効かない くすりを たくさん', f: (p, e, avg) => p.deliv >= 6 && avg < 30 },
  { id: 'kusamushiri', t: '草むしり ボランティア', d: '草を 150本 以上 とった。町内会から お礼状が とどいた。', hint: '草を たくさん とる', f: (p, e) => e('weeds') >= 150 },
  { id: 'hittsuku', t: 'ひっつき虫 まみれ', d: 'オナモミを 10こ 以上 とった。服が もう オナモミ。', hint: 'ひっつく 草を たくさん', f: (p, e) => e('onamomi') >= 10 },
  { id: 'kinkin', t: 'まいにち 自由研究', d: '1期間に 20回 以上 はっぴょう会を した。自由研究が 本業に なった。', hint: 'はっぴょう会を とても たくさん', f: (p) => p.plays >= 20 },
  { id: 'kaikin', t: 'なつやすみ 皆勤賞', d: '1期間に 8回 以上 はっぴょう会を した。', hint: 'はっぴょう会を たくさん', f: (p) => p.plays >= 8 },
  { id: 'dorobo', t: 'こっそり 名人（あとで あやまった）', d: 'よその家の 実を 見つからずに 6こ 以上 とった。ヒナが ぜんぶ あやまりに いった。', hint: '見つからずに…', f: (p, e) => e('steal') >= 6 },
  { id: 'minarai', t: '見習い 草ぐすり師', d: 'はっぴょう会を やりとげた。ここから はじまる。', hint: 'はっぴょう会を 1回 やる', f: (p) => p.plays >= 1 || p.deliv >= 1 }
];
