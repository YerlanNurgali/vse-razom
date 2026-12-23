// Роботы, миры и уровни похода. Всё, что хочется крутить чаще всего, лежит здесь.

// hp - прочность, r - размер, mass - насколько трудно сдвинуть, jump - сила рывка, leap - урон при таране,
// miss - насколько ошибается бот (1 = обычно), arms - любимое оружие бота, cheap - скидка на энергию, sup - суперприём, open - после какого уровня можно играть за него.
const TYPES = {
  bolt:   {name: 'Болтик',   hp: 100, sup: {id: 'fan', name: 'Звездопад', note: 'пять ракет веером'}, note: 'Без слабых мест', open: 0},
  hopper: {name: 'Кузнечик', hp: 80,  jump: 1.25, leap: 40, arms: ['bounce'], hops: .45, sup: {id: 'quake', name: 'Землетряс', note: 'прыжок со взрывом при посадке'}, note: 'Прыгает далеко и больно таранит', open: 3},
  tank:   {name: 'Броневик', hp: 150, r: 20, mass: 2.2, jump: .75, arms: ['cluster'], sup: {id: 'fort', name: 'Крепость', note: 'броня на раунд и тяжёлый снаряд'}, note: 'Прочный, взрывы его почти не сдвигают', open: 5},
  sniper: {name: 'Снайпер',  hp: 75,  miss: .45, sight: 26, sup: {id: 'beam', name: 'Луч', note: 'бьёт по прямой сквозь землю'}, note: 'Почти не промахивается, но хрупкий', open: 7},
  mole:   {name: 'Крот',     hp: 90,  arms: ['drill'], cheap: {drill: 2}, sup: {id: 'bore', name: 'Землекоп', note: 'огромный бур'}, note: 'Стреляет бурами сквозь землю', open: 9},
  shield: {name: 'Щитовик',  hp: 90,  shield: true, arms: ['cluster'], note: 'Первое попадание в раунде гасит щитом'},
  keg:    {name: 'Фитиль',   hp: 60,  burst: true, arms: ['bounce'], note: 'Взрывается, когда ломается'},
  press:  {name: 'Пресс',    hp: 170, r: 28, mass: 5, jump: .7, shots: 2, arms: ['cluster', 'bounce'], sup: {id: 'fan', name: 'Штамповка', note: 'пять ракет веером'}, note: 'Босс. Стреляет двумя ракетами сразу'},
  king:   {name: 'Главный Пресс', hp: 200, r: 32, mass: 8, jump: .6, shots: 2, arms: ['cluster', 'homing', 'drill'], sup: {id: 'fan', name: 'Штамповка', note: 'пять ракет веером'}, note: 'Последний босс. Две ракеты за залп'},
  barrel: {name: '',         hp: 1,   r: 13, burst: true, idle: true, note: 'Бочка. Взрывается от любого попадания'},
};

const THEMES = {
  scrap:   {sky: ['#ffc07a', '#ff7f7a'], sun: '#ffe2a3', far: '#f58f80', mid: '#e06b78', near: '#d65f72', soil: ['#d9c3a5', '#8c4a3c', '#74364a', '#592642'], junk: ['#a06a5c', '#8d7284'], rim: '#3d1830', ink: '#3a1730', water: ['rgba(38,150,160,.78)', 'rgba(20,104,130,.72)']},
  mine:    {sky: ['#1f5a66', '#0f2f45'], sun: null, far: '#256b75', mid: '#1a4a5a', near: '#153c4e', soil: ['#ffd06b', '#b0703a', '#7d4a35', '#523237'], junk: ['#ffd06b', '#8fd6cf'], rim: '#2a1a26', ink: '#fff1cf', water: ['rgba(116,196,150,.75)', 'rgba(50,130,110,.75)']},
  moon:    {sky: ['#171540', '#5b3f8c'], sun: '#8fd0ff', far: '#43357a', mid: '#362b66', near: '#2c2457', soil: ['#f0ecff', '#a9a2cf', '#7d74ab', '#584f87'], junk: ['#8f87bd', '#6c639b'], rim: '#2c2450', ink: '#f6f1ff', water: ['rgba(190,120,220,.7)', 'rgba(120,70,170,.75)']},
  factory: {sky: ['#4a0f2c', '#d8452f'], sun: null, far: '#7a1c34', mid: '#5c1530', near: '#48102a', soil: ['#aeb9c4', '#5f6b7c', '#454e62', '#30364a'], junk: ['#7d8a9a', '#e0702f'], rim: '#1d1626', ink: '#ffeccc', water: ['rgba(255,150,40,.9)', 'rgba(240,80,30,.9)'], hot: true},
};

// shape - форма острова, foes - соперники, wind - множитель ветра, grav - тяжесть, flood - с какого раунда поднимается вода,
// miss - меткость ботов на уровне (больше = хуже), power - какую долю урона получает игрок, kegs - бочки.
const LEVELS = [
  {name: 'Первый залп',    theme: 'scrap',   shape: 'hills',   foes: ['bolt'], power: 0.5, miss: .17, tip: 'Попади в Болтика раньше, чем он в тебя.'},
  {name: 'Два холма',      theme: 'scrap',   shape: 'valley',  foes: ['bolt', 'keg'], power: 0.5, miss: .17, tip: 'Фитиль взрывается, когда ломается. Подорви его рядом с Болтиком.'},
  {name: 'Ветреный мыс',   theme: 'scrap',   shape: 'peak',    foes: ['hopper', 'bolt'], power: 0.6, wind: 1.7, miss: .16, tip: 'Ветер почти вдвое сильнее. Смотри на точки прицела.'},
  {name: 'Заброшенная шахта', theme: 'mine', shape: 'caves',   foes: ['mole', 'mole'], power: 0.5, miss: .15, kegs: 1, tip: 'Под ногами пустоты: земля легко проваливается.'},
  {name: 'Пресс',          theme: 'mine',    shape: 'arena',   foes: ['press'], power: 0.45, miss: .15, kegs: 2, tip: 'Босса трудно сдвинуть. Бочки рядом с ним помогут.'},
  {name: 'Лунная база',    theme: 'moon',    shape: 'hills',   foes: ['sniper', 'hopper'], power: 0.5, grav: .55, miss: .15, tip: 'Тяжесть вдвое слабее: всё летит дальше.'},
  {name: 'Парящие острова', theme: 'moon',   shape: 'islands', foes: ['shield', 'sniper'], power: 0.6, grav: .7, miss: .15, tip: 'Не ломай броню, а разрушай остров под врагом.'},
  {name: 'Прилив',         theme: 'scrap',   shape: 'stairs',  foes: ['hopper', 'tank'], power: 0.45, flood: 3, miss: .14, tip: 'Вода поднимается с третьего раунда. Забирайся выше.'},
  {name: 'Пороховой склад', theme: 'factory', shape: 'pillars', foes: ['keg', 'shield', 'mole'], power: 0.65, kegs: 3, miss: .16, tip: 'Один точный выстрел может запустить цепочку взрывов.'},
  {name: 'Сердце завода',  theme: 'factory', shape: 'arena',   foes: ['king', 'keg'], power: 0.4, kegs: 2, flood: 11, miss: .15, tip: 'Главный Пресс. Береги сильные ракеты для него.'},
];

// С какого уровня появляется оружие (0 = сразу)
const UNLOCK = {rocket: 0, jump: 0, cluster: 1, drill: 2, bounce: 3, homing: 5};
