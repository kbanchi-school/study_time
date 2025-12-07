
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, 
  Search, 
  MessageCircle, 
  User as UserIcon, 
  Send, 
  Plus, 
  ThumbsUp, 
  MessageSquare,
  ShieldAlert, 
  LogOut,
  MapPin,
  GraduationCap,
  ChevronRight,
  Filter,
  ArrowLeft,
  Users,
  Sparkles,
  IdCard,
  CheckCircle,
  AlertCircle,
  Camera,
  Upload,
  X,
  Save,
  RefreshCw,
  ImageIcon,
  Paperclip
} from 'lucide-react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

import { User, Message, Post, Subject, Grade, Prefecture, ChatThread, Comment } from './types';
import { MOCK_USERS, MOCK_POSTS, AVATAR_URLS } from './constants';
import { checkContentSafety } from './services/geminiService';

// --- Components ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg' }> = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  size = 'md',
  ...props 
}) => {
  const baseStyle = "inline-flex items-center justify-center rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-brand-500 text-white hover:bg-brand-600 shadow-sm active:scale-95",
    secondary: "bg-white text-brand-600 border border-brand-200 hover:bg-brand-50 shadow-sm active:scale-95",
    outline: "border-2 border-brand-500 text-brand-500 hover:bg-brand-50 active:scale-95",
    ghost: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm active:scale-95"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Badge: React.FC<{ children: React.ReactNode, color?: 'brand' | 'blue' | 'green' | 'red' | 'gray' }> = ({ children, color = 'brand' }) => {
  const colors = {
    brand: 'bg-brand-100 text-brand-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    gray: 'bg-gray-100 text-gray-700',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};

const VerificationBadge: React.FC<{ isVerified: boolean, showUnverified?: boolean }> = ({ isVerified, showUnverified = true }) => {
  if (isVerified) {
    return (
      <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded-full text-[10px] border border-green-200 font-bold">
        <CheckCircle className="w-3 h-3" /> 本人確認済
      </span>
    );
  }
  if (showUnverified) {
    return (
      <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px] border border-gray-200">
        <AlertCircle className="w-3 h-3" /> 本人確認未実施
      </span>
    );
  }
  return null;
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input 
    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-white text-brand-600 placeholder-gray-400"
    {...props}
  />
);

const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea 
    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-white text-brand-600 placeholder-gray-400"
    {...props}
  />
);

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <Plus className="w-6 h-6 rotate-45 text-gray-500" />
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- App Screens ---

type Screen = 'onboarding' | 'auth' | 'home' | 'search' | 'community' | 'post_detail' | 'messages' | 'profile' | 'profile_edit' | 'chat_detail';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('onboarding');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Data State
  const [users] = useState<User[]>(MOCK_USERS);
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // UI State
  const [activeChatPartner, setActiveChatPartner] = useState<User | null>(null);
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  
  // Registration State
  const [authStep, setAuthStep] = useState<1 | 2>(1);
  const [regNickname, setRegNickname] = useState('');
  const [regGrade, setRegGrade] = useState<Grade>(Grade.HIGH_1);
  const [regPrefecture, setRegPrefecture] = useState<Prefecture>(Prefecture.TOKYO);
  const [regCity, setRegCity] = useState('');
  const [regIdImage, setRegIdImage] = useState<string | null>(null);
  // Default random avatar for registration
  const [regAvatar, setRegAvatar] = useState<string>(AVATAR_URLS[Math.floor(Math.random() * AVATAR_URLS.length)]);

  // Search Filters
  const [filterWeakSubject, setFilterWeakSubject] = useState<string>('');
  const [filterPrefecture, setFilterPrefecture] = useState<string>('');

  // Handle Login (Simulation)
  const handleLogin = (skippedVerification: boolean = false) => {
    // Simulate login as a new user
    const newUser: User = {
      id: 'me',
      nickname: regNickname || '自分',
      grade: regGrade,
      prefecture: regPrefecture,
      city: regCity || '未設定',
      strongSubjects: [],
      weakSubjects: [],
      comment: '勉強頑張りたいです！',
      avatarUrl: regAvatar,
      studyStyle: 'コツコツ',
      isVerified: !skippedVerification && !!regIdImage
    };
    setCurrentUser(newUser);
    setCurrentScreen('home');
  };

  const handleIdFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setRegIdImage(url);
    }
  };

  const handleVerifyLater = () => {
    if (regIdImage && currentUser) {
      setCurrentUser({ ...currentUser, isVerified: true });
      setIsVerificationModalOpen(false);
      alert("本人確認書類を提出しました！\n確認完了までしばらくお待ちください。\n(デモ版のため即時完了扱いとなります)");
    }
  };

  // Navigation Helper
  const navigate = (screen: Screen) => {
    setCurrentScreen(screen);
    if (screen !== 'chat_detail') {
      setActiveChatPartner(null);
    }
    if (screen !== 'post_detail') {
      setActivePost(null);
    }
  };

  // --- Sub-Screens ---

  const OnboardingScreen = () => {
    const [step, setStep] = useState(0);
    const steps = [
      {
        title: "苦手な勉強を\nみんなで克服",
        desc: "一人だと続かない勉強も、\n同じ目標を持つ仲間となら頑張れる。",
        icon: <BookOpen className="w-16 h-16 text-brand-500" />
      },
      {
        title: "気の合う\n勉強友達が見つかる",
        desc: "志望校、苦手科目、勉強スタイル。\nあなたにぴったりの相手を探そう。",
        icon: <Users className="w-16 h-16 text-brand-500" />
      },
      {
        title: "AIが見守る\n安心コミュニティ",
        desc: "不適切なメッセージはAIがブロック。\n高校生が安心して使える環境です。",
        icon: <ShieldAlert className="w-16 h-16 text-brand-500" />
      }
    ];

    const handleNext = () => {
      if (step < steps.length - 1) {
        setStep(step + 1);
      } else {
        setCurrentScreen('auth');
      }
    };

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 pb-10">
        <div className="flex justify-end h-10">
          <button onClick={() => setCurrentScreen('auth')} className="text-gray-400 text-sm font-bold p-2 hover:text-gray-600 transition-colors">
            スキップ
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
           <div className="w-48 h-48 bg-brand-50 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-500 ring-4 ring-brand-100">
              {steps[step].icon}
           </div>
           <div className="space-y-4 max-w-xs mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 key-step">
             <h2 key={`title-${step}`} className="text-2xl font-bold text-gray-800 whitespace-pre-line leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-300">
               {steps[step].title}
             </h2>
             <p key={`desc-${step}`} className="text-gray-500 leading-relaxed whitespace-pre-line animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
               {steps[step].desc}
             </p>
           </div>
        </div>

        <div className="space-y-8">
          <div className="flex justify-center gap-2">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-brand-500 w-8' : 'bg-brand-200 w-2'}`} 
              />
            ))}
          </div>
          
          <Button className="w-full py-4 text-lg shadow-brand-200 shadow-xl" size="lg" onClick={handleNext}>
            {step === steps.length - 1 ? 'はじめる' : '次へ'}
          </Button>
        </div>
      </div>
    );
  };

  const AuthScreen = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-orange-50 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
        <div className="text-center space-y-2">
          <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-10 h-10 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">べんきょうタイム</h1>
          <p className="text-gray-500 text-sm">苦手な教科を一緒に勉強する<br/>友達を見つけよう！</p>
        </div>

        {authStep === 1 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ニックネーム</label>
              <Input 
                placeholder="例: べんきょう丸" 
                value={regNickname}
                onChange={(e) => setRegNickname(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">学年</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                value={regGrade}
                onChange={(e) => setRegGrade(e.target.value as Grade)}
              >
                {Object.values(Grade).map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">都道府県</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                value={regPrefecture}
                onChange={(e) => setRegPrefecture(e.target.value as Prefecture)}
              >
                {Object.values(Prefecture).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">市区町村</label>
              <Input 
                placeholder="例: 渋谷区" 
                value={regCity}
                onChange={(e) => setRegCity(e.target.value)}
              />
            </div>
            <div className="pt-2">
              <Button className="w-full" size="lg" onClick={() => setAuthStep(2)}>
                次へ
              </Button>
            </div>
            <p className="text-xs text-center text-gray-400">
              利用規約とプライバシーポリシーに同意の上、開始してください。
            </p>
          </div>
        )}

        {authStep === 2 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div className="text-center">
              <h3 className="font-bold text-gray-800 mb-2">本人確認のお願い</h3>
              <p className="text-sm text-gray-500 mb-4">
                安心・安全なコミュニティのため、<br/>学生証の提示をお願いしています。
              </p>
            </div>

            <div className="border-2 border-dashed border-brand-200 rounded-xl p-6 text-center bg-brand-50 hover:bg-brand-100 transition-colors relative cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleIdFileUpload}
              />
              {regIdImage ? (
                <div className="relative">
                   <img src={regIdImage} alt="ID Preview" className="mx-auto h-32 object-contain rounded-lg shadow-sm" />
                   <p className="text-xs text-brand-600 font-bold mt-2">画像を選択済み</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-brand-400">
                  <Camera className="w-8 h-8" />
                  <span className="text-sm font-bold">学生証を撮影・アップロード</span>
                  <span className="text-xs">※お名前・学校名が見えるように</span>
                </div>
              )}
            </div>

            <div className="pt-2 space-y-3">
              <Button className="w-full" size="lg" onClick={() => handleLogin(false)} disabled={!regIdImage}>
                登録してはじめる
              </Button>
              <button 
                onClick={() => handleLogin(true)} 
                className="w-full text-gray-400 text-sm font-medium py-2 hover:text-gray-600"
              >
                あとで登録する（スキップ）
              </button>
            </div>
            <p className="text-xs text-center text-gray-400">
              本人確認を行うと「本人確認済」マークが表示され、マッチングしやすくなります。
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const HomeScreen = () => (
    <div className="space-y-6 pb-20 p-4 animate-in fade-in duration-300">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">こんにちは、{currentUser?.nickname}さん</h1>
          <p className="text-brand-600 font-medium text-sm">今日の目標: 数学を30分やる！</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-brand-100 overflow-hidden border-2 border-white shadow-sm">
           <img src={currentUser?.avatarUrl} alt="Me" className="w-full h-full object-cover" />
        </div>
      </header>

      {/* Identity Verification Alert */}
      {!currentUser?.isVerified && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3 shadow-sm animate-in slide-in-from-top-2 duration-500">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-bold text-red-700 text-sm mb-1">本人確認が完了していません</h3>
            <p className="text-red-600 text-xs mb-2">
              学生証をアップロードして、安全なユーザーであることを証明しましょう。未確認の場合、一部機能が制限される場合があります。
            </p>
            <Button variant="danger" size="sm" onClick={() => setIsVerificationModalOpen(true)}>
              本人確認をする
            </Button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-brand-500 to-orange-400 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-xl font-bold mb-2">期末テスト対策！</h2>
          <p className="text-brand-50 mb-4 text-sm">同じ苦手教科を持つ友達を見つけて、<br/>一緒に励まし合いませんか？</p>
          <Button variant="secondary" size="sm" onClick={() => navigate('search')}>
            友達を探す
          </Button>
        </div>
        <BookOpen className="absolute -bottom-4 -right-4 w-32 h-32 text-white/20 rotate-12" />
      </div>

      {/* Recommended Users */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800">おすすめの勉強仲間</h3>
          <button className="text-brand-600 text-xs font-bold" onClick={() => navigate('search')}>すべて見る</button>
        </div>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {users.map(user => (
            <div key={user.id} className="min-w-[160px] bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center space-y-2 cursor-pointer hover:shadow-md transition-all" onClick={() => {
              setActiveChatPartner(user);
              navigate('chat_detail');
            }}>
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100">
                <img src={user.avatarUrl} alt={user.nickname} className="w-full h-full object-cover" />
              </div>
              <div className="text-center w-full">
                <p className="font-bold text-gray-800 truncate">{user.nickname}</p>
                <div className="flex justify-center my-1">
                   <VerificationBadge isVerified={user.isVerified} showUnverified={false} />
                </div>
                <p className="text-xs text-gray-500">{user.grade} / {user.studyStyle}</p>
              </div>
              <div className="flex flex-wrap gap-1 justify-center">
                {user.weakSubjects.slice(0, 1).map(s => (
                  <Badge key={s} color="red">苦手: {s}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Questions */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800">みんなの質問</h3>
          <button className="text-brand-600 text-xs font-bold" onClick={() => navigate('community')}>すべて見る</button>
        </div>
        <div className="space-y-3">
          {posts.slice(0, 3).map(post => (
             <div 
               key={post.id} 
               className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
               onClick={() => {
                  setActivePost(post);
                  navigate('post_detail');
               }}
             >
               <div className="flex justify-between items-start mb-2">
                 <Badge color="blue">{post.subject}</Badge>
                 <span className="text-xs text-gray-400">{format(post.timestamp, 'MM/dd HH:mm')}</span>
               </div>
               <h4 className="font-bold text-gray-800 mb-1">{post.title}</h4>
               <p className="text-sm text-gray-600 line-clamp-2">{post.content}</p>
               {post.imageUrl && (
                 <div className="mt-2 h-32 rounded-lg overflow-hidden bg-gray-50">
                   <img src={post.imageUrl} alt="問題画像" className="w-full h-full object-cover" />
                 </div>
               )}
               <div className="mt-3 flex items-center gap-4 text-gray-400 text-xs">
                  <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" /> {post.likes}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.comments.length}</span>
               </div>
             </div>
          ))}
        </div>
      </section>

      {/* Verification Modal for existing users */}
      <Modal isOpen={isVerificationModalOpen} onClose={() => setIsVerificationModalOpen(false)} title="本人確認書類の提出">
         <div className="space-y-4">
            <p className="text-sm text-gray-600">
              学生証の写真をアップロードしてください。運営が確認後、プロフィールに「本人確認済」マークがつきます。
            </p>
            <div className="border-2 border-dashed border-brand-200 rounded-xl p-6 text-center bg-brand-50 hover:bg-brand-100 transition-colors relative cursor-pointer">
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleIdFileUpload}
              />
               {regIdImage ? (
                <div className="relative">
                   <img src={regIdImage} alt="ID Preview" className="mx-auto h-32 object-contain rounded-lg shadow-sm" />
                   <p className="text-xs text-brand-600 font-bold mt-2">画像を選択済み</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-brand-400">
                  <Camera className="w-8 h-8" />
                  <span className="text-sm font-bold">写真を撮る / 選択する</span>
                </div>
              )}
            </div>
            <Button className="w-full" disabled={!regIdImage} onClick={handleVerifyLater}>
              提出する
            </Button>
         </div>
      </Modal>
    </div>
  );

  const SearchScreen = () => {
    const filteredUsers = users.filter(user => {
      const matchSubject = filterWeakSubject ? user.weakSubjects.includes(filterWeakSubject as Subject) : true;
      const matchPrefecture = filterPrefecture ? user.prefecture === filterPrefecture : true;
      return matchSubject && matchPrefecture;
    });

    return (
      <div className="pb-20 p-4 min-h-screen bg-gray-50 animate-in fade-in duration-300">
        <h2 className="text-xl font-bold text-gray-800 mb-4 sticky top-0 bg-gray-50 py-2 z-10">友達を探す</h2>
        
        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm mb-6 space-y-3">
          <div className="flex items-center gap-2 text-gray-700 font-bold text-sm">
            <Filter className="w-4 h-4" /> 条件で絞り込む
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select 
              className="w-full p-2 text-sm rounded-lg border bg-gray-50 text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              value={filterWeakSubject}
              onChange={(e) => setFilterWeakSubject(e.target.value)}
            >
              <option value="">苦手科目(全て)</option>
              {Object.values(Subject).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select 
               className="w-full p-2 text-sm rounded-lg border bg-gray-50 text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
               value={filterPrefecture}
               onChange={(e) => setFilterPrefecture(e.target.value)}
            >
              <option value="">都道府県(全て)</option>
              {Object.values(Prefecture).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p>条件に合うユーザーが見つかりませんでした</p>
            </div>
          ) : (
            filteredUsers.map(user => (
              <div key={user.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                  <img src={user.avatarUrl} alt={user.nickname} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                        {user.nickname} 
                        <span className="text-xs font-normal text-gray-500 bg-gray-100 px-1 py-0.5 rounded">{user.grade}</span>
                      </h3>
                      <div className="mt-1">
                         <VerificationBadge isVerified={user.isVerified} />
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <MapPin className="w-3 h-3" /> {user.prefecture} {user.city}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {user.weakSubjects.map(s => (
                      <Badge key={s} color="red">苦手: {s}</Badge>
                    ))}
                    {user.strongSubjects.map(s => (
                       <Badge key={s} color="green">得意: {s}</Badge>
                    ))}
                  </div>

                  <p className="text-sm text-gray-600 bg-orange-50 p-2 rounded-lg">
                    "{user.comment}"
                  </p>

                  <div className="pt-1 flex justify-end">
                    <Button size="sm" onClick={() => {
                       setActiveChatPartner(user);
                       navigate('chat_detail');
                    }}>
                      <MessageCircle className="w-4 h-4 mr-1" /> 話しかける
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const CommunityScreen = () => {
    const [newPostTitle, setNewPostTitle] = useState('');
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostSubject, setNewPostSubject] = useState<Subject>(Subject.MATH_I);
    const [newPostImage, setNewPostImage] = useState<string | null>(null);
    const [isPosting, setIsPosting] = useState(false);

    const handlePostImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        setNewPostImage(url);
      }
    };

    const handlePostSubmit = async () => {
      if (!newPostTitle || !newPostContent) return;
      setIsPosting(true);

      // AI Check
      const safetyCheck = await checkContentSafety(`${newPostTitle} ${newPostContent}`, 'post');
      
      if (!safetyCheck.isSafe) {
        alert(`投稿できませんでした。\n理由: ${safetyCheck.reason}`);
        setIsPosting(false);
        return;
      }

      const newPost: Post = {
        id: `post_${Date.now()}`,
        authorId: currentUser?.id || 'me',
        title: newPostTitle,
        content: newPostContent,
        subject: newPostSubject,
        timestamp: Date.now(),
        likes: 0,
        comments: [],
        imageUrl: newPostImage || undefined
      };

      setPosts([newPost, ...posts]);
      setIsPostModalOpen(false);
      setIsPosting(false);
      setNewPostTitle('');
      setNewPostContent('');
      setNewPostImage(null);
    };

    return (
      <div className="pb-20 p-4 min-h-screen bg-gray-50 animate-in fade-in duration-300">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-50 py-2 z-10">
          <h2 className="text-xl font-bold text-gray-800">みんなの質問・相談</h2>
          <Button size="sm" onClick={() => setIsPostModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> 投稿する
          </Button>
        </div>

        <div className="space-y-4">
          {posts.map(post => {
            const author = users.find(u => u.id === post.authorId) || (post.authorId === 'me' ? currentUser : null);
            return (
            <div 
              key={post.id} 
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => {
                setActivePost(post);
                navigate('post_detail');
              }}
            >
               <div className="flex items-center gap-2 mb-3">
                 <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    <img src={author?.avatarUrl || AVATAR_URLS[0]} className="w-full h-full object-cover" />
                 </div>
                 <div className="flex-1">
                    <p className="text-xs font-bold text-gray-700">{author?.nickname || '不明'}</p>
                    <p className="text-xs text-gray-400">{format(post.timestamp, 'yyyy/MM/dd HH:mm')}</p>
                 </div>
                 <Badge color="blue">{post.subject}</Badge>
               </div>
               
               <h3 className="font-bold text-lg mb-2">{post.title}</h3>
               <p className="text-gray-700 text-sm whitespace-pre-wrap mb-4">{post.content}</p>

               {post.imageUrl && (
                 <div className="mb-4 h-48 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                   <img src={post.imageUrl} className="w-full h-full object-contain" />
                 </div>
               )}

               <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <button className="flex items-center gap-1 text-gray-500 text-sm hover:text-brand-500">
                    <ThumbsUp className="w-4 h-4" /> いいね ({post.likes})
                  </button>
                  <button className="flex items-center gap-1 text-gray-500 text-sm hover:text-brand-500">
                    <MessageSquare className="w-4 h-4" /> コメント ({post.comments.length})
                  </button>
               </div>
            </div>
            );
          })}
        </div>

        {/* Post Modal */}
        <Modal isOpen={isPostModalOpen} onClose={() => setIsPostModalOpen(false)} title="質問を投稿する">
           <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">科目</label>
                <select 
                  className="w-full p-2 rounded-lg border text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  value={newPostSubject} 
                  onChange={(e) => setNewPostSubject(e.target.value as Subject)}
                >
                  {Object.values(Subject).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">タイトル</label>
                <Input placeholder="例: 数Iの因数分解がわかりません" value={newPostTitle} onChange={e => setNewPostTitle(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">内容</label>
                <TextArea rows={5} placeholder="わからない問題の写真の説明や、悩んでいることを詳しく書きましょう。" value={newPostContent} onChange={e => setNewPostContent(e.target.value)} />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">画像（任意）</label>
                <div className="flex items-center gap-4">
                   <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                     <ImageIcon className="w-4 h-4" /> 写真を選ぶ
                     <input type="file" accept="image/*" className="hidden" onChange={handlePostImageUpload} />
                   </label>
                   {newPostImage && (
                     <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                       <img src={newPostImage} className="w-full h-full object-cover" />
                     </div>
                   )}
                </div>
              </div>

              <div className="bg-orange-50 p-3 rounded-lg text-xs text-orange-800 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 mt-0.5 flex-shrink-0" />
                AIが不適切な内容（個人情報、誹謗中傷など）が含まれていないかチェックします。
              </div>
              <Button className="w-full" disabled={isPosting} onClick={handlePostSubmit}>
                {isPosting ? 'チェック中...' : '投稿する'}
              </Button>
           </div>
        </Modal>
      </div>
    );
  };

  const PostDetailScreen = () => {
    if (!activePost) return null;

    const [commentText, setCommentText] = useState('');
    const [commentImage, setCommentImage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const author = users.find(u => u.id === activePost.authorId) || (activePost.authorId === 'me' ? currentUser : null);

    const handleCommentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        setCommentImage(url);
      }
    };

    const handleSubmitComment = async () => {
      if (!commentText.trim() && !commentImage) return;
      setIsSubmitting(true);

      // Safety check for text
      if (commentText.trim()) {
        const safetyCheck = await checkContentSafety(commentText, 'post');
        if (!safetyCheck.isSafe) {
           alert(`コメントできませんでした。\n理由: ${safetyCheck.reason}`);
           setIsSubmitting(false);
           return;
        }
      }

      const newComment: Comment = {
        id: `c_${Date.now()}`,
        authorId: currentUser?.id || 'me',
        content: commentText,
        timestamp: Date.now(),
        imageUrl: commentImage || undefined
      };

      // Update post in the list
      const updatedPosts = posts.map(p => {
        if (p.id === activePost.id) {
          return { ...p, comments: [...p.comments, newComment] };
        }
        return p;
      });

      setPosts(updatedPosts);
      // Update local active post state
      const updatedActivePost = updatedPosts.find(p => p.id === activePost.id);
      setActivePost(updatedActivePost || null);

      setCommentText('');
      setCommentImage(null);
      setIsSubmitting(false);
    };

    return (
      <div className="flex flex-col h-screen bg-white animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 sticky top-0 bg-white z-10">
          <button onClick={() => navigate('community')} className="p-1 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h2 className="text-lg font-bold text-gray-800">質問の詳細</h2>
        </div>

        <div className="flex-1 overflow-y-auto pb-20">
          {/* Main Post */}
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
               <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                  <img src={author?.avatarUrl || AVATAR_URLS[0]} className="w-full h-full object-cover" />
               </div>
               <div>
                  <p className="text-sm font-bold text-gray-700">{author?.nickname || '不明'}</p>
                  <p className="text-xs text-gray-400">{format(activePost.timestamp, 'yyyy/MM/dd HH:mm')}</p>
               </div>
               <div className="ml-auto">
                 <Badge color="blue">{activePost.subject}</Badge>
               </div>
            </div>
            
            <h3 className="font-bold text-xl mb-3 text-gray-900">{activePost.title}</h3>
            <p className="text-gray-800 whitespace-pre-wrap leading-relaxed mb-4">{activePost.content}</p>

            {activePost.imageUrl && (
              <div className="mb-4 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                 <img src={activePost.imageUrl} className="w-full object-contain max-h-80" />
              </div>
            )}
            
            <div className="flex gap-4 text-gray-500 text-sm">
               <span className="flex items-center gap-1"><ThumbsUp className="w-4 h-4" /> {activePost.likes}</span>
               <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4" /> {activePost.comments.length}</span>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-gray-50 min-h-full p-4">
             <h4 className="font-bold text-gray-600 mb-4 text-sm">コメント一覧</h4>
             <div className="space-y-4">
                {activePost.comments.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-4">まだコメントはありません。<br/>最初の回答者になりましょう！</p>
                ) : (
                  activePost.comments.map(comment => {
                    const cAuthor = users.find(u => u.id === comment.authorId) || (comment.authorId === 'me' ? currentUser : null);
                    return (
                      <div key={comment.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                           <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                              <img src={cAuthor?.avatarUrl || AVATAR_URLS[0]} className="w-full h-full object-cover" />
                           </div>
                           <span className="text-xs font-bold text-gray-700">{cAuthor?.nickname}</span>
                           <span className="text-xs text-gray-400 ml-auto">{format(comment.timestamp, 'MM/dd HH:mm')}</span>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                        {comment.imageUrl && (
                          <div className="mt-2 rounded-lg overflow-hidden border border-gray-100 max-w-xs">
                             <img src={comment.imageUrl} className="w-full h-auto" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
             </div>
          </div>
        </div>

        {/* Comment Input */}
        <div className="bg-white border-t border-gray-200 p-3 sticky bottom-0 z-20">
           {commentImage && (
             <div className="flex items-center gap-2 mb-2 bg-gray-50 p-2 rounded-lg w-fit">
               <img src={commentImage} className="w-12 h-12 object-cover rounded" />
               <button onClick={() => setCommentImage(null)} className="p-1 bg-gray-200 rounded-full hover:bg-gray-300">
                 <X className="w-3 h-3" />
               </button>
             </div>
           )}
           <div className="flex gap-2 items-end">
             <label className="p-2 text-gray-500 hover:bg-gray-100 rounded-full cursor-pointer transition-colors">
               <Paperclip className="w-5 h-5" />
               <input type="file" accept="image/*" className="hidden" onChange={handleCommentImageUpload} />
             </label>
             <TextArea 
                value={commentText} 
                onChange={e => setCommentText(e.target.value)} 
                className="flex-1 py-2 min-h-[44px] max-h-32 resize-none"
                placeholder="コメントを入力..."
                rows={1}
             />
             <Button 
               onClick={handleSubmitComment} 
               disabled={isSubmitting || (!commentText && !commentImage)}
               className="h-10 w-10 !px-0 rounded-full flex items-center justify-center"
             >
               <Send className="w-5 h-5" />
             </Button>
           </div>
        </div>
      </div>
    );
  };

  const MessagesScreen = () => (
    <div className="pb-20 p-4 min-h-screen bg-gray-50 animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-gray-800 mb-4 sticky top-0 bg-gray-50 py-2 z-10">メッセージ</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {/* Mock Threads */}
        {[users[0], users[2]].map(user => (
          <div key={user.id} className="p-4 flex gap-3 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => {
            setActiveChatPartner(user);
            navigate('chat_detail');
          }}>
             <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                <img src={user.avatarUrl} className="w-full h-full object-cover" />
             </div>
             <div className="flex-1 min-w-0">
               <div className="flex justify-between items-baseline mb-1">
                 <h3 className="font-bold text-gray-800 truncate flex items-center gap-1">
                   {user.nickname}
                   {user.isVerified && <CheckCircle className="w-3 h-3 text-green-600" />}
                 </h3>
                 <span className="text-xs text-gray-400">10分前</span>
               </div>
               <p className="text-sm text-gray-500 truncate">よろしくお願いします！いつ空いてますか？</p>
             </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="p-8 text-center text-gray-400">
            まだメッセージはありません。<br/>気になる相手に話しかけてみましょう！
          </div>
        )}
      </div>
    </div>
  );

  const ChatDetailScreen = () => {
    const [inputText, setInputText] = useState('');
    const [isSending, setIsSending] = useState(false);
    
    // Filter messages for this chat
    const chatMessages = messages.filter(m => 
      (m.senderId === currentUser?.id && m.receiverId === activeChatPartner?.id) ||
      (m.senderId === activeChatPartner?.id && m.receiverId === currentUser?.id)
    ).sort((a, b) => a.timestamp - b.timestamp);

    const handleSendMessage = async () => {
      if (!inputText.trim() || !activeChatPartner) return;
      setIsSending(true);

      // AI Safety Check
      const safetyCheck = await checkContentSafety(inputText, 'message');
      
      if (!safetyCheck.isSafe) {
        alert(`メッセージを送信できませんでした。\n理由: ${safetyCheck.reason}\n\n個人情報（LINE IDなど）や不適切な内容を含めないでください。`);
        setIsSending(false);
        return;
      }

      const newMessage: Message = {
        id: `msg_${Date.now()}`,
        senderId: currentUser!.id,
        receiverId: activeChatPartner.id,
        content: inputText,
        timestamp: Date.now(),
        isRead: false
      };

      setMessages([...messages, newMessage]);
      setInputText('');
      setIsSending(false);
    };

    if (!activeChatPartner) return <div />;

    return (
      <div className="flex flex-col h-screen bg-gray-100 animate-in slide-in-from-right duration-300">
        {/* Chat Header */}
        <div className="bg-white p-4 shadow-sm flex items-center gap-3 z-10">
          <button onClick={() => navigate('messages')} className="p-1 hover:bg-gray-100 rounded-full">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden">
            <img src={activeChatPartner.avatarUrl} className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 flex items-center gap-1">
              {activeChatPartner.nickname}
              <VerificationBadge isVerified={activeChatPartner.isVerified} showUnverified={false} />
            </h3>
            <span className="text-xs text-brand-600 font-medium">AIモデレーション有効中</span>
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Default Welcome Message */}
          <div className="flex justify-center flex-col items-center gap-2">
            <span className="text-xs bg-gray-200 text-gray-600 px-3 py-1 rounded-full">
              {activeChatPartner.nickname}さんとマッチしました！
            </span>
            {!activeChatPartner.isVerified && (
               <span className="text-xs flex items-center gap-1 bg-gray-100 text-gray-500 px-2 py-1 rounded">
                 <AlertCircle className="w-3 h-3" /> 相手は本人確認を行っていません
               </span>
            )}
          </div>

          {chatMessages.map(msg => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
                  isMe ? 'bg-brand-500 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
                }`}>
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-brand-100' : 'text-gray-400'}`}>
                    {format(msg.timestamp, 'HH:mm')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        <div className="bg-white p-3 border-t border-gray-200">
           <div className="flex gap-2">
             <Input 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="メッセージを入力..."
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && handleSendMessage()}
             />
             <Button onClick={handleSendMessage} disabled={isSending || !inputText}>
               {isSending ? '...' : <Send className="w-5 h-5" />}
             </Button>
           </div>
           <p className="text-[10px] text-gray-400 mt-1 text-center">
             相手を傷つける言葉や個人情報の送信は控えましょう。
           </p>
        </div>
      </div>
    );
  };

  const ProfileEditScreen = () => {
    if (!currentUser) return null;

    const [editName, setEditName] = useState(currentUser.nickname);
    const [editGrade, setEditGrade] = useState(currentUser.grade);
    const [editPrefecture, setEditPrefecture] = useState(currentUser.prefecture);
    const [editCity, setEditCity] = useState(currentUser.city);
    const [editStyle, setEditStyle] = useState(currentUser.studyStyle);
    const [editComment, setEditComment] = useState(currentUser.comment);
    const [editStrong, setEditStrong] = useState<Subject[]>(currentUser.strongSubjects);
    const [editWeak, setEditWeak] = useState<Subject[]>(currentUser.weakSubjects);
    const [editAvatarUrl, setEditAvatarUrl] = useState(currentUser.avatarUrl);

    const toggleSubject = (list: Subject[], setList: React.Dispatch<React.SetStateAction<Subject[]>>, subject: Subject) => {
      if (list.includes(subject)) {
        setList(list.filter(s => s !== subject));
      } else {
        setList([...list, subject]);
      }
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        setEditAvatarUrl(url);
      }
    };

    const handleSave = () => {
      setCurrentUser({
        ...currentUser,
        nickname: editName,
        grade: editGrade,
        prefecture: editPrefecture,
        city: editCity,
        studyStyle: editStyle,
        comment: editComment,
        strongSubjects: editStrong,
        weakSubjects: editWeak,
        avatarUrl: editAvatarUrl
      });
      navigate('profile');
    };

    // UI Helper for Subject toggle
    const SubjectToggle = ({ list, setList, label, color }: { list: Subject[], setList: React.Dispatch<React.SetStateAction<Subject[]>>, label: string, color: 'green' | 'red' }) => (
      <div className="mb-4">
        <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
        <div className="flex flex-wrap gap-2">
          {Object.values(Subject).map(subject => {
            const isSelected = list.includes(subject);
            const activeStyle = color === 'green' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300';
            return (
              <button
                key={subject}
                onClick={() => toggleSubject(list, setList, subject)}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${isSelected ? activeStyle : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}
              >
                {subject} {isSelected && '✓'}
              </button>
            )
          })}
        </div>
      </div>
    );

    return (
      <div className="pb-20 p-4 min-h-screen bg-gray-50 animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between mb-6 sticky top-0 bg-gray-50 py-2 z-10">
          <button onClick={() => navigate('profile')} className="p-2 hover:bg-gray-200 rounded-full text-gray-600">
            <X className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold text-gray-800">プロフィール編集</h2>
          <Button size="sm" onClick={handleSave} className="flex items-center gap-1">
             <Save className="w-4 h-4" /> 保存
          </Button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
           {/* Avatar */}
           <div className="flex flex-col items-center">
             <div className="relative w-24 h-24 mb-3 group">
               <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-brand-100 bg-gray-100">
                 <img src={editAvatarUrl} className="w-full h-full object-cover" />
               </div>
               <label className="absolute bottom-0 right-0 bg-brand-500 text-white p-1.5 rounded-full shadow-md hover:bg-brand-600 cursor-pointer">
                 <Upload className="w-4 h-4" />
                 <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
               </label>
             </div>
             <p className="text-xs text-gray-400">アイコンを変更</p>
           </div>

           {/* Basics */}
           <div className="space-y-4">
             <div>
               <label className="block text-sm font-bold text-gray-700 mb-1">ニックネーム</label>
               <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
             </div>
             <div className="grid grid-cols-2 gap-3">
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">学年</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value as Grade)}
                  >
                    {Object.values(Grade).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">都道府県</label>
                  <select 
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                    value={editPrefecture}
                    onChange={(e) => setEditPrefecture(e.target.value as Prefecture)}
                  >
                    {Object.values(Prefecture).map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
               </div>
             </div>
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">市区町村</label>
                <Input value={editCity} onChange={(e) => setEditCity(e.target.value)} />
             </div>
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">勉強スタイル</label>
                <select 
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                  value={editStyle}
                  onChange={(e) => setEditStyle(e.target.value as any)}
                >
                  <option value="コツコツ">コツコツ</option>
                  <option value="短期集中">短期集中</option>
                  <option value="夜型">夜型</option>
                  <option value="朝型">朝型</option>
                </select>
             </div>
           </div>

           <hr className="border-gray-100" />

           {/* Subjects */}
           <SubjectToggle list={editStrong} setList={setEditStrong} label="得意な教科" color="green" />
           <SubjectToggle list={editWeak} setList={setEditWeak} label="苦手な教科" color="red" />

           <hr className="border-gray-100" />

           <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">ひとことコメント</label>
              <TextArea rows={3} value={editComment} onChange={(e) => setEditComment(e.target.value)} />
           </div>
        </div>
      </div>
    );
  };

  const ProfileScreen = () => (
    <div className="pb-20 p-4 min-h-screen bg-gray-50 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-sm mb-6 text-center">
        <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 overflow-hidden border-4 border-brand-100">
           <img src={currentUser?.avatarUrl} className="w-full h-full object-cover" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1 flex items-center justify-center gap-2">
          {currentUser?.nickname}
          <VerificationBadge isVerified={!!currentUser?.isVerified} showUnverified={false} />
        </h2>
        <p className="text-gray-500 mb-4">{currentUser?.grade} / {currentUser?.prefecture} {currentUser?.city}</p>
        
        {/* Verification Alert in Profile */}
        {!currentUser?.isVerified && (
           <div className="mb-4 bg-red-50 text-red-600 text-xs p-3 rounded-xl text-left flex items-center gap-2 cursor-pointer hover:bg-red-100 transition-colors" onClick={() => setIsVerificationModalOpen(true)}>
              <AlertCircle className="w-4 h-4" />
              <span>本人確認が未実施です。タップして登録</span>
           </div>
        )}

        <p className="text-gray-600 text-sm bg-orange-50 p-3 rounded-xl mb-4">
          {currentUser?.comment}
        </p>
        <div className="flex justify-center gap-2">
           <Button variant="outline" size="sm" onClick={() => navigate('profile_edit')}>プロフィール編集</Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100">
           <h3 className="font-bold text-gray-700 mb-3">学習ステータス</h3>
           <div className="space-y-3">
             <div>
               <span className="text-xs text-gray-400 block mb-1">得意な教科</span>
               <div className="flex gap-1 flex-wrap">
                  {currentUser?.strongSubjects.length ? currentUser.strongSubjects.map(s => <Badge key={s} color="green">{s}</Badge>) : <span className="text-sm text-gray-400">未設定</span>}
               </div>
             </div>
             <div>
               <span className="text-xs text-gray-400 block mb-1">苦手な教科</span>
               <div className="flex gap-1 flex-wrap">
                  {currentUser?.weakSubjects.length ? currentUser.weakSubjects.map(s => <Badge key={s} color="red">{s}</Badge>) : <span className="text-sm text-gray-400">未設定</span>}
               </div>
             </div>
             <div>
               <span className="text-xs text-gray-400 block mb-1">勉強スタイル</span>
               <Badge color="blue">{currentUser?.studyStyle}</Badge>
             </div>
           </div>
        </div>
        
        <button className="w-full p-4 text-left hover:bg-gray-50 flex justify-between items-center text-gray-600 text-sm border-b border-gray-100">
          <span>ブロックしたユーザー</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>
        <button className="w-full p-4 text-left hover:bg-gray-50 flex justify-between items-center text-gray-600 text-sm border-b border-gray-100">
          <span>プライバシー設定</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>
        <button 
          className="w-full p-4 text-left hover:bg-red-50 flex justify-between items-center text-red-500 text-sm"
          onClick={() => {
            setCurrentUser(null);
            setCurrentScreen('auth');
            setAuthStep(1);
            setRegIdImage(null);
            setRegNickname('');
          }}
        >
          <span className="flex items-center gap-2"><LogOut className="w-4 h-4" /> ログアウト</span>
        </button>
      </div>
    </div>
  );

  // --- Main Layout ---
  
  if (currentScreen === 'onboarding') {
    return <OnboardingScreen />;
  }

  if (currentScreen === 'auth') {
    return <AuthScreen />;
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 shadow-2xl relative overflow-hidden">
      {/* Dynamic Content */}
      <div className="h-full">
        {currentScreen === 'home' && <HomeScreen />}
        {currentScreen === 'search' && <SearchScreen />}
        {currentScreen === 'community' && <CommunityScreen />}
        {currentScreen === 'post_detail' && <PostDetailScreen />}
        {currentScreen === 'messages' && <MessagesScreen />}
        {currentScreen === 'profile' && <ProfileScreen />}
        {currentScreen === 'profile_edit' && <ProfileEditScreen />}
        {currentScreen === 'chat_detail' && <ChatDetailScreen />}
      </div>

      {/* Bottom Navigation */}
      {currentScreen !== 'chat_detail' && currentScreen !== 'profile_edit' && currentScreen !== 'post_detail' && (
        <nav className="absolute bottom-0 w-full bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center pb-safe z-20">
          <button onClick={() => navigate('home')} className={`flex flex-col items-center gap-1 ${currentScreen === 'home' ? 'text-brand-600' : 'text-gray-400'}`}>
            <BookOpen className="w-6 h-6" />
            <span className="text-[10px] font-bold">ホーム</span>
          </button>
          <button onClick={() => navigate('search')} className={`flex flex-col items-center gap-1 ${currentScreen === 'search' ? 'text-brand-600' : 'text-gray-400'}`}>
            <Search className="w-6 h-6" />
            <span className="text-[10px] font-bold">探す</span>
          </button>
          <button onClick={() => navigate('community')} className={`flex flex-col items-center gap-1 ${currentScreen === 'community' ? 'text-brand-600' : 'text-gray-400'}`}>
            <GraduationCap className="w-6 h-6" />
            <span className="text-[10px] font-bold">広場</span>
          </button>
          <button onClick={() => navigate('messages')} className={`flex flex-col items-center gap-1 ${currentScreen === 'messages' ? 'text-brand-600' : 'text-gray-400'}`}>
            <MessageCircle className="w-6 h-6" />
            <span className="text-[10px] font-bold">チャット</span>
          </button>
          <button onClick={() => navigate('profile')} className={`flex flex-col items-center gap-1 ${currentScreen === 'profile' ? 'text-brand-600' : 'text-gray-400'}`}>
            <UserIcon className="w-6 h-6" />
            <span className="text-[10px] font-bold">私</span>
          </button>
        </nav>
      )}
    </div>
  );
}
