import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
  useLocation,
} from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Home from './components/Home';
import BookList from './components/BookList';
import BookDetail from './components/BookDetail';
import BookForm from './components/BookForm';
import CoverGenerator from './components/CoverGenerator';
import AuthForm from './components/AuthForm';
import ProfileForm from './components/Profileform';
import RatingBox from './components/RatingBox'; 
import { getBooks, createBook, updateBook, deleteBook } from './api/books';
import { getMe, login, signup, logout, updateMe, deleteMe } from './api/auth';
import theme, { GOLD, GOLD_LIGHT } from './theme';
import './App.css';
import ReviewSection from './components/ReviewSection';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      {/* 브라우저 기본 여백 제거 + 배경색 적용 */}
      <CssBaseline />
      {/* BrowserRouter: 주소창 URL과 화면을 연결 (뒤로가기 / 새로고침 지원) */}
      <BrowserRouter>      {/* react-router 쓰려면 BrowserRouter로 감싸야함 */}
        <BookApp />
      </BrowserRouter>
    </ThemeProvider>
  );
}

// ──────────────── 🎄 배경에서 반짝이는 금색 장식 ──────────────────────
// 위치, 크기, 속도를 미리 정해둔 배열 (렌더링할 때마다 바뀌지 않게 컴포넌트 밖에 둠)
const SPARKLES = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 41 + 7) % 100,             // 가로 위치 (%)
  top: (i * 67 + 13) % 100,             // 세로 위치 (%)
  size: 3 + ((i * 7) % 6),              // 크기 (px)
  duration: 1.6 + ((i * 3) % 5) * 0.5,  // 반짝이는 주기 (초)
  delay: -((i * 0.37) % 3),             // 반짝이는 타이밍을 흩어놓기
  star: i % 4 === 0,                    // 4개 중 1개는 별(✦), 나머지는 금가루 점
}));

function Sparkles() {
  return (
    <div className="sparkles" aria-hidden="true">
      {SPARKLES.map((s, i) => (
        <span
          key={i}
          className={s.star ? 'sparkle' : 'sparkle dot'}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.star ? undefined : s.size,
            height: s.star ? undefined : s.size,
            fontSize: s.star ? s.size * 2.2 : undefined,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        >
          {s.star ? '✦' : ''}
        </span>
      ))}
    </div>
  );
}

// ──────────────── CRUD 기능 & 라우팅 ──────────────────────
function BookApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);   // 처음 목록을 불러오는 중인지
  const [sort, setSort] = useState('latest');     // 목록 정렬 기준

  /* 로그인 상태
   * user : 로그인한 회원. 로그인 안 했으면 null
   * authChecked : 앱 시작 시 /auth/me (내 정보) 확인이 끝났는지 여부
  */
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [skipLoginRedirect, setSkipLoginRedirect] = useState(false);

  // 경로 이동이 완료되면 로그인 리다이렉트 예외 플래그 초기화
  useEffect(() => {
    setSkipLoginRedirect(false);
  }, [location.pathname]);

  // 스낵바 (성공/실패 ui)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };
  const closeToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };


  // 도서 목록 불러오기
  const fetchBooks = async () => {
    try {
      const data = await getBooks(sort);
      setBooks(data);
    } catch (err) {
      console.error(err);
      alert('도서 목록을 불러오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 처음 열릴 때 + 정렬 기준 바뀔 때마다 다시 불러옴
  useEffect(() => {
    fetchBooks();
  }, [sort])

  // 앱 시작 시(새로고침 포함) 로그인 상태 복원
  // 브라우저에 세션 쿠키가 남아있으면 /auth/me가 회원 정보를 돌려줌, 없으면 401 -> 비로그인
  useEffect(() => {
    getMe()
    .then((me) => setUser(me))
    .catch(() => setUser(null))
    .finally(() => setAuthChecked(true));
  }, []);

  // ──────── 로그인, 회원가입, 로그아웃 ─────────
  // 로그인 성공
  const handleLogin = async ({ username, password }, from = '/books') => {
    try {
      const loggedIn = await login({username, password});
      setUser(loggedIn);
      navigate(from, { replace: true });      // 로그인 성공했으면 뒤로가기 했을 때 로그인 페이지로 가지 않도록 방문기록에서 지금 페이지 지움.
      showToast(`${loggedIn.nickname}님, 환영합니다!`);
    } catch (err) {
      console.error(err);
      showToast(err.message || '로그인에 실패했습니다.', 'error');
    }
  };

  // 회원가입 성공 -> 로그인까지 바로 됨
  const handleSignup = async (fields, from = '/books') => {
    try {
      await signup(fields);
    } catch (err) {
      console.error(err);
      showToast(err.message || '회원가입에 실패했습니다.', 'error');
      return;
    }
    await handleLogin(fields, from);
  }

  // 로그아웃
  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error(err);
    }
    setUser(null);    // 사용자 화면에서는 로그아웃 처리된 것처럼 보이게
    navigate('/', {replace: true});
    showToast('로그아웃되었습니다.');
  }

  // 회원 정보 수정
  const handleUpdateProfile = async (fields) => {
    try {
      const updatedUser = await updateMe(fields);
      setUser(updatedUser);
      await fetchBooks();   // 바뀐 닉네임이 도서 목록에도 반영되도록 다시 받아옴
      navigate('/books', { replace: true });
      showToast('회원 정보가 수정되었습니다.');
    } catch (err) {
      await handleWriteError(err, err.message || '회원 정보 수정에 실패했습니다.');
    }
  };

 // 회원 탈퇴
  const handleDeleteAccount = async ({ password }) => {
    try {
      await deleteMe({ password });
      setSkipLoginRedirect(true);
      setUser(null);
      await fetchBooks();  // 회원 탈퇴 시 삭제된 도서가 화면에 남지 않도록 목록 갱신
      navigate('/', { replace: true });
      showToast('회원 탈퇴가 완료되었습니다.');
    } catch (err) {
      await handleWriteError(err, err.message || '회원 탈퇴에 실패했습니다.');
    }
  };

  // ─────────── 등록/수정/삭제 실패 처리 ───────────
  // 세션 없음(서버 재시작, 세션 만료 등) -> 로그인 화면으로
  // 세션 있음 -> 권한 없음(403)이거나 다른 오류 -> 안내
  const handleWriteError = async (err, fallbackMessage) => {
    console.error(err);
    try {
      await getMe();
    }
    catch {   // 세션이 없을 때
      setUser(null);    // 화면도 비로그인 상태가 됨
      showToast('로그인이 필요합니다.', 'warning');
      navigate('/login', {replace:true, state: {from: location.pathname}});    // 어느 화면에 있었는지 state 남김
      return;
    }
    showToast(fallbackMessage, 'error');   // 세션이 있으면 fallbackMessage 출력.
  }

  // ─────────────────────────────────────────────
  // 등록/수정 후에는 fetchBooks()로 현재 정렬 기준으로 재정렬된 목록을 서버에서 다시 받아옴. 
  // 삭제 후에는 fetchBooks() 다시 하지 않고 (서버 재요청 안하기 위해) 
  // 서버가 돌려준 결과로 books state를 직접 업데이트. 삭제: prev.filter(...)
  // async이므로 안전성 위해 함수형 업데이트.
  // 함수형 업데이트: setBooks(값) 대신 setBooks(함수)로 하면 react로부터 '지금 최신 state'를 받아서 업데이트함.
  // ─────────────────────────────────────────────

  // 신규 등록 처리 -> 목록으로
  const handleCreateBook = async (newBookData) => {
    try {
      const createdBook = await createBook(newBookData);    // DB에 새 책 저장.
      // setBooks((prev) => [...prev, createdBook]);      // 맨 뒤에 새 책 추가하면 정렬 순서 깨짐
      await fetchBooks();     // fetchBooks() -> getBooks(sort) -> setBooks()
      navigate('/books', { replace: true }); // replace: 뒤로가기 했을 때 폼으로 안 돌아가게. 히스토리 스택에 폼 있던 거 지우고 /books만 넣음.
      showToast(`${createdBook.title} 도서가 등록되었습니다.`);
    } catch (err) {
      await handleWriteError(err, '도서 등록에 실패했습니다.'); 
    }
  };

  // 수정 처리 -> 상세로
  const handleUpdateBook = async (id, updatedFields) => {
    try {
      await updateBook(id, updatedFields);
      // setBooks((prev) =>
      //   prev.map((p) => (p.id === id ? updatedBook : p)) 
      // );
      await fetchBooks();   // 제목이 바뀌면 제목순 정렬 위치가 달라지므로 현재 정렬 기준으로 목록을 다시 받아옴
      navigate(`/books/${id}`, { replace: true });
      showToast('도서 정보가 수정되었습니다.');
    } catch (err) {
      await handleWriteError(err, '도서 정보 수정에 실패했습니다. 본인이 등록한 도서만 수정할 수 있어요.');
    }
  };

  // 삭제 처리 -> 목록으로
  const handleDeleteBook = async (id) => {
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((p) => p.id !== id)); 
      navigate('/books', { replace: true });
      showToast('도서가 삭제되었습니다.');
    } catch (err) {
      await handleWriteError(err, '도서 삭제에 실패했습니다. 본인이 등록한 도서만 삭제할 수 있어요.');
    }
  };

  // AI 표지 저장 후 -> 화면의 해당 책 표지만 바꾸기
  const handleCoverSaved = (id, imageSrc) => {
    setBooks((prev) =>
      prev.map((p) => (p.id === id ? { ...p, coverImageUrl: imageSrc } : p))
    );
  };

  // 주소의 id(문자열)로 books에서 책 찾기
  const findBook = (id) => books.find((book) => String(book.id) === String(id));


  // 화면 주소(URL)
  //   /                 홈
  //   /books            도서 목록
  //   /books/new        새 도서 등록  - 로그인 필요
  //   /books/:id        도서 상세   (예: /books/3)
  //   /books/:id/edit   도서 수정   (예: /books/3/edit)
  //   /login            로그인
  //   /signup           회원가입
  //   /profile          회원 정보 수정 및 탈퇴 - 로그인 필요

  return (
    <>
      <Sparkles />
      {/* Header 수정됨 */}
      <Header user={user} authChecked={authChecked} onLogout={handleLogout}/>
      {/* position + zIndex: 반짝이 장식보다 내용이 위에 오게 */}
      <Container maxWidth="lg" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
        <Routes>     {/* Routes: 하위 Route 중에 해당되는 것 하나만 골라서 화면에 보여줌 */}
          <Route path="/" element={<HomePage />} />       {/* Route: path(주소)에 따라 element(화면) 보여줌 */}
          <Route
            path="/books"
            element={<ListPage books={books} loading={loading} sort={sort} onSortChange={setSort} />}
          />
          <Route
            path="/books/new"
            element={
              // 로그인 필요하므로 RequireLogin으로 감쌈
              <RequireLogin user={user} authChecked={authChecked}>
                <CreatePage onSubmit={handleCreateBook} />
              </RequireLogin>
            }
          />
          <Route
            path="/books/:id"
            element={
              <DetailPage
                user={user}   // user 추가
                findBook={findBook}
                loading={loading}
                onDelete={handleDeleteBook}
                onCoverSaved={handleCoverSaved}
                onRated={fetchBooks}    // 별점 저장 후 목록 다시 받아오기 (별점 평균 갱신)
              />
            }
          />
          <Route
            path="/books/:id/edit"
            element={   // 로그인 필요
              <RequireLogin user={user} authChecked={authChecked}>
                <EditPage user={user} findBook={findBook} loading={loading} onSubmit={handleUpdateBook} />
              </RequireLogin>
            }
          />
          {/* 로그인/회원가입 화면 추가 */}
          <Route
            path="/login"
            element={<LoginPage user={user} authChecked={authChecked} onLogin={handleLogin} />}
          />
          <Route
            path="/signup"
            element={<SignupPage user={user} authChecked={authChecked} onSignup={handleSignup} />}
          />
          {/* 회원 정보 수정 및 탈퇴 화면 */}
          <Route
            path="/profile"
            element={
              <RequireLogin user={user} authChecked={authChecked} skipRedirect={skipLoginRedirect}>
                <ProfilePage
                  user={user}
                  onSubmit={handleUpdateProfile}
                  onDelete={handleDeleteAccount}
                />
              </RequireLogin>
            }
          />
          {/* 없는 주소로 들어오면 홈으로 */}
          <Route path="*" element={<Navigate to="/" replace />} />        {/* navigate(): 버튼 클릭 등 있어야, <Navigate/>: 그려지자마자 */}
        </Routes>
      </Container>

      {/* 성공/실패 알림 : 화면 아래 가운데에 3초 동안 표시 */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={closeToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={closeToast} severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}


// ───────────────── 상단 헤더 ─────────────────
// 로그인에 필요한 props 추가. user:회원 or null, authChecked:로그인 상태 확인 했는지, onLogout()
function Header({user, authChecked, onLogout}) {
  const navigate = useNavigate();      // 화면 이동 함수
  const { pathname } = useLocation();  // 지금 주소 (예: '/books/3')   // useLocation() 객체(지금 주소창에 뭐가 있는지)에서 pathname만 구조 분해 할당으로 꺼냄

  return (
    <AppBar position="sticky">
      <Toolbar>
        <Typography
          variant="h6"
          sx={{ flexGrow: 1, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: { xs: 18, sm: 22 }, color: GOLD_LIGHT }}
          onClick={() => navigate('/')}
        >
          AI 도서관리
        </Typography>
        <Button
          color="inherit"
          onClick={() => navigate('/')}
          sx={{ fontWeight: pathname === '/' ? 700 : 400, color: pathname === '/' ? GOLD_LIGHT : '#F3E9E4', whiteSpace: 'nowrap', minWidth: 0, px: { xs: 1, sm: 2 } }}   // 지금 화면이 홈이면 홈 버튼이 굵게 표시되게끔
        >
          홈
        </Button>
        <Button
          color="inherit"
          onClick={() => navigate('/books')}
          sx={{ fontWeight: pathname === '/books' ? 700 : 400, color: pathname === '/books' ? GOLD_LIGHT : '#F3E9E4', whiteSpace: 'nowrap', minWidth: 0, px: { xs: 1, sm: 2 } }}
        >
          도서 목록
        </Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/books/new')}
          sx={{ ml: 1, whiteSpace: 'nowrap', px: { xs: 1.5, sm: 2.5 }, bgcolor: GOLD, color: '#2A0A0F', '&:hover': { bgcolor: GOLD_LIGHT } }}
        >
          {/* 좁은 화면(모바일)에서는 '등록'만 보이게 */}
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>새 도서&nbsp;</Box>등록
        </Button>

        {/* 로그인 영역 */ }
        {authChecked && (
          user ? (
            <>
              <Button
                color="inherit"
                onClick={() => navigate('/profile')}
                sx={{
                  ml: 1,
                  fontWeight: pathname === '/profile' ? 700 : 500,
                  color: GOLD_LIGHT,
                  whiteSpace: 'nowrap',
                  minWidth: 0,
                  px: { xs: 1, sm: 2 },
                }}
              >
                {user.nickname}님
              </Button>
              <Button
                color="inherit"
                onClick={onLogout}
                sx={{ ml: 1, color: '#F3E9E4', whiteSpace: 'nowrap', minWidth: 0, px: { xs: 1, sm: 2 } }}
              >
                로그아웃
              </Button>
            </>
          ) : (
            <Button
              color="inherit"
              onClick={() => navigate('/login')}
              sx={{ ml: 1, fontWeight: pathname === '/login' ? 700 : 400, color: pathname === '/login' ? GOLD_LIGHT : '#F3E9E4', whiteSpace: 'nowrap', minWidth: 0, px: { xs: 1, sm: 2 } }}
            >
              로그인
            </Button>
          )
        )}
      </Toolbar>
    </AppBar>
  );
}


// ───────────────── 로딩 / 없는 책 ─────────────────
function Loading() {
  return (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <CircularProgress sx={{ color: GOLD }} />
    </Box>
  );
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <Typography sx={{ mb: 2, color: '#F3E9E4' }}>해당 도서를 찾을 수 없습니다.</Typography>
      <Button variant="contained" onClick={() => navigate('/books')}>
        도서 목록으로
      </Button>
    </Box>
  );
}


// ───────────────── 페이지들 ─────────────────
// 각 페이지는 주소에서 id를 꺼내고, 컴포넌트에 props로 넘겨주는 역할만 함

// 로그인 필요한 페이지를 위한 태그
// 로그인 안 했으면 /login으로 보내고 원래 가려던 주소(from)를 함께 넘겨서
// 로그인 성공 후 그 페이지로 돌아오게 함.
function RequireLogin({ user, authChecked, skipRedirect = false, children }) {     // children: 여는 태그와 닫는 태그 사이에 넣은 내용
  const location = useLocation();
  if (!authChecked) return <Loading />;        // 로그인 상태 체크하는 동안 로딩 띄움
  if (!user) {
    if (skipRedirect) return null;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;        // 로그인되어있다면 이 태그 안의 태그를 정상적으로 보여줌.
}

// 로그인 페이지
function LoginPage({user, authChecked, onLogin}) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/books';    // location.state.from(어디로 돌아갈지) 가져오는데 ? 붙여서 없으면 undefined 되게끔

  if (!authChecked) return <Loading />;
  if (user) return <Navigate to={from} replace />;    // 이미 로그인한 사람이면 replace=true(로그인 페이지 방문 기록 남기지 말고) 바로 내보냄

  return (
    <AuthForm
      mode="login"
      onSubmit={(fields) => onLogin(fields, from)}
      onSwitch={() => navigate('/signup', {state: location.state})}   // from 정보 유지
    />
  );
}

// 회원가입 페이지
function SignupPage({user, authChecked, onSignup}) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/books';

  if (!authChecked) return <Loading />;
  if (user) return <Navigate to={from} replace />;

  return (
    <AuthForm
      mode="signup"
      onSubmit={(fields) => onSignup(fields, from)}
      onSwitch={() => navigate('/login', { state: location.state})}
    />
  );
}

// 회원 정보 수정 및 탈퇴 페이지
function ProfilePage({ user, onSubmit, onDelete }) {
  const navigate = useNavigate();
  return (
    <ProfileForm
      user={user}
      onSubmit={onSubmit}
      onCancel={() => navigate('/books')}
      onDelete={onDelete}
    />
  );
}

function HomePage() {
  const navigate = useNavigate();
  return (
    <Home
      onGoList={() => navigate('/books')}          // 도서 목록 보기
      onGoCreate={() => navigate('/books/new')}    // 새 도서 등록
    />
  );
}

function ListPage({ books, loading, sort, onSortChange }) {
  const navigate = useNavigate();
  if (loading) return <Loading />;
  return (
    <BookList
      books={books}
      sort={sort}     // 현재 정렬 기준
      onSortChange={onSortChange}    // 정렬 기준 바꾸는 함수. setSort
      onSelectBook={(book) => navigate(`/books/${book.id}`)}
      onCreateClick={() => navigate('/books/new')}
    />
  );
}

function CreatePage({ onSubmit }) {
  const navigate = useNavigate();
  return (
    <BookForm
      initialBook={null}
      onSubmit={onSubmit}
      onCancel={() => navigate('/books')}
    />
  );
}

function DetailPage({ user, findBook, loading, onDelete, onCoverSaved, onRated }) {    // user 추가, onRated 추가
  const navigate = useNavigate();
  const { id } = useParams(); // 주소 '/books/3' 에서 '3'을 꺼냄
  const book = findBook(id);

  if (loading) return <Loading />;
  if (!book) return <NotFound />;

  // 작성자 본인인가?
  const isOwner = Boolean (user) && book.authorId === user.id;   // null일때도 false 되도록 Boolean 붙임

  return (
    <>
      <BookDetail
        book={book}
        canEdit={isOwner}    // 본인일 때만 수정/삭제 버튼 표시하도록
        onBack={() => navigate('/books')}
        onEdit={() => navigate(`/books/${book.id}/edit`)}
        onDelete={() => onDelete(book.id)}
      />
      {/* 별점 평균 보기 & 로그인 시 내 별점 남기기 */}
      <RatingBox book={book} user={user} onRated={onRated} />
      {isOwner && (      // 작성자 본인일 때만 AI 표지 저장 가능
        <CoverGenerator
          book={book}
          onSaved={(imageSrc) => onCoverSaved(book.id, imageSrc)}
        />
      )}
      <ReviewSection bookId={book.id} user={user} />
    </>
  );
}

function EditPage({ user, findBook, loading, onSubmit }) {   // user 추가
  const navigate = useNavigate();
  const { id } = useParams();
  const book = findBook(id);

  if (loading) return <Loading />;
  if (!book) return <NotFound />;

  if (book.authorId !== user?.id) return <Navigate to={`/books/${book.id}`} replace />;

  return (
    <BookForm
      initialBook={book}
      onSubmit={(fields) => onSubmit(book.id, fields)}
      onCancel={() => navigate(`/books/${book.id}`)}
    />
  );
}