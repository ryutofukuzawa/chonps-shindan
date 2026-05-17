import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Heart, Clock, Sparkles, ChevronRight, ChevronLeft, RotateCcw, Download,
  TrendingDown, TrendingUp, AlertTriangle, CheckCircle2, Star, Camera, MessageCircle,
} from 'lucide-react';

// =====================================
// ブランドカラー（CHONPS）
// =====================================
const C = {
  primary: '#E85A7F',
  primaryDark: '#C13D63',
  primarySoft: '#FFB6C8',
  primaryBg: '#FFF0F3',
  primaryBgDeep: '#FFE3EB',
  accent: '#7AC4A5',
  accentBg: '#E8F5EE',
  text: '#3D3D3D',
  textMid: '#6B6B6B',
  textLight: '#999999',
  border: '#E5E5E5',
  gray: '#F7F7F7',
  warn: '#F57C00',
  warnBg: '#FFF6E5',
  danger: '#E53935',
  dangerBg: '#FFEBEE',
  white: '#FFFFFF',
};

// =====================================
// Stage 1: ダイエット失敗パターン診断（5問）
// tag: STRESS / REBOUND / INFO / BUSY
// =====================================
const QUESTIONS = [
  {
    id: 'q1',
    icon: <Heart size={22} />,
    question: '最近「痩せたい」と強く思った"きっかけ"は？',
    sub: '一番近いものを選んでください',
    options: [
      { label: '鏡や写真を見て自分の体型にショックを受けた', tag: 'STRESS' },
      { label: '健康診断や体重計の数値が悪化した', tag: 'INFO' },
      { label: 'またリバウンドしてしまい、自分に絶望した', tag: 'REBOUND' },
      { label: '仕事や家事で疲れすぎて、自分のケアが後回しになっていた', tag: 'BUSY' },
    ],
  },
  {
    id: 'q2',
    icon: <AlertTriangle size={22} />,
    question: 'つい食べすぎてしまう"一番の引き金"はどれ？',
    sub: '正直に',
    options: [
      { label: '仕事・家庭・人間関係のストレス', tag: 'STRESS' },
      { label: '我慢の反動で爆発してドカ食い', tag: 'REBOUND' },
      { label: '"何が適量"か分からず気づくと食べすぎ', tag: 'INFO' },
      { label: '忙しくてコンビニや外食に頼りがち', tag: 'BUSY' },
    ],
  },
  {
    id: 'q3',
    icon: <Clock size={22} />,
    question: 'これまでのダイエット、何が一番"続かなかった"？',
    sub: '思い出してみてください',
    options: [
      { label: '感情で食べるクセが直らなかった', tag: 'STRESS' },
      { label: '我慢が限界に来てリバウンドした', tag: 'REBOUND' },
      { label: '情報が多すぎて何が正解か分からなかった', tag: 'INFO' },
      { label: '続ける時間も気力もなかった', tag: 'BUSY' },
    ],
  },
  {
    id: 'q4',
    icon: <Sparkles size={22} />,
    question: 'もし"あなた専属の味方"を一人だけ持てるなら、どんな人？',
    sub: '直感で',
    options: [
      { label: '私の感情に寄り添ってくれる人', tag: 'STRESS' },
      { label: '"今日はこれでOK"とジャッジしてくれる人', tag: 'REBOUND' },
      { label: '私の体質に合った"正解"を教えてくれる人', tag: 'INFO' },
      { label: '考える手間を全部肩代わりしてくれる人', tag: 'BUSY' },
    ],
  },
  {
    id: 'q5',
    icon: <TrendingDown size={22} />,
    question: '6ヶ月後、どんな自分になっていたい？',
    sub: '一番ピンときたものを',
    options: [
      { label: '食事のたびに罪悪感を感じない自分', tag: 'STRESS' },
      { label: 'リバウンドゼロで自然に痩せている自分', tag: 'REBOUND' },
      { label: '健康診断の数値も体重も両方改善している自分', tag: 'INFO' },
      { label: '忙しさは変わらないのに、ちゃんと痩せている自分', tag: 'BUSY' },
    ],
  },
];

// =====================================
// 性格診断（2問 → 4タイプ）
// 軸1: S=Solo（一人派）/ T=Together（伴走派）
// 軸2: P=Plan（計画派）/ F=Feel（感覚派）
// =====================================
const PERSONALITY_QUESTIONS = [
  {
    id: 'p1',
    question: 'やる気が続くのはどっち？',
    options: [
      { label: '一人でコツコツ進めるほうが集中できる', axis: 'S' },
      { label: '誰かに見てもらえると頑張れる', axis: 'T' },
    ],
  },
  {
    id: 'p2',
    question: '自分の傾向に近いのは？',
    options: [
      { label: '計画を立てて、きっちり進めたい', axis: 'P' },
      { label: '直感や気分で動きながら調整したい', axis: 'F' },
    ],
  },
];

const PERSONALITY_TYPES = {
  SP: {
    name: 'ストイック計画派',
    emoji: '📒',
    desc: '計画を立て、一人で黙々と頑張れるタイプ。ただし"正解"を一人で探そうとして、情報の海で迷子になりがち。',
    chonpsHook: '専属管理栄養士があなたの計画を客観的にチューニング。「何が正解か」を毎日教えてくれる味方がいれば、迷う時間がそのまま結果に変わります。',
  },
  SF: {
    name: 'マイペース直感派',
    emoji: '🌿',
    desc: '自分のペースを大事にする自由派。一方で気分の波で食事がブレやすく、客観的な"基準点"がないと続きにくい。',
    chonpsHook: '管理栄養士があなたの自由を奪わずに「方向だけ示す」スタイル。LINEで写真を送るだけで、ペースは保ったまま結果が出ます。',
  },
  TP: {
    name: '伴走計画派',
    emoji: '🤝',
    desc: '誰かに見てもらいながら計画的に進めたいタイプ。コーチがつくとパフォーマンスが爆発する。',
    chonpsHook: '管理栄養士のマンツーマン伴走はあなたに最も適性が高い形式。週単位での計画と振り返りで、結果が出るスピードが段違いです。',
  },
  TF: {
    name: '共感伴走派',
    emoji: '💗',
    desc: '感情に寄り添ってもらえると頑張れるタイプ。一人で抱え込むと感情で食べるパターンに陥りやすい。',
    chonpsHook: '管理栄養士は「責めない」「寄り添う」伴走スタイル。あなたが感情に飲まれそうな時の駆け込み相手として機能します。',
  },
};

// =====================================
// 過去に試したダイエット（複数選択）
// =====================================
const PAST_DIETS = [
  { id: 'lowcarb', icon: '🍚', label: '糖質制限' },
  { id: 'fasting', icon: '⏰', label: 'ファスティング/16時間断食' },
  { id: 'calorie', icon: '🔢', label: 'カロリー制限/レコーディング' },
  { id: 'gym', icon: '🏋️', label: 'ジム・パーソナルトレーニング' },
  { id: 'protein', icon: '🥤', label: 'プロテイン/置き換え' },
  { id: 'app', icon: '📱', label: 'あすけん等のアプリ管理' },
  { id: 'singlefood', icon: '🍌', label: '〇〇だけダイエット(バナナ/卵等)' },
  { id: 'supplement', icon: '💊', label: '痩せるサプリ/お茶' },
  { id: 'yoga', icon: '🧘‍♀️', label: 'ヨガ/ピラティス' },
  { id: 'esthe', icon: '✨', label: 'エステ/痩身機械' },
  { id: 'rmr', icon: '📚', label: '本やSNSの情報を独学' },
  { id: 'nothing', icon: '🌀', label: 'まだほとんど何もしていない' },
];

// =====================================
// 食生活の悩み（複数選択）
// =====================================
const EATING_HABITS = [
  { id: 'night', label: '夜遅くに食べてしまう' },
  { id: 'snack', label: '間食・お菓子がやめられない' },
  { id: 'fast', label: '早食い・ながら食い' },
  { id: 'conveni', label: 'コンビニ・外食が多い' },
  { id: 'alcohol', label: 'お酒の量が多い' },
  { id: 'skipbreak', label: '朝食を抜きがち' },
  { id: 'irregular', label: '食事の時間がバラバラ' },
  { id: 'stresseat', label: 'ストレスで食べてしまう' },
  { id: 'nocooking', label: '一人だと自炊が続かない' },
  { id: 'pfc', label: 'PFCバランスが分からない' },
  { id: 'overeat', label: '満腹まで食べないと満足できない' },
  { id: 'sweet', label: '甘いものへの欲求が強い' },
];

// =====================================
// 痩せたい理由（プリセット）
// =====================================
const MOTIVATIONS = [
  { id: 'mirror', icon: '🪞', label: '鏡や写真の自分にOKを出したい' },
  { id: 'health', icon: '🩺', label: '健康診断の数値を改善したい' },
  { id: 'clothes', icon: '👗', label: '服を選ぶ楽しみを取り戻したい' },
  { id: 'event', icon: '💍', label: '結婚式・同窓会・行事に間に合わせたい' },
  { id: 'photo', icon: '📷', label: '写真に堂々と写りたい' },
  { id: 'family', icon: '👨‍👩‍👧', label: '家族のためにも健康でいたい' },
  { id: 'confidence', icon: '✨', label: '自分に自信を取り戻したい' },
  { id: 'rebound', icon: '🔄', label: 'もうリバウンドしたくない' },
];

// =====================================
// 失敗パターン4タイプ（最重要データ）
// =====================================
const TYPES = {
  STRESS: {
    id: 'STRESS',
    emoji: '🍫',
    name: 'ストレス食い型',
    catchphrase: 'あなたの失敗は"意志"ではなく"心"が原因です',
    bgGradient: 'linear-gradient(135deg, #E85A7F 0%, #FF8FA5 100%)',
    accentColor: '#E85A7F',
    summary:
      'あなたは食事を「燃料」ではなく「感情のリリーフ」として使っているタイプ。仕事や家庭でストレスを感じた瞬間、無意識に手が伸びる。これは"意志が弱いから"ではなく、脳が学習した自動反応です。',
    rootCauses: [
      {
        title: '意志力では戦えない相手と戦っている',
        body: 'ストレスホルモン(コルチゾール)は食欲を直接押し上げます。「我慢」で対抗するのは生理的に不可能。これを一人で克服した人はほとんどいません。',
      },
      {
        title: '"なぜ食べたか"を客観視できる人がいない',
        body: '感情食いは、本人にとっては「ふつうの食事」に見えます。第三者が冷静に行動パターンを言語化してくれない限り、自分では気づけません。',
      },
      {
        title: '"食べてしまった自分"を責める悪循環',
        body: '罪悪感がまたストレスになり、次のドカ食いの引き金になる。この負のループは、寄り添ってくれる伴走者がいないと断ち切れません。',
      },
    ],
    chonpsFitReasons: [
      'LINEで食事写真を送るだけ。「食べた瞬間」に管理栄養士の目が入るから、感情食いの引き金を一緒に発見できます',
      '"責めない"カウンセリングが特徴。罪悪感ループを断ち切る伴走スタイルです',
      '制限ゼロのコンセプト。「食べてはいけない」の苦痛がないので、ストレス食いの根本原因が減ります',
    ],
    pastDietsComment:
      '今まで試したダイエットが続かなかったのは当然です。糖質制限もカロリー制限も、ストレスがある限り意志力を消耗し続け、必ず限界が来ます。あなたに必要なのは「制限の強化」ではなく「心の伴走者」です。',
  },
  REBOUND: {
    id: 'REBOUND',
    emoji: '🎢',
    name: '制限・反動型',
    catchphrase: 'あなたの失敗は"頑張りすぎ"が原因です',
    bgGradient: 'linear-gradient(135deg, #E85A7F 0%, #FF8FA5 100%)',
    accentColor: '#E85A7F',
    summary:
      'あなたは「やるからには本気で」と極端に制限し、その反動で爆発してリバウンドする──このサイクルを何度も繰り返しているタイプ。問題は意志ではなく、適量の"見立て"を一人で抱え込んでいることです。',
    rootCauses: [
      {
        title: '"適量"の基準が体感ではなく自己流',
        body: '人によって基礎代謝も生活活動量も違います。一人だと「もっと減らさなきゃ」と過剰制限に走り、結果リバウンド。客観的に"今日のあなたの適量"を判定できる人が必要です。',
      },
      {
        title: '"〇〇制限"系は短期しか持たない',
        body: '糖質ゼロや断食は短期では落ちますが、生涯続けることは不可能。「制限を解いた瞬間にリバウンド」が起きる構造的問題です。',
      },
      {
        title: '"自分を信じられなくなっている"',
        body: '何度もリバウンドした人ほど「どうせまた失敗する」という思い込みが強くなる。これを覆すには、第三者が"今のあなたは大丈夫"と毎日伝え続ける伴走が必要です。',
      },
    ],
    chonpsFitReasons: [
      '「制限しないダイエット」がコンセプト。リバウンドを構造的に起こさない設計です',
      '管理栄養士があなたの"今日の適量"を毎日ジャッジ。我慢の幅を最小化するから、反動が起きません',
      '6ヶ月の伴走で"続けられる食習慣"を体に染み込ませる。終わった後もリバウンドしません',
    ],
    pastDietsComment:
      '糖質制限・ファスティング・〇〇だけダイエット──どれもリバウンドしたのは"あなたの根性"の問題ではなく、設計の問題です。制限の強い手法ほど、終わった瞬間にリバウンドが確定する仕組みになっています。',
  },
  INFO: {
    id: 'INFO',
    emoji: '📚',
    name: '知識迷子型',
    catchphrase: 'あなたの失敗は"情報の多さ"が原因です',
    bgGradient: 'linear-gradient(135deg, #E85A7F 0%, #FF8FA5 100%)',
    accentColor: '#E85A7F',
    summary:
      '糖質制限、16時間断食、PFC管理、腸活、ファスティング...色々試して詳しくなったのに痩せない、というタイプ。問題は知識不足ではなく、"あなたに合う正解"を選別してくれる人がいないことです。',
    rootCauses: [
      {
        title: 'SNSの情報は"万人向け"で、あなた向けではない',
        body: '体質・年齢・生活リズム・既往歴──同じ食事法でも結果は人によって真逆。「みんなに効く方法」を探している限り、迷路から出られません。',
      },
      {
        title: '"組み合わせの罠"にハマっている',
        body: '良いと聞いた手法を全部足し算すると、栄養が偏って逆効果になることが多いです。引き算と整理が必要ですが、これは管理栄養士の専門領域です。',
      },
      {
        title: '"知っているけどできない"を放置している',
        body: '頭の知識と日々の実行は別物。実行を伴走する仕組みがないと、知識はただの読書で終わります。',
      },
    ],
    chonpsFitReasons: [
      '管理栄養士があなたの体質・生活・既往歴を見て"あなた専用の正解"だけを提示。情報の取捨選択から解放されます',
      'LINEで毎日の食事をフィードバック。「知っている」から「できている」に変わります',
      '科学的根拠ベース。SNSの流行ではなく、栄養学のプロが組み立てる食事だから、ブレません',
    ],
    pastDietsComment:
      'あれだけ勉強して試したのに痩せなかったのは、あなたが愚かだからではありません。情報が多すぎて"あなた専用の正解"が選別できなくなっているだけ。プロに任せれば、迷う時間がそのまま結果に変わります。',
  },
  BUSY: {
    id: 'BUSY',
    emoji: '⏰',
    name: '忙しすぎ型',
    catchphrase: 'あなたの失敗は"時間がない"のせいです',
    bgGradient: 'linear-gradient(135deg, #E85A7F 0%, #FF8FA5 100%)',
    accentColor: '#E85A7F',
    summary:
      '仕事と家事に追われ、自分の食事を考える余裕がないタイプ。コンビニ・外食・適当──そして「またやってしまった」と自己嫌悪。問題は時間管理ではなく、"食事を考える役割"を一人で背負っていることです。',
    rootCauses: [
      {
        title: '"何を食べるか"を毎日決める脳の容量がない',
        body: '判断疲れ(意思決定疲労)で、結局コンビニや外食を選んでしまうのは脳の自然な反応。時間より先に"考える余白"が枯渇しています。',
      },
      {
        title: '"自炊しなきゃ痩せない"という思い込み',
        body: 'CHONPSの顧客の多くも自炊ゼロから痩せています。「外食・コンビニでどう選ぶか」をプロがコーチングすれば、料理せずに結果は出ます。',
      },
      {
        title: '"自分の優先順位が最後"になっている',
        body: '誰かに「あなたの食事、ちゃんと管理しますね」と肩代わりされないと、自分のための時間を確保できない。これは性格ではなく、立場の問題です。',
      },
    ],
    chonpsFitReasons: [
      '食事写真をLINEに送るだけ。1日2秒。忙しいあなたのために設計された手間ゼロのサービスです',
      'コンビニ・外食・出張先の食事もOK。自炊不要で結果が出る指導内容です',
      '"何を食べるか"を考える役割を管理栄養士に丸投げできるから、脳の容量が他のことに使えます',
    ],
    pastDietsComment:
      '忙しいあなたが「自炊して計量して記録して」のダイエットで続かなかったのは、あなたの怠慢ではなく、サービス側の設計ミスです。あなたに必要なのは"手間ゼロで結果が出る仕組み"です。',
  },
};

// =====================================
// 計算ロジック
// =====================================
function calcTypeFromAnswers(answers) {
  const counts = { STRESS: 0, REBOUND: 0, INFO: 0, BUSY: 0 };
  answers.forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1; });
  let topTag = 'STRESS';
  let topCount = -1;
  Object.entries(counts).forEach(([k, v]) => {
    if (v > topCount) { topCount = v; topTag = k; }
  });
  return TYPES[topTag];
}

function calcPersonality(answers) {
  const counts = { S: 0, T: 0, P: 0, F: 0 };
  answers.forEach((a) => { counts[a] = (counts[a] || 0) + 1; });
  const st = counts.S >= counts.T ? 'S' : 'T';
  const pf = counts.P >= counts.F ? 'P' : 'F';
  return PERSONALITY_TYPES[st + pf];
}

// 体重シミュレーション
// このまま: 微増 + リバウンド傾向 0.3kg/月
// CHONPS: 目標まで滑らかな減量カーブ(現実的な-0.7~-1.2kg/月、最大3kgまで)
function simulateMonths(currentW, targetW, monthsCount, typeId) {
  const months = Math.max(1, Math.min(24, monthsCount));
  const totalDrop = Math.max(0, currentW - targetW);
  // CHONPS: 線形だが最初の月にやや多め、後半は緩やかな曲線
  const chonpsSeries = [];
  const noneSeries = [];
  // このまま放置の月別変化
  // type別: ストレス食い・忙しすぎは増えやすい/制限反動はゼロサム/知識迷子は微増
  const monthlyGain = {
    STRESS: 0.4,
    REBOUND: 0.5,
    INFO: 0.2,
    BUSY: 0.35,
  }[typeId] ?? 0.3;
  for (let m = 0; m <= months; m++) {
    // CHONPSカーブ: -(1 - exp(-m/k)) を totalDrop に合わせる
    const k = months / 1.4;
    const chonpsDrop = totalDrop * (1 - Math.exp(-m / k));
    chonpsSeries.push(Number((currentW - chonpsDrop).toFixed(1)));
    // 放置: 月monthlyGainずつ増加
    noneSeries.push(Number((currentW + monthlyGain * m).toFixed(1)));
  }
  return { chonpsSeries, noneSeries };
}

// =====================================
// メインコンポーネント
// =====================================
export default function ChonpsDietDiagnosis() {
  const [stage, setStage] = useState('start');

  const [basicStep, setBasicStep] = useState(0);
  const [basicAnswers, setBasicAnswers] = useState([]);

  const [personalityStep, setPersonalityStep] = useState(0);
  const [personalityAnswers, setPersonalityAnswers] = useState([]);

  const [pastDiets, setPastDiets] = useState([]);
  const [eatingHabits, setEatingHabits] = useState([]);

  const [currentWeight, setCurrentWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [periodMonths, setPeriodMonths] = useState(6);

  const [motivations, setMotivations] = useState([]);
  const [motivationFree, setMotivationFree] = useState('');

  const resultRef = useRef(null);

  // 計算結果
  const type = useMemo(
    () => (basicAnswers.length > 0 ? calcTypeFromAnswers(basicAnswers) : null),
    [basicAnswers]
  );
  const personality = useMemo(
    () => (personalityAnswers.length > 0 ? calcPersonality(personalityAnswers) : null),
    [personalityAnswers]
  );

  // === ハンドラ ===
  const handleBasicAnswer = (tag) => {
    const newAnswers = [...basicAnswers, tag];
    setBasicAnswers(newAnswers);
    if (basicStep < QUESTIONS.length - 1) setBasicStep(basicStep + 1);
    else setStage('personality');
  };

  const handleBasicBack = () => {
    if (basicStep > 0) {
      setBasicAnswers(basicAnswers.slice(0, -1));
      setBasicStep(basicStep - 1);
    }
  };

  const handlePersonalityAnswer = (axis) => {
    const newAnswers = [...personalityAnswers, axis];
    setPersonalityAnswers(newAnswers);
    if (personalityStep < PERSONALITY_QUESTIONS.length - 1) {
      setPersonalityStep(personalityStep + 1);
    } else {
      setStage('pastdiets');
    }
  };

  const togglePastDiet = (id) =>
    setPastDiets((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleHabit = (id) =>
    setEatingHabits((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleMotivation = (id) =>
    setMotivations((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const handleRestart = () => {
    setStage('start');
    setBasicStep(0);
    setBasicAnswers([]);
    setPersonalityStep(0);
    setPersonalityAnswers([]);
    setPastDiets([]);
    setEatingHabits([]);
    setCurrentWeight('');
    setTargetWeight('');
    setPeriodMonths(6);
    setMotivations([]);
    setMotivationFree('');
  };

  const handleSaveImage = async () => {
    if (!resultRef.current) return;
    try {
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      const canvas = await window.html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `CHONPS_ダイエット失敗パターン診断_${type?.name || ''}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('画像保存に失敗しました。スクリーンショットでも保存できます。');
    }
  };

  const stageProgress = {
    start: 0, basic: 14, personality: 28, pastdiets: 42,
    habits: 56, goal: 70, motivation: 85, result: 100,
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${C.primaryBg} 0%, #FFFFFF 50%, ${C.accentBg} 100%)`,
      padding: '20px 16px',
      fontFamily: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif',
      color: C.text,
    }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        <div style={{
          textAlign: 'center',
          color: C.primary,
          fontSize: '13px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
          marginBottom: '16px',
        }}>
          🍽 CHONPS ダイエット失敗パターン診断
        </div>

        {stage !== 'start' && stage !== 'result' && (
          <ProgressIndicator stage={stage} stageProgress={stageProgress} />
        )}

        {/* ===== スタート画面 ===== */}
        {stage === 'start' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px 28px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '56px', marginBottom: '12px' }}>🍽✨</div>
            <h1 style={{
              fontSize: '26px',
              fontWeight: 'bold',
              color: C.text,
              margin: '0 0 12px 0',
              lineHeight: 1.4,
            }}>
              あなたのダイエットが<br />
              <span style={{ color: C.primary }}>続かない本当の理由</span>を<br />
              3分で診断します
            </h1>
            <p style={{
              color: C.textMid,
              fontSize: '14px',
              lineHeight: 1.8,
              margin: '0 0 28px 0',
            }}>
              何度ダイエットしても続かないのは<br />
              「意志が弱いから」ではありません。<br />
              <strong style={{ color: C.text }}>あなたの失敗には"型"があります。</strong>
            </p>

            <div style={{
              background: C.primaryBg,
              borderRadius: '14px',
              padding: '18px',
              marginBottom: '28px',
              textAlign: 'left',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: C.primary, marginBottom: '10px' }}>
                ✦ 診断で分かること
              </div>
              <ul style={{ margin: 0, paddingLeft: '20px', color: C.text, fontSize: '13px', lineHeight: 1.9 }}>
                <li>あなたのダイエット失敗パターン（4タイプ）</li>
                <li>なぜ自己流では絶対に続かないのか</li>
                <li>あなたの性格タイプ（4タイプ）</li>
                <li>「このまま」vs「プロに任せる」の体重シミュレーション</li>
                <li>あなたに必要な解決策</li>
              </ul>
            </div>

            <button
              onClick={() => setStage('basic')}
              style={{
                background: C.primary,
                color: 'white',
                border: 'none',
                padding: '16px 40px',
                borderRadius: '30px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: `0 4px 14px ${C.primary}66`,
              }}
            >
              診断をはじめる <ChevronRight size={20} />
            </button>

            <div style={{ fontSize: '11px', color: C.textLight, marginTop: '16px' }}>
              所要時間 約3分 / 全7ステップ
            </div>
          </div>
        )}

        {/* ===== Stage 1: 失敗パターン診断 ===== */}
        {stage === 'basic' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="🍽" label="ステップ1：ダイエット失敗パターン診断" />
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: C.primaryBg,
              color: C.primary,
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              marginBottom: '12px',
            }}>
              {QUESTIONS[basicStep].icon}
              Q{basicStep + 1} / {QUESTIONS.length}
            </div>
            <DotIndicator current={basicStep} total={QUESTIONS.length} />
            <h2 style={{
              fontSize: '21px',
              fontWeight: 'bold',
              color: C.text,
              margin: '0 0 8px 0',
              lineHeight: 1.5,
            }}>
              {QUESTIONS[basicStep].question}
            </h2>
            <p style={{ color: C.textLight, fontSize: '13px', margin: '0 0 24px 0' }}>
              {QUESTIONS[basicStep].sub}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {QUESTIONS[basicStep].options.map((option, idx) => (
                <OptionButton key={idx} onClick={() => handleBasicAnswer(option.tag)}>
                  {option.label}
                </OptionButton>
              ))}
            </div>
            {basicStep > 0 && <BackButton onClick={handleBasicBack} />}
          </div>
        )}

        {/* ===== Stage 2: 性格診断 ===== */}
        {stage === 'personality' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="🧠" label="ステップ2：性格タイプ診断" />
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: C.primaryBg,
              color: C.primary,
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              marginBottom: '12px',
            }}>
              <Sparkles size={14} />
              Q{personalityStep + 1} / {PERSONALITY_QUESTIONS.length}
            </div>
            <DotIndicator current={personalityStep} total={PERSONALITY_QUESTIONS.length} />
            <h2 style={{
              fontSize: '21px',
              fontWeight: 'bold',
              color: C.text,
              margin: '0 0 24px 0',
              lineHeight: 1.5,
            }}>
              {PERSONALITY_QUESTIONS[personalityStep].question}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {PERSONALITY_QUESTIONS[personalityStep].options.map((option, idx) => (
                <OptionButton key={idx} onClick={() => handlePersonalityAnswer(option.axis)}>
                  {option.label}
                </OptionButton>
              ))}
            </div>
          </div>
        )}

        {/* ===== Stage 3: 過去に試したダイエット ===== */}
        {stage === 'pastdiets' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="📜" label="ステップ3：これまでのダイエット歴" />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: C.text, margin: '0 0 8px 0', lineHeight: 1.5 }}>
              これまでに試したダイエットは？
            </h2>
            <p style={{ color: C.textLight, fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK・思い出せるものをタップ
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px', marginBottom: '20px' }}>
              {PAST_DIETS.map((d) => {
                const sel = pastDiets.includes(d.id);
                return (
                  <button
                    key={d.id}
                    onClick={() => togglePastDiet(d.id)}
                    style={{
                      background: sel ? C.primaryBg : C.gray,
                      border: `2px solid ${sel ? C.primary : 'transparent'}`,
                      borderRadius: '10px',
                      padding: '12px 10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{d.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: C.text, flex: 1, lineHeight: 1.3 }}>
                      {d.label}
                    </span>
                    {sel && <span style={{ color: C.primary, fontSize: '14px' }}>✓</span>}
                  </button>
                );
              })}
            </div>

            <NextButton onClick={() => setStage('habits')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 4: 食生活の悩み ===== */}
        {stage === 'habits' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="🥢" label="ステップ4：いまの食生活の悩み" />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: C.text, margin: '0 0 8px 0', lineHeight: 1.5 }}>
              いま、食生活でつまづいていることは？
            </h2>
            <p style={{ color: C.textLight, fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK・該当するものをタップ
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px', marginBottom: '20px' }}>
              {EATING_HABITS.map((h) => {
                const sel = eatingHabits.includes(h.id);
                return (
                  <button
                    key={h.id}
                    onClick={() => toggleHabit(h.id)}
                    style={{
                      background: sel ? C.primaryBg : C.gray,
                      border: `2px solid ${sel ? C.primary : 'transparent'}`,
                      borderRadius: '10px',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                    }}
                  >
                    <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: C.text, lineHeight: 1.4 }}>
                      {h.label}
                      {sel && <span style={{ color: C.primary, marginLeft: '6px' }}>✓</span>}
                    </span>
                  </button>
                );
              })}
            </div>

            <NextButton onClick={() => setStage('goal')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 5: 目標 ===== */}
        {stage === 'goal' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="🎯" label="ステップ5：あなたの目標" />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: C.text, margin: '0 0 8px 0', lineHeight: 1.5 }}>
              現在と目標の体重を教えてください
            </h2>
            <p style={{ color: C.textLight, fontSize: '13px', margin: '0 0 20px 0' }}>
              シミュレーションに使います・正確でなくてもOK
            </p>

            <NumberField
              label="🏠 現在の体重(kg)"
              value={currentWeight}
              onChange={setCurrentWeight}
              placeholder="例：62"
            />
            <NumberField
              label="🎯 目標の体重(kg)"
              value={targetWeight}
              onChange={setTargetWeight}
              placeholder="例：55"
            />

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px' }}>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: C.text }}>
                  ⏰ 達成したい期間
                </span>
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[3, 6, 9, 12].map((m) => (
                  <button
                    key={m}
                    onClick={() => setPeriodMonths(m)}
                    style={{
                      flex: 1,
                      minWidth: '70px',
                      padding: '12px',
                      borderRadius: '10px',
                      border: `2px solid ${periodMonths === m ? C.primary : C.border}`,
                      background: periodMonths === m ? C.primaryBg : 'white',
                      color: periodMonths === m ? C.primary : C.text,
                      fontWeight: 'bold',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {m}ヶ月
                  </button>
                ))}
              </div>
            </div>

            <NextButton onClick={() => setStage('motivation')} label="次へ進む" />
          </div>
        )}

        {/* ===== Stage 6: 痩せたい理由 ===== */}
        {stage === 'motivation' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px 24px',
            boxShadow: `0 8px 30px ${C.primary}1A`,
          }}>
            <StageLabel icon="💭" label="ステップ6：あなたが痩せたい理由" />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: C.text, margin: '0 0 8px 0', lineHeight: 1.5 }}>
              "なぜ"痩せたいですか？
            </h2>
            <p style={{ color: C.textLight, fontSize: '13px', margin: '0 0 20px 0' }}>
              複数選択OK・本心で
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '8px', marginBottom: '16px' }}>
              {MOTIVATIONS.map((m) => {
                const sel = motivations.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMotivation(m.id)}
                    style={{
                      background: sel ? C.primaryBg : C.gray,
                      border: `2px solid ${sel ? C.primary : 'transparent'}`,
                      borderRadius: '10px',
                      padding: '12px 10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span style={{ fontSize: '20px' }}>{m.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: C.text, flex: 1, lineHeight: 1.3 }}>
                      {m.label}
                    </span>
                    {sel && <span style={{ color: C.primary, fontSize: '14px' }}>✓</span>}
                  </button>
                );
              })}
            </div>

            <TextAreaField
              label="✏️ もっと具体的にあれば（任意）"
              sub="自分の言葉で書くほど、結果ページがあなた仕様になります"
              value={motivationFree}
              onChange={setMotivationFree}
              placeholder="例：娘の結婚式が9月にあって、ドレスを綺麗に着たい"
            />

            <NextButton onClick={() => setStage('result')} label="診断結果を見る ✨" />
          </div>
        )}

        {/* ===== 結果画面 ===== */}
        {stage === 'result' && type && (
          <ResultView
            resultRef={resultRef}
            type={type}
            personality={personality}
            pastDiets={pastDiets}
            eatingHabits={eatingHabits}
            currentWeight={currentWeight}
            targetWeight={targetWeight}
            periodMonths={periodMonths}
            motivations={motivations}
            motivationFree={motivationFree}
            onRestart={handleRestart}
            onSaveImage={handleSaveImage}
          />
        )}
      </div>
    </div>
  );
}

// =====================================
// 結果ビュー
// =====================================
function ResultView({
  resultRef, type, personality, pastDiets, eatingHabits,
  currentWeight, targetWeight, periodMonths, motivations, motivationFree,
  onRestart, onSaveImage,
}) {
  const cw = Number(currentWeight) || 0;
  const tw = Number(targetWeight) || 0;
  const hasWeight = cw > 0 && tw > 0 && tw < cw;

  const sim = useMemo(
    () => hasWeight ? simulateMonths(cw, tw, periodMonths, type.id) : null,
    [cw, tw, periodMonths, type.id, hasWeight]
  );

  const selectedDiets = PAST_DIETS.filter((d) => pastDiets.includes(d.id));
  const selectedHabits = EATING_HABITS.filter((h) => eatingHabits.includes(h.id));
  const selectedMotivations = MOTIVATIONS.filter((m) => motivations.includes(m.id));

  return (
    <>
      <div ref={resultRef} style={{
        background: 'white',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: `0 8px 30px ${C.primary}26`,
        marginBottom: '20px',
      }}>
        {/* ヘッダー */}
        <div style={{
          background: type.bgGradient,
          padding: '36px 24px 32px',
          color: 'white',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', opacity: 0.95, marginBottom: '6px', letterSpacing: '0.05em' }}>
            あなたのダイエット失敗パターンは
          </div>
          <div style={{ fontSize: '64px', marginBottom: '4px', lineHeight: 1 }}>{type.emoji}</div>
          <h2 style={{ fontSize: '30px', fontWeight: 'bold', margin: '0 0 12px 0' }}>
            {type.name}
          </h2>
          <p style={{
            fontSize: '15px',
            opacity: 0.98,
            margin: 0,
            lineHeight: 1.6,
            fontWeight: 'bold',
          }}>
            {type.catchphrase}
          </p>
        </div>

        <div style={{ padding: '28px 22px' }}>
          {/* タイプサマリー */}
          <ResultSection title="📖 あなたのタイプ解説">
            <div style={{
              background: C.primaryBg,
              borderRadius: '12px',
              padding: '20px',
              borderLeft: `4px solid ${C.primary}`,
              fontSize: '14px',
              color: C.text,
              lineHeight: 1.8,
            }}>
              {type.summary}
            </div>
          </ResultSection>

          {/* 失敗の3つの構造的原因 */}
          <ResultSection title="🔍 自己流で失敗する3つの構造的な原因">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {type.rootCauses.map((rc, i) => (
                <div key={i} style={{
                  background: 'white',
                  border: `2px solid ${C.primaryBgDeep}`,
                  borderRadius: '12px',
                  padding: '16px',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '8px',
                  }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: C.primary,
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      flexShrink: 0,
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: C.text, lineHeight: 1.4 }}>
                      {rc.title}
                    </div>
                  </div>
                  <div style={{ fontSize: '13px', color: C.textMid, lineHeight: 1.8, paddingLeft: '38px' }}>
                    {rc.body}
                  </div>
                </div>
              ))}
            </div>
          </ResultSection>

          {/* 過去のダイエット歴へのコメント */}
          {selectedDiets.length > 0 && (
            <ResultSection title={`💌 ${selectedDiets.length}個のダイエットを試したあなたへ`}>
              <div style={{
                background: C.warnBg,
                borderRadius: '12px',
                padding: '16px',
                borderLeft: `4px solid ${C.warn}`,
                marginBottom: '12px',
              }}>
                <div style={{ fontSize: '13px', color: C.text, lineHeight: 1.8 }}>
                  {type.pastDietsComment}
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {selectedDiets.map((d) => (
                  <span key={d.id} style={{
                    background: 'white',
                    border: `1.5px solid ${C.border}`,
                    color: C.textMid,
                    padding: '5px 10px',
                    borderRadius: '20px',
                    fontSize: '11px',
                  }}>
                    {d.icon} {d.label}
                  </span>
                ))}
              </div>
            </ResultSection>
          )}

          {/* 性格タイプ */}
          {personality && (
            <ResultSection title="🧠 あなたの性格タイプ">
              <div style={{
                background: 'linear-gradient(135deg, #FFF 0%, #FFF0F3 100%)',
                border: `2px solid ${C.primaryBgDeep}`,
                borderRadius: '12px',
                padding: '20px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                  <div style={{ fontSize: '44px', lineHeight: 1 }}>{personality.emoji}</div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: C.primary, marginBottom: '4px' }}>
                      {personality.name}
                    </div>
                    <div style={{ fontSize: '12px', color: C.textMid, lineHeight: 1.5 }}>
                      {personality.desc}
                    </div>
                  </div>
                </div>
                <div style={{
                  background: 'white',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  fontSize: '12.5px',
                  color: C.text,
                  lineHeight: 1.7,
                  borderTop: `2px solid ${C.primaryBg}`,
                }}>
                  💡 <strong style={{ color: C.primary }}>あなたとCHONPSの相性：</strong>{personality.chonpsHook}
                </div>
              </div>
            </ResultSection>
          )}

          {/* 体重シミュレーション */}
          {hasWeight && sim && (
            <ResultSection title="📉 体重シミュレーション：このまま vs CHONPSに任せる">
              <WeightSimulationChart
                currentWeight={cw}
                targetWeight={tw}
                periodMonths={periodMonths}
                sim={sim}
                typeName={type.name}
              />
            </ResultSection>
          )}

          {/* 痩せたい理由 */}
          {(selectedMotivations.length > 0 || motivationFree) && (
            <ResultSection title="💗 あなたが取り戻したいもの">
              <div style={{
                background: C.accentBg,
                borderRadius: '12px',
                padding: '16px',
              }}>
                {selectedMotivations.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: motivationFree ? '12px' : 0 }}>
                    {selectedMotivations.map((m) => (
                      <span key={m.id} style={{
                        background: 'white',
                        border: `1.5px solid ${C.accent}`,
                        color: '#3D8E68',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                      }}>
                        {m.icon} {m.label}
                      </span>
                    ))}
                  </div>
                )}
                {motivationFree && (
                  <div style={{
                    background: 'white',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '13px',
                    color: C.text,
                    lineHeight: 1.6,
                  }}>
                    💭 {motivationFree}
                  </div>
                )}
              </div>
            </ResultSection>
          )}

          {/* CHONPSがあなたに合う3つの理由 */}
          <ResultSection title="🌿 CHONPSがあなたに最適な3つの理由">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {type.chonpsFitReasons.map((r, i) => (
                <div key={i} style={{
                  background: 'white',
                  border: `2px solid ${C.primary}`,
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}>
                  <CheckCircle2 size={22} color={C.primary} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '13.5px', color: C.text, lineHeight: 1.7 }}>
                    {r}
                  </div>
                </div>
              ))}
            </div>
          </ResultSection>

          {/* CHONPSとは */}
          <ResultSection title="🍽 CHONPSとは">
            <div style={{
              background: C.primaryBg,
              borderRadius: '14px',
              padding: '20px',
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: C.text,
                marginBottom: '14px',
                lineHeight: 1.6,
              }}>
                オンライン栄養カウンセリング<br/>
                <span style={{ color: C.primary, fontSize: '16px' }}>「制限しないダイエット」</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginBottom: '14px' }}>
                <FeatureCard icon={<MessageCircle size={20} />} title="LINEで1日2秒" body="食事写真を送るだけ" />
                <FeatureCard icon={<Heart size={20} />} title="マンツーマン" body="管理栄養士があなた専任で伴走" />
                <FeatureCard icon={<Sparkles size={20} />} title="制限ゼロ" body="食べていいもので、無理なく" />
                <FeatureCard icon={<Star size={20} />} title="NPS 84.8" body="圧倒的な顧客満足度" />
              </div>
              <div style={{
                background: 'white',
                borderRadius: '10px',
                padding: '12px 14px',
                textAlign: 'center',
                fontSize: '12px',
                color: C.textMid,
              }}>
                <strong style={{ color: C.text, fontSize: '14px' }}>月額 9,970円(税込)</strong> ／ 6ヶ月プログラム<br/>
                <span style={{ fontSize: '11px' }}>パーソナルジム(月10万)の約1/10で、栄養のプロが伴走</span>
              </div>
            </div>
          </ResultSection>

          {/* CTA */}
          <div style={{
            background: `linear-gradient(135deg, ${C.text} 0%, #5A4145 100%)`,
            borderRadius: '16px',
            padding: '26px 22px',
            textAlign: 'center',
            color: 'white',
          }}>
            <div style={{ fontSize: '11px', opacity: 0.9, marginBottom: '6px', letterSpacing: '0.1em' }}>
              FOR YOU — {type.name}のあなたへ
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', lineHeight: 1.5 }}>
              "自分一人で痩せる"を、<br/>
              そろそろ卒業しませんか？
            </div>
            <div style={{ fontSize: '12px', opacity: 0.85, marginBottom: '20px', lineHeight: 1.7 }}>
              管理栄養士に任せれば、考える時間も<br/>
              我慢する苦しさも、もう必要ありません
            </div>

            <a
              href="https://chonps.jp"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                background: C.primary,
                color: 'white',
                border: 'none',
                padding: '16px 32px',
                borderRadius: '30px',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer',
                alignItems: 'center',
                gap: '8px',
                boxShadow: `0 4px 14px ${C.primary}66`,
                textDecoration: 'none',
                marginBottom: '10px',
              }}
            >
              無料体験カウンセリングを予約する <ChevronRight size={18} />
            </a>
            <div>
              <a
                href="https://chonps.jp"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  color: 'white',
                  fontSize: '12px',
                  textDecoration: 'underline',
                  opacity: 0.85,
                  marginTop: '4px',
                }}
              >
                CHONPSの詳細を見る →
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 操作ボタン */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={onSaveImage}
          style={{
            flex: 1,
            minWidth: '160px',
            background: 'white',
            border: `2px solid ${C.primary}`,
            color: C.primary,
            padding: '12px 20px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <Download size={16} /> 結果を画像で保存
        </button>
        <button
          onClick={onRestart}
          style={{
            flex: 1,
            minWidth: '160px',
            background: 'white',
            border: `2px solid ${C.border}`,
            color: C.textMid,
            padding: '12px 20px',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <RotateCcw size={16} /> もう一度診断する
        </button>
      </div>
    </>
  );
}

// =====================================
// 体重シミュレーションチャート
// =====================================
function WeightSimulationChart({ currentWeight, targetWeight, periodMonths, sim, typeName }) {
  const { chonpsSeries, noneSeries } = sim;
  const allValues = [...chonpsSeries, ...noneSeries];
  const min = Math.floor(Math.min(...allValues) - 1);
  const max = Math.ceil(Math.max(...allValues) + 1);
  const range = max - min;

  const chartHeight = 220;
  const chartWidth = 100; // percent
  const pointCount = chonpsSeries.length; // months + 1

  const toY = (v) => chartHeight - ((v - min) / range) * chartHeight;
  const toX = (i) => (i / (pointCount - 1)) * chartWidth;

  const buildPath = (series) => {
    return series.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(v)}`).join(' ');
  };

  const noneEnd = noneSeries[noneSeries.length - 1];
  const chonpsEnd = chonpsSeries[chonpsSeries.length - 1];
  const diff = (noneEnd - chonpsEnd).toFixed(1);

  return (
    <div>
      <div style={{
        background: C.warnBg,
        borderRadius: '10px',
        padding: '10px 14px',
        fontSize: '11.5px',
        color: C.warn,
        marginBottom: '14px',
        lineHeight: 1.6,
      }}>
        💡 あなたのタイプ「{typeName}」を踏まえた{periodMonths}ヶ月後の予測。<br/>
        放置パターンは過去データから、CHONPSパターンは実績ベースの目安です。
      </div>

      {/* チャート */}
      <div style={{
        background: 'white',
        border: `2px solid ${C.primaryBgDeep}`,
        borderRadius: '14px',
        padding: '18px 14px 14px',
      }}>
        <div style={{ position: 'relative', width: '100%', paddingBottom: '4px' }}>
          <svg
            viewBox={`-2 -8 ${chartWidth + 4} ${chartHeight + 30}`}
            preserveAspectRatio="none"
            style={{ width: '100%', height: chartHeight + 32, display: 'block', overflow: 'visible' }}
          >
            {/* グリッド */}
            {[0, 0.25, 0.5, 0.75, 1].map((p) => (
              <line
                key={p}
                x1={0}
                x2={chartWidth}
                y1={p * chartHeight}
                y2={p * chartHeight}
                stroke="#EEEEEE"
                strokeWidth="0.2"
              />
            ))}

            {/* このまま放置(赤系の点線) */}
            <path
              d={buildPath(noneSeries)}
              fill="none"
              stroke={C.danger}
              strokeWidth="0.8"
              strokeDasharray="2 1.5"
              vectorEffect="non-scaling-stroke"
            />
            {/* CHONPS(ブランドカラー) */}
            <path
              d={buildPath(chonpsSeries)}
              fill="none"
              stroke={C.primary}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />

            {/* 終点ラベル */}
            <circle cx={toX(pointCount - 1)} cy={toY(noneEnd)} r="1.2" fill={C.danger} />
            <circle cx={toX(pointCount - 1)} cy={toY(chonpsEnd)} r="1.2" fill={C.primary} />

            {/* X軸ラベル(0M, ..., periodMonths M) */}
            {Array.from({ length: pointCount }).map((_, i) => {
              if (pointCount > 7 && i % 2 !== 0 && i !== pointCount - 1) return null;
              return (
                <text
                  key={i}
                  x={toX(i)}
                  y={chartHeight + 8}
                  textAnchor="middle"
                  fontSize="3"
                  fill={C.textLight}
                >
                  {i === 0 ? '今' : `${i}M`}
                </text>
              );
            })}
          </svg>
        </div>

        {/* 凡例 */}
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
          <LegendItem color={C.danger} dashed label="このまま放置" />
          <LegendItem color={C.primary} label="CHONPSに任せる" />
        </div>
      </div>

      {/* 結果差分 */}
      <div style={{
        marginTop: '16px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
      }}>
        <div style={{
          background: '#FFEBEE',
          border: `2px solid ${C.danger}`,
          borderRadius: '12px',
          padding: '14px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: C.danger, fontWeight: 'bold', marginBottom: '4px' }}>
            ❌ このまま放置
          </div>
          <div style={{ fontSize: '11px', color: C.textMid }}>{periodMonths}ヶ月後</div>
          <div style={{ fontSize: '26px', fontWeight: 'bold', color: C.danger, lineHeight: 1.2 }}>
            {noneEnd.toFixed(1)}<span style={{ fontSize: '14px' }}>kg</span>
          </div>
          <div style={{ fontSize: '11px', color: C.textMid, marginTop: '4px' }}>
            {(noneEnd - currentWeight >= 0 ? '+' : '')}{(noneEnd - currentWeight).toFixed(1)}kg
          </div>
        </div>
        <div style={{
          background: C.primaryBg,
          border: `2px solid ${C.primary}`,
          borderRadius: '12px',
          padding: '14px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: C.primary, fontWeight: 'bold', marginBottom: '4px' }}>
            ✦ CHONPSに任せる
          </div>
          <div style={{ fontSize: '11px', color: C.textMid }}>{periodMonths}ヶ月後</div>
          <div style={{ fontSize: '26px', fontWeight: 'bold', color: C.primary, lineHeight: 1.2 }}>
            {chonpsEnd.toFixed(1)}<span style={{ fontSize: '14px' }}>kg</span>
          </div>
          <div style={{ fontSize: '11px', color: C.textMid, marginTop: '4px' }}>
            {(chonpsEnd - currentWeight).toFixed(1)}kg
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '12px',
        background: `linear-gradient(135deg, ${C.primaryBg} 0%, ${C.accentBg} 100%)`,
        borderRadius: '12px',
        padding: '14px 16px',
        textAlign: 'center',
        fontSize: '13px',
        color: C.text,
        lineHeight: 1.7,
      }}>
        {periodMonths}ヶ月後の体重差は<br/>
        <span style={{ fontSize: '26px', fontWeight: 'bold', color: C.primary }}>
          {diff}kg
        </span><br/>
        <span style={{ fontSize: '11px', color: C.textMid }}>
          ※自己流を続けるコストは「失う時間」「失う自信」も含むと、さらに大きい
        </span>
      </div>
    </div>
  );
}

function LegendItem({ color, label, dashed }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '24px',
        height: '3px',
        background: color,
        borderRadius: '2px',
        backgroundImage: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 8px)` : 'none',
        backgroundColor: dashed ? 'transparent' : color,
      }} />
      <span style={{ fontSize: '11.5px', color: C.text, fontWeight: 'bold' }}>{label}</span>
    </div>
  );
}

function FeatureCard({ icon, title, body }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '10px',
      padding: '12px 10px',
      textAlign: 'center',
      border: `1.5px solid ${C.primaryBgDeep}`,
    }}>
      <div style={{ color: C.primary, marginBottom: '4px', display: 'flex', justifyContent: 'center' }}>
        {icon}
      </div>
      <div style={{ fontSize: '12px', fontWeight: 'bold', color: C.text, marginBottom: '2px' }}>
        {title}
      </div>
      <div style={{ fontSize: '10.5px', color: C.textMid, lineHeight: 1.4 }}>
        {body}
      </div>
    </div>
  );
}

// =====================================
// 補助コンポーネント
// =====================================
function ProgressIndicator({ stage, stageProgress }) {
  const STAGES = ['basic', 'personality', 'pastdiets', 'habits', 'goal', 'motivation'];
  const STAGE_NAMES = ['失敗型', '性格', '履歴', '習慣', '目標', '動機'];
  const currentIndex = STAGES.indexOf(stage);
  const totalSteps = STAGES.length;
  const remainingSteps = totalSteps - currentIndex - 1;

  return (
    <div style={{
      background: 'white',
      borderRadius: '14px',
      padding: '14px 16px',
      marginBottom: '16px',
      boxShadow: `0 2px 12px ${C.primary}14`,
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        marginBottom: '10px',
        flexWrap: 'wrap',
        gap: '6px',
      }}>
        <span style={{ color: C.text, fontWeight: 'bold' }}>
          ステップ {currentIndex + 1} / {totalSteps}：{STAGE_NAMES[currentIndex]}
        </span>
        <span style={{ color: C.textMid }}>
          {remainingSteps === 0 ? '✨ 最後の質問！' : `残り ${remainingSteps} ステップ`}
        </span>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '10px',
        gap: '4px',
      }}>
        {STAGES.map((s, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <React.Fragment key={s}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: '0 0 auto',
              }}>
                <div style={{
                  width: isCurrent ? '28px' : '20px',
                  height: isCurrent ? '28px' : '20px',
                  borderRadius: '50%',
                  background: isPast || isCurrent ? C.primary : '#E0E0E0',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isCurrent ? '13px' : '10px',
                  fontWeight: 'bold',
                  transition: 'all 0.3s',
                  boxShadow: isCurrent ? `0 2px 8px ${C.primary}66` : 'none',
                }}>
                  {isPast ? '✓' : idx + 1}
                </div>
                <div style={{
                  fontSize: '9.5px',
                  color: isCurrent ? C.primary : C.textLight,
                  fontWeight: isCurrent ? 'bold' : 'normal',
                  marginTop: '4px',
                  whiteSpace: 'nowrap',
                }}>
                  {STAGE_NAMES[idx]}
                </div>
              </div>
              {idx < STAGES.length - 1 && (
                <div style={{
                  flex: 1,
                  height: '2px',
                  background: idx < currentIndex ? C.primary : '#E0E0E0',
                  marginTop: '-14px',
                  transition: 'background 0.3s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{
        height: '4px',
        background: '#EFEFEF',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${stageProgress[stage]}%`,
          background: `linear-gradient(90deg, ${C.primary}, ${C.primarySoft})`,
          borderRadius: '2px',
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

function DotIndicator({ current, total }) {
  return (
    <div style={{
      display: 'flex',
      gap: '6px',
      marginBottom: '20px',
    }}>
      {Array.from({ length: total }).map((_, idx) => (
        <div
          key={idx}
          style={{
            width: idx === current ? '24px' : '8px',
            height: '8px',
            borderRadius: '4px',
            background: idx <= current ? C.primary : '#E0E0E0',
            transition: 'all 0.3s',
          }}
        />
      ))}
    </div>
  );
}

function StageLabel({ icon, label }) {
  return (
    <div style={{
      background: C.gray,
      borderRadius: '8px',
      padding: '6px 12px',
      fontSize: '11px',
      color: C.textMid,
      fontWeight: 'bold',
      display: 'inline-block',
      marginBottom: '16px',
    }}>
      {icon} {label}
    </div>
  );
}

function OptionButton({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: C.gray,
        border: '2px solid transparent',
        borderRadius: '12px',
        padding: '16px 20px',
        fontSize: '15px',
        color: C.text,
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'all 0.2s',
        fontWeight: '500',
        lineHeight: 1.5,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = C.primaryBg;
        e.currentTarget.style.borderColor = C.primary;
        e.currentTarget.style.transform = 'translateX(4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = C.gray;
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateX(0)';
      }}
    >
      {children}
    </button>
  );
}

function BackButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent',
        border: 'none',
        color: C.textLight,
        fontSize: '13px',
        cursor: 'pointer',
        marginTop: '20px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      <ChevronLeft size={16} /> 前の質問に戻る
    </button>
  );
}

function NextButton({ onClick, label, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? '#CCC' : C.primary,
        color: 'white',
        border: 'none',
        padding: '16px 32px',
        borderRadius: '30px',
        fontSize: '15px',
        fontWeight: 'bold',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        width: '100%',
        boxShadow: disabled ? 'none' : `0 4px 12px ${C.primary}4D`,
        marginTop: '8px',
      }}
    >
      {label} {!disabled && <ChevronRight size={18} />}
    </button>
  );
}

function TextAreaField({ label, sub, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '4px' }}>
        <span style={{ fontSize: '14px', fontWeight: 'bold', color: C.text }}>{label}</span>
      </label>
      <div style={{ fontSize: '11px', color: C.textLight, marginBottom: '8px' }}>{sub}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        style={{
          width: '100%',
          padding: '12px',
          border: `2px solid ${C.border}`,
          borderRadius: '10px',
          fontSize: '14px',
          fontFamily: 'inherit',
          color: C.text,
          resize: 'vertical',
          boxSizing: 'border-box',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => e.target.style.borderColor = C.primary}
        onBlur={(e) => e.target.style.borderColor = C.border}
      />
    </div>
  );
}

function NumberField({ label, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', marginBottom: '6px' }}>
        <span style={{ fontSize: '14px', fontWeight: 'bold', color: C.text }}>{label}</span>
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode="decimal"
        style={{
          width: '100%',
          padding: '14px',
          border: `2px solid ${C.border}`,
          borderRadius: '12px',
          fontSize: '16px',
          fontFamily: 'inherit',
          color: C.text,
          boxSizing: 'border-box',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => e.target.style.borderColor = C.primary}
        onBlur={(e) => e.target.style.borderColor = C.border}
      />
    </div>
  );
}

function ResultSection({ title, children }) {
  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: 'bold',
        color: C.text,
        margin: '0 0 12px 0',
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
}
