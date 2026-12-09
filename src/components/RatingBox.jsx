import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { getMyRating, rateBook, cancelRating } from '../api/rating';

export default function RatingBox( {book, user, onRated} ) {
  const navigate = useNavigate();
  const location = useLocation();
  const [myScore, setMyScore] = useState(null);   // 내가 남긴 별점 (안 남겼으면 null)
  const [saving, setSaving] = useState(false);    // 저장 중이면 별 클릭 막기
  const [error, setError] = useState('');

  // 로그인 시 별점 불러오기. 책 바뀌거나 로그인 상태 바뀔 때마다
  useEffect( () => {
    if (!user) return;
    getMyRating(book.id)
        .then((score) => setMyScore(score))
        .catch(() => setMyScore(null));
  }, [book.id, user]);

  // 별을 눌렀을 때
  const handleChange = async (event, newValue) => {
    try {
        setSaving(true);   // disabled={saving} 돼서 별점 저장 중에 다시 못 누르게 됨. 연타 방지
        setError('');
        const result = newValue===null   // 남긴 별점 또 누르면(취소) null이 됨
            ? await cancelRating(book.id)
            : await rateBook(book.id, newValue);
        setMyScore(result.myScore);
        await onRated();      // 목록 다시 받아와서 별점 평균/인원수 갱신, 별점순 정렬 시 위치도 갱신
    } catch (err) {
        console.error(err);
        if (err.status === 401) {
            setError(err.status === 401 ? '로그인이 필요합니다. 다시 로그인해주세요.' : err.message);
        }
        else if (err.status >= 500) {
            setError('별점을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
        } else {
            setError(err.message);
        }
    } finally {
        setSaving(false);
    }
  };

  const average = book.ratingAverage ?? 0;
  const count = book.ratingCount ?? 0; 

  return (
    <Paper sx={{ p: { xs: 3, md: 4 }, mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
        별점
      </Typography>

      {/* 평균 별점. readOnly(못누름), 0.1 단위로 뜸 */}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
        <Rating value={average} precision={0.1} readOnly />
        {count > 0 ? (
          <Typography variant="body1">
            <b>{average.toFixed(1)}</b>
            <Typography component="span" variant="body2" color="text.secondary"> ({count}명 평가)</Typography>
          </Typography>
        ) : (
          <Typography variant="body2" color="text.secondary">아직 별점이 없어요</Typography>
        )}
      </Stack>

      {/* 내 별점: 로그인해야만 남길 수 있음 */}
      {user ? (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>내 별점</Typography>
          <Rating
            value={myScore}
            precision={0.5}        // 0.5점 단위
            onChange={handleChange}
            disabled={saving}
          />
          <Typography variant="body2" color="text.primary">
            {myScore ? `${myScore.toFixed(1)}점` : '별을 눌러 평가해 주세요!'}
            {myScore && (
              <>
                <Box component="span" sx={{ color: 'text.secondary', mx: 0.75 }}>|</Box>
                <Link
                  component="button"                                     // 눌리는 버튼이지만 생긴 건 글자
                  underline="none"
                  color="text.secondary"
                  onClick={() => { if (!saving) handleChange(null, null); }}   // 저장 중엔 무시
                  sx={{ font: 'inherit', verticalAlign: 'baseline', '&:hover': { color: 'text.primary' } }}
                >
                  취소
                </Link>
              </>
            )}
          </Typography>
        </Stack>
      ) : (
        <Button
          variant="outlined"
          onClick={() => navigate('/login', { state: { from: location.pathname } })}   // 로그인 후 이 책으로 돌아오도록
        >
          로그인하고 별점 남기기
        </Button>
      )}

      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
    </Paper>
  );

}