/**
 * Everything that is likely to change without a redesign: links, wording, example amounts.
 * The Mongolian copy is a first draft and the amounts are examples. Confirm both before launch.
 */

/**
 * Public address of the site, with no trailing slash. It goes into the canonical link, the sitemap, robots.txt and
 * the share previews (Facebook and Messenger need the full address of the preview image).
 */
export const siteUrl = 'https://bidpay.mn';

export const links = {
  appStore: 'https://apps.apple.com/mn/app/bid-pay/id6745394883',
  googlePlay: 'https://play.google.com/store/apps/details?id=com.bidpay',
  bid: 'https://bid.mn',
} as const;

/** App Store id. Safari on iPhone uses it to offer the app in a banner at the top of the page. */
export const appStoreId = '6745394883';

/**
 * Where the QR code leads: our own address, which sends each phone to its own store (src/app/get/route.ts).
 * Keep this address working once the code has been printed or shared. Where it leads can change freely.
 */
export const qrTarget = `${siteUrl}/get`;

export const meta = {
  title: 'BID Pay | Одоо ав. Хуваан төл.',
  description: 'Хүссэн зүйлээ өнөөдөр аваад, төлбөрөө хэсэгчлэн төлөх апп. Хуваан төлөлт, хэтэвч, хуримтлал нэг дор.',
};

/**
 * The bar at the top, for existing BID app customers. A hint only (PRODUCT.md): something new waits for them in
 * BID Pay; no tier, offer or condition is named. The link goes to the download section. Where the older BID app
 * stands is answered in the FAQ.
 */
export const notice = {
  text: 'BID апп-ын харилцагч уу? BID Pay-д танд зориулсан шинэ зүйл бий.',
  link: 'Татаж аваад хараарай',
  href: '#tatah',
};

export const nav = [
  { href: '#huvaan', label: 'Хуваан төлөх' },
  { href: '#bolomj', label: 'Боломжууд' },
  { href: '#app', label: 'Апп' },
  { href: '#zaavar', label: 'Заавар' },
  { href: '#asuult', label: 'Асуулт' },
  { href: '/merchant', label: 'Мерчант' },
] as const;

export const downloadLabel = 'Апп татах';

/** Caption for payment n, used in the diagram and inside the 3D scene. */
export const paymentLabel = (n: number) => `${n}-р төлөлт`;

export const hero = {
  title: ['Одоо ав.', 'Хуваан төл.'],
  lede: 'Хүссэн зүйлээ өнөөдөр аваад, төлбөрөө хэсэгчлэн төл.',
  trust: '2005 оноос тусгай зөвшөөрөлтэй ББСБ',
  /** What the 3D scene shows, for screen readers. */
  sceneLabel: 'Худалдан авалтын дүн хэд хэдэн төлөлт болж хуваагдана. Ард нь BID Pay апп-тай утас.',
  /**
   * What the scene shows in turn: [example purchase amount, number of payments]. Each amount divides evenly.
   * The page never states one number of payments; the team's working range is 2 to 6, not yet confirmed.
   */
  cycles: [
    [1_200_000, 3],
    [2_400_000, 6],
    [480_000, 2],
    [1_600_000, 4],
  ] as Array<readonly [number, number]>,
  /** Screenshot shown on the phone in the scene. */
  screen: '/img/app-home.webp',
};

export const split = {
  name: 'Хуваан төлөх',
  title: ['Гурван алхамаар', 'хуваан төл.'],
  lede: 'Бүгд BID Pay апп дотор.',
  /** No amounts or number of payments here: the phone shows the idea, the app shows the offer. */
  steps: [
    { title: 'Худалдан авалтаа сонго', text: 'BID shop эсвэл хамтрагч дэлгүүрээс хүссэн зүйлээ сонго.' },
    { title: 'Хуваан төлөхийг сонго', text: 'Төлбөр хэсгүүдэд хуваагдаж, хуваарь тэр дороо гарна.' },
    { title: 'Хэсэг бүрийг цагт нь төл', text: 'Төлөх өдөр, үлдсэн төлөлтөө апп-аасаа хараад төл.' },
  ],
  /**
   * The phone beside the steps plays the same three steps in the app's own look. Grey lines stand in for every name
   * and figure, so nothing on it reads as an offer; the number of parts changes from one pass to the next (2 to 6).
   */
  app: {
    alt: 'BID Pay апп: BID shop-оос бараа сонгож, хуваан төлөхийг сонгоход төлбөр хэсгүүдэд хуваагдаж, эхний хэсэг нь төлөгдөнө.',
    product: '/img/s-choose.webp',
    shop: 'BID shop',
    split: 'Хуваан төлөх',
    example: 'Жишээ',
    confirm: 'Баталгаажуулах',
    hello: 'Өдрийн мэнд',
    name: 'Эрхэм харилцагч',
    tabs: ['Хуваан төлөх', 'Зээл', 'Хуримтлал'],
    purchases: 'Миний худалдан авалт',
    paid: 'Төлөлт амжилттай',
    nav: ['Нүүр', 'Хэтэвч', 'Үйлчилгээ', 'BID shop'],
  },
};

/**
 * Section 3 is there to earn trust: the lender behind the app, and the real products in it. Facts here are only those
 * the team has confirmed (founded 2004, licensed since 2005); no counts, ratings or terms.
 */
export const features = {
  name: 'Боломжууд',
  title: ['20 гаруй жилийн', 'итгэлцэл.'],
  lede: '“Бизнес Инвест Девелопмент ББСБ” ХХК 2005 оноос тусгай зөвшөөрөлтэй. Хуримтлал, түвшин, BID-ийн үйлчилгээ бүгд BID Pay-д.',
  facts: [
    { big: '2004', small: 'онд байгуулагдсан' },
    { big: '2005', small: 'оноос тусгай зөвшөөрөлтэй ББСБ' },
  ],
  /**
   * BID's services, drawn as a stack of cards the way the app shows them. They are not cards: BID offers no card
   * service, so never call them карт, and never give them a chip or a contactless mark. Each shows its own wordmark
   * and one line. The first is in front; the stack turns over on its own.
   */
  services: {
    title: 'BID-ийн үйлчилгээ',
    text: 'Credit, debit, point, corporate credit. Бүгд нэг апп дээр.',
    /** Colours: bright orange, ink, a cool slate and a deep navy (see globals.css). The one-line descriptions are
     *  placeholders. */
    tiles: [
      { id: 'debit', name: 'BID debit', line: 'Өдөр тутмын төлбөр', tone: 'orange' },
      { id: 'credit', name: 'BID credit', line: 'Зээлийн эрх', tone: 'dark' },
      { id: 'point', name: 'BID point', line: 'Оноо цуглуулах', tone: 'slate' },
      { id: 'corporate', name: 'BID Corporate credit', line: 'Байгууллагын зээл', tone: 'navy' },
    ],
  },
  /**
   * Savings goals floating on a stage (after X Money's savings pots and Quicken's goal cards). The goal names are
   * examples, and the bars show progress without amounts. The reward goal keeps giving off a small "+" chip.
   */
  savings: {
    title: 'Хуримтлал',
    text: 'Зорилгоо тавиад хуримтлуул. Ганцаараа, эсвэл бусадтай хамт.',
    note: 'Мөнгө, Алт түвшинд урамшууллын хуримтлал таны нэр дээр нэмэгдэнэ.',
    plus: '+ урамшуулал',
    pots: [
      { icon: 'trip', name: 'Аялал', sub: 'Өөрийн хуримтлал', fill: 68 },
      { icon: 'phone', name: 'Шинэ утас', sub: 'Өөрийн хуримтлал', fill: 41 },
      { icon: 'group', name: 'Гэр бүлийн аялал', sub: 'Хамтын хуримтлал', fill: 55, faces: ['Б', 'Н', 'О'] },
      { icon: 'star', name: 'Урамшууллын хуримтлал', sub: 'Мөнгө, Алт түвшинд', fill: 30, reward: true },
    ],
  },
  /**
   * One badge in the spotlight, turning from Standard to gold, with a track of the four tiers below (after FARFETCH's
   * tier switcher). The mechanism only: thresholds and percentages are not published. Points come from paying on time.
   */
  tiers: {
    title: 'Түвшин',
    text: 'Цагтаа төлөх тусам Стандартаас Алт хүртэл ахина.',
    list: [
      { id: 'standard', name: 'Стандарт', line: 'Эхлэл. Цагтаа хийсэн төлөлт бүр оноо болно.' },
      { id: 'bronze', name: 'Хүрэл', line: 'Бүрэн төлж дуусгасан худалдан авалт бүр таныг ахиулна.' },
      { id: 'silver', name: 'Мөнгө', line: 'Credit зээлийн төлсөн хүүгийн нэг хэсэг урамшууллын хуримтлал болно.' },
      { id: 'gold', name: 'Алт', line: 'Хамгийн дээд түвшин. Урамшууллын хуримтлал таны нэр дээр.' },
    ],
  },
} as const;

export const screens = {
  name: 'Апп',
  title: ['Апп дотор'],
  lede: 'Апп-ын үндсэн дөрвөн дэлгэц.',
  items: [
    { title: 'Нүүр', text: 'Эрх, төлөлт, төлөх өдөр нэг дэлгэц дээр.', image: '/img/app-home.webp', alt: 'Нүүр дэлгэц: боломжит эрх, дараагийн төлөлт' },
    { title: 'Хэтэвч', text: 'Орлого, гүйлгээ, нэхэмжлэх, QR төлбөр.', image: '/img/app-wallet.webp', alt: 'Хэтэвч: BID debit, сүүлийн гүйлгээ' },
    { title: 'Миний санхүүч', text: 'Орлого, зарлагаа долоо хоног, сараар нь хар.', image: '/img/app-tracker.webp', alt: 'Орлого, зарлагын тэнцэл' },
    { title: 'Түвшин', text: 'Түвшин, оноогоо эндээс хар.', image: '/img/app-tiers.webp', alt: 'Хэрэглэгчийн түвшин' },
  ],
};

export const faq = {
  name: 'Асуулт',
  title: ['Асуулт, хариулт'],
  items: [
    { q: 'BID Pay гэж юу вэ?', a: '“Бизнес Инвест Девелопмент ББСБ” ХХК-ийн апп. Хуваан төлөх, төлбөр тооцоо, хуримтлал, BID shop нэг дор.' },
    { q: 'Хаанаас татах вэ?', a: 'App Store болон Google Play дээр “BID Pay” гэж хайгаад татна.' },
    { q: 'Хуучин BID апп яах вэ?', a: 'BID апп хэвээр ажиллана. Дэлгэрэнгүйг bid.mn-ээс харна уу.' },
    { q: 'Миний мэдээлэл аюулгүй юу?', a: 'Бид мөнгө угаах, терроризмыг санхүүжүүлэхтэй тэмцэх болон хувь хүний мэдээлэл хамгаалах хууль тогтоомжийг мөрддөг. Таны мэдээлэл өндөр хамгаалалттай орчинд хадгалагдана.' },
  ],
};

export const getApp = {
  titleDesktop: ['QR уншуулаад', 'BID Pay-г тат'],
  titleMobile: 'BID Pay-г тат',
  text: 'Бүртгүүлээд боломжит эрхээ шууд хар.',
  qrCaption: 'Камераар уншуулна уу',
  qrLabel: 'BID Pay апп татах QR код',
  stores: [
    { device: 'iPhone', name: 'App Store', href: links.appStore },
    { device: 'Android', name: 'Google Play', href: links.googlePlay },
  ],
};

export const footer = {
  /** The same line as bid.mn's footer. The year is the year the site was built. */
  copyright: `© 2004-${new Date().getFullYear()} он. “БИД Санхүүгийн Нэгдэл”.`,
  about: 'BID Pay нь “Бизнес Инвест Девелопмент ББСБ” ХХК-ийн апп. Компани 2004 онд байгуулагдаж, 2005 оноос тусгай зөвшөөрөлтэй үйл ажиллагаа явуулж байна.',
  links: [
    { href: '#huvaan', label: 'Хуваан төлөх' },
    { href: '#bolomj', label: 'Боломжууд' },
    { href: '/zaavar', label: 'Заавар' },
    { href: '#asuult', label: 'Асуулт' },
    { href: '/merchant', label: 'Мерчант' },
    { href: links.bid, label: 'bid.mn', external: true },
  ],
};
