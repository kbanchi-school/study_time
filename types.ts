
export enum Subject {
  MATH_I = '数I',
  MATH_A = '数A',
  MATH_II = '数II',
  MATH_B = '数B',
  MATH_III = '数III',
  MATH_C = '数C',
  ENGLISH_GRAMMAR = '英文法',
  ENGLISH_READING = '長文読解',
  MODERN_JAPANESE = '現代文',
  CLASSIC_JAPANESE = '古文',
  PHYSICS = '物理',
  CHEMISTRY = '化学',
  BIOLOGY = '生物',
  HISTORY_JP = '日本史',
  HISTORY_WORLD = '世界史',
  GEOGRAPHY = '地理'
}

export enum Grade {
  HIGH_1 = '高1',
  HIGH_2 = '高2',
  HIGH_3 = '高3',
  RONIN = '浪人'
}

export enum Prefecture {
  HOKKAIDO = '北海道',
  AOMORI = '青森県',
  IWATE = '岩手県',
  MIYAGI = '宮城県',
  AKITA = '秋田県',
  YAMAGATA = '山形県',
  FUKUSHIMA = '福島県',
  IBARAKI = '茨城県',
  TOCHIGI = '栃木県',
  GUNMA = '群馬県',
  SAITAMA = '埼玉県',
  CHIBA = '千葉県',
  TOKYO = '東京都',
  KANAGAWA = '神奈川県',
  NIIGATA = '新潟県',
  TOYAMA = '富山県',
  ISHIKAWA = '石川県',
  FUKUI = '福井県',
  YAMANASHI = '山梨県',
  NAGANO = '長野県',
  GIFU = '岐阜県',
  SHIZUOKA = '静岡県',
  AICHI = '愛知県',
  MIE = '三重県',
  SHIGA = '滋賀県',
  KYOTO = '京都府',
  OSAKA = '大阪府',
  HYOGO = '兵庫県',
  NARA = '奈良県',
  WAKAYAMA = '和歌山県',
  TOTTORI = '鳥取県',
  SHIMANE = '島根県',
  OKAYAMA = '岡山県',
  HIROSHIMA = '広島県',
  YAMAGUCHI = '山口県',
  TOKUSHIMA = '徳島県',
  KAGAWA = '香川県',
  EHIME = '愛媛県',
  KOCHI = '高知県',
  FUKUOKA = '福岡県',
  SAGA = '佐賀県',
  NAGASAKI = '長崎県',
  KUMAMOTO = '熊本県',
  OITA = '大分県',
  MIYAZAKI = '宮崎県',
  KAGOSHIMA = '鹿児島県',
  OKINAWA = '沖縄県'
}

export interface User {
  id: string;
  nickname: string;
  grade: Grade;
  prefecture: Prefecture;
  city: string;
  strongSubjects: Subject[];
  weakSubjects: Subject[];
  comment: string;
  avatarUrl: string;
  studyStyle: 'コツコツ' | '短期集中' | '夜型' | '朝型';
  isBlocked?: boolean;
  isVerified: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: number;
  isRead: boolean;
}

export interface ChatThread {
  partnerId: string;
  lastMessage: Message;
  unreadCount: number;
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  content: string;
  subject: Subject;
  timestamp: number;
  likes: number;
  comments: Comment[];
  imageUrl?: string;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  timestamp: number;
  imageUrl?: string;
}

export interface SafetyCheckResult {
  isSafe: boolean;
  reason?: string;
}