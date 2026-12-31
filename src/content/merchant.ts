import { hero } from './site';

/**
 * Everything on the merchant page (/merchant) and the band that leads to it from the landing page.
 * No fee, payout time, sales figure or merchant count: none is approved. The three points under `points` describe what
 * the product does today; confirm them, and the contract step, before launch.
 */
export const merchant = {
  name: 'Мерчант',
  description: 'Дэлгүүр, үйлчилгээндээ BID Pay-ийн хуваан төлөлтийг нэвтрүүлэх хүсэлтээ онлайнаар илгээнэ үү.',
  apply: 'Хүсэлт илгээх',

  band: {
    title: ['Дэлгүүр', 'ажиллуулдаг уу?'],
    text: 'Худалдан авагчдадаа хуваан төлөх сонголт санал болго. Хүсэлтээ онлайнаар илгээхэд болно.',
    button: 'Мерчант болох',
  },

  hero: {
    title: ['Дэлгүүртээ', 'хуваан төлөлт', 'нэвтрүүл.'],
    lede: 'Худалдан авагч тань хүссэнээ өнөөдөр аваад, төлбөрөө BID Pay-ээр хуваан төлнө.',
    trust: hero.trust,
    imageAlt: 'Улбар шар саравчтай жижиг дэлгүүр. Дээвэр дээр нь зардаг бараа нь, хаалганых нь дэргэд BID Pay-ийн QR самбар.',
  },

  /** `view` is what the shop beside the text does while this is on screen (src/three/shop3d.js). */
  points: [
    { view: 'qr', title: ['QR уншуулна,', 'хуваан төлнө'], text: 'Худалдан авагч дэлгүүрийн QR код уншуулаад, төлбөрөө апп дотроо хуваана.' },
    { view: 'app', title: ['Апп-аас', 'таныг олно'], text: 'Дэлгүүрийн тань нэр, лого, салбар, цагийн хуваарь BID Pay-д гарна.' },
    { view: 'sales', title: ['Борлуулалтаа', 'өдөр бүр хар'], text: 'Гүйлгээ бүр мерчантын вэбэд харагдана.' },
  ],

  start: {
    title: ['Дэлгүүрээ', 'нээцгээе'],
    lede: 'Гурван богино алхам. Хариулт бүр дэлгүүрийг тань гэрэлтүүлнэ.',
    after: 'Илгээсний дараа манай баг тантай холбогдож, гэрээ байгуулна.',
  },
  /** On the shop's sign until the visitor types a name. */
  sign: 'Таны дэлгүүр',
} as const;

/**
 * The request form. The fields are those of the team's Google Form, and line up with `shop_merchants` in admin-back
 * (legal_type ORG or PERSON, name, register_no, phone, address, email).
 */
export const merchantForm = {
  /**
   * False until the backend can take requests. While it is false the live site shows a link to the Google Form
   * instead, so nobody fills in a form that goes nowhere. In development the form always shows, and sends nothing.
   */
  ready: false,
  fallback: {
    text: 'Хүсэлтийг одоогоор Google маягтаар хүлээн авч байна.',
    button: 'Маягт нээх',
    href: 'https://docs.google.com/forms/d/e/1FAIpQLSeZ9semudye78NZ0f7SBJBY4tUDcjCueNLDnyiRWZ-l4Ko1Lg/viewform',
  },

  /** `text` is what the form says under the title; `says` replaces it once the shop has reacted to an answer. */
  steps: [
    { title: 'Юу зардаг вэ?', text: 'Сонгосон бараа тань дээвэр дээр гарна.' },
    { title: 'Дэлгүүрээ танилцуул', text: 'Нэрийг тань самбар дээр бичнэ.' },
    { title: 'Хэнтэй ярих вэ?', text: 'Сүүлийн алхам. Илгээмэгц дэлгүүр нээгдэнэ.' },
  ],
  says: {
    category: 'Дээвэр дээр тань тавьчихлаа.',
    ORG: 'Нэг давхар нэмлээ.',
    PERSON: 'Жижигхэн, тухтай дэлгүүр.',
    name: 'Самбар дээр тань бичлээ.',
    branches: (n: number) => (n > 1 ? `${n} салбартай боллоо.` : 'Нэг салбартай.'),
  },
  progress: (n: number, of: number) => `Алхам ${n}/${of}`,
  fewer: 'Салбар хасах',
  more: 'Салбар нэмэх',
  optional: 'заавал биш',
  back: 'Буцах',
  next: 'Үргэлжлүүлэх',
  send: 'Хүсэлт илгээх',
  sending: 'Илгээж байна…',

  type: {
    label: 'Хэний нэрээр хүсэлт гаргах вэ?',
    options: [
      { id: 'ORG', title: 'Байгууллага', text: 'Компани, хоршоо' },
      { id: 'PERSON', title: 'Хувь хүн', text: 'Хувиараа бизнес эрхлэгч' },
    ],
  },
  category: {
    label: 'Үйл ажиллагааны чиглэл',
    /** `id` names the 3D object: a button image in public/img/goods, and the same thing on the shop's roof. */
    options: [
      { id: 'tv', label: 'Цахилгаан бараа, электроник' },
      { id: 'phone', label: 'Гар утас, дагалдах хэрэгсэл' },
      { id: 'shirt', label: 'Хувцас, гутал' },
      { id: 'beauty', label: 'Гоо сайхан, эрүүл мэнд' },
      { id: 'home', label: 'Гэр ахуйн бараа' },
      { id: 'sofa', label: 'Тавилга, интерьер' },
      { id: 'car', label: 'Автомашин, сэлбэг хэрэгсэл' },
      { id: 'food', label: 'Хоол, хүнс' },
      { id: 'service', label: 'Үйлчилгээ' },
      { id: 'other', label: 'Бусад' },
    ],
  },

  errors: {
    category: 'Чиглэлээ сонгоно уу.',
    empty: 'Энэ хэсгийг бөглөнө үү.',
    orgRegister: 'Байгууллагын регистр 7 оронтой тоо байна.',
    personRegister: 'Регистр 2 үсэг, 8 тоотой байна. Жишээ нь: АА00112233',
    phone: 'Утасны дугаар 8 оронтой байна.',
    email: 'И-мэйл хаягаа шалгана уу.',
    send: 'Хүсэлт илгээгдсэнгүй. Интернэт холболтоо шалгаад дахин илгээнэ үү.',
  },

  done: {
    title: 'Хүсэлт тань ирлээ',
    text: (phone: string) => `Хамтын ажиллагааны баг ${phone} дугаараар тантай холбогдоно.`,
    home: 'Нүүр хуудас',
    /** Development only. */
    preview: 'Загвар: энэ хүсэлт хаашаа ч илгээгдээгүй.',
  },
};

/** Whether the form itself is shown, or the link to the Google Form in its place. */
export const formShown: boolean = merchantForm.ready || process.env.NODE_ENV === 'development';

export type LegalType = 'ORG' | 'PERSON';
export type FieldName = 'name' | 'register' | 'branches' | 'address' | 'contact' | 'position' | 'phone' | 'email';
export type Field = {
  name: FieldName;
  label: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'numeric' | 'tel' | 'email';
  /** Shares a row with the next half-width field on wider screens. */
  half?: boolean;
};

/** The fields of steps 2 and 3, for a company and for a person. */
export const merchantFields: Record<LegalType, [Field[], Field[]]> = {
  ORG: [
    [
      { name: 'name', label: 'Байгууллагын нэр', required: true, autoComplete: 'organization' },
      { name: 'register', label: 'Байгууллагын регистр', required: true, placeholder: '7 оронтой тоо', inputMode: 'numeric', half: true },
      { name: 'branches', label: 'Нийт салбарын тоо', required: true, inputMode: 'numeric', half: true },
      { name: 'address', label: 'Үйл ажиллагааны байршил', required: true, placeholder: 'Дүүрэг, хороо, гудамж, байр', autoComplete: 'street-address' },
    ],
    [
      { name: 'contact', label: 'Холбоо барих ажилтны нэр', required: true, autoComplete: 'name', half: true },
      { name: 'position', label: 'Албан тушаал', autoComplete: 'organization-title', half: true },
      { name: 'phone', label: 'Утасны дугаар', required: true, placeholder: '8 оронтой тоо', autoComplete: 'tel-national', inputMode: 'tel', half: true },
      { name: 'email', label: 'И-мэйл хаяг', autoComplete: 'email', inputMode: 'email', half: true },
    ],
  ],
  PERSON: [
    [
      { name: 'name', label: 'Овог, нэр', required: true, autoComplete: 'name' },
      { name: 'register', label: 'Регистрийн дугаар', placeholder: 'АА00112233' },
      { name: 'address', label: 'Худалдаа, үйлчилгээний байршил', required: true, placeholder: 'Дүүрэг, хороо, гудамж, байр', autoComplete: 'street-address' },
    ],
    [
      { name: 'phone', label: 'Холбоо барих утас', required: true, placeholder: '8 оронтой тоо', autoComplete: 'tel-national', inputMode: 'tel', half: true },
      { name: 'email', label: 'И-мэйл хаяг', autoComplete: 'email', inputMode: 'email', half: true },
    ],
  ],
};
