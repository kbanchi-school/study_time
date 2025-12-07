
import { Grade, Prefecture, Subject, User, Post } from './types';

export const AVATAR_URLS = [
  "https://picsum.photos/id/64/200/200",
  "https://picsum.photos/id/65/200/200",
  "https://picsum.photos/id/177/200/200",
  "https://picsum.photos/id/91/200/200",
  "https://picsum.photos/id/129/200/200",
  "https://picsum.photos/id/237/200/200",
  "https://picsum.photos/id/338/200/200",
  "https://picsum.photos/id/433/200/200",
  "https://picsum.photos/id/582/200/200",
  "https://picsum.photos/id/669/200/200",
];

export const MOCK_USERS: User[] = [
  {
    id: 'user_1',
    nickname: 'さくら',
    grade: Grade.HIGH_2,
    prefecture: Prefecture.TOKYO,
    city: '渋谷区',
    strongSubjects: [Subject.ENGLISH_READING, Subject.HISTORY_JP],
    weakSubjects: [Subject.MATH_II, Subject.PHYSICS],
    comment: '数学苦手です。教えてくれる方募集！英語は教えられます。',
    avatarUrl: AVATAR_URLS[1],
    studyStyle: 'コツコツ',
    isVerified: true,
  },
  {
    id: 'user_2',
    nickname: 'レン',
    grade: Grade.HIGH_3,
    prefecture: Prefecture.OSAKA,
    city: '大阪市',
    strongSubjects: [Subject.MATH_III, Subject.PHYSICS],
    weakSubjects: [Subject.CLASSIC_JAPANESE],
    comment: '理系です。古文が本当に無理…。共通テスト対策一緒にやりましょう。',
    avatarUrl: AVATAR_URLS[2],
    studyStyle: '短期集中',
    isVerified: true,
  },
  {
    id: 'user_3',
    nickname: 'Aoi',
    grade: Grade.HIGH_1,
    prefecture: Prefecture.FUKUOKA,
    city: '博多区',
    strongSubjects: [Subject.MATH_A],
    weakSubjects: [Subject.ENGLISH_GRAMMAR, Subject.HISTORY_WORLD],
    comment: '高1です！平日夜に一緒に勉強できる人探してます。',
    avatarUrl: AVATAR_URLS[3],
    studyStyle: '夜型',
    isVerified: false,
  },
  {
    id: 'user_4',
    nickname: 'Ken',
    grade: Grade.HIGH_2,
    prefecture: Prefecture.KANAGAWA,
    city: '横浜市',
    strongSubjects: [Subject.GEOGRAPHY],
    weakSubjects: [Subject.MATH_B, Subject.CHEMISTRY],
    comment: '文系志望。数学Bわからなさすぎる。',
    avatarUrl: AVATAR_URLS[4],
    studyStyle: 'コツコツ',
    isVerified: true,
  }
];

export const MOCK_POSTS: Post[] = [
  {
    id: 'post_1',
    authorId: 'user_2',
    title: '数IIIの極限について',
    content: 'ε-δ論法って高校範囲で覚える必要ありますか？先生によって言うことが違って…',
    subject: Subject.MATH_III,
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    likes: 5,
    comments: [],
  },
  {
    id: 'post_2',
    authorId: 'user_3',
    title: '英単語の覚え方',
    content: 'システム英単語使ってるんですけど、1日何個ペースが理想ですか？全然覚えられません涙',
    subject: Subject.ENGLISH_READING,
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
    likes: 12,
    comments: [
      {
        id: 'c1',
        authorId: 'user_1',
        content: '私は1日100個見て、それを1週間繰り返す回転率重視派です！',
        timestamp: Date.now() - 1000 * 60 * 60 * 23,
      }
    ],
  }
];
