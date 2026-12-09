import {useEffect, useState} from "react";
import {createReview, deleteReview, getReviews} from "../api/review.js";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";

export default function ReviewSection({ bookId, user }) {

    const [reviews, setReviews] = useState([]);  // 리뷰 목록
    const [content, setContent] = useState(''); // 입력창 내용
    const [error,setError] = useState('');      // 에러 문구

    // 처음 + bookId가 바뀔 때 목록 불러오기
    useEffect(() => {
        getReviews(bookId)
            .then((data) => setReviews(data))
            .catch((e) => setError(e.message));
    }, [bookId]);

    // 등록: 저장된 리뷰를 목록 맨 앞에 추가 (최신순)
    const handleSubmit = async () => {
        try {
            const saved = await createReview(bookId, content);
            setReviews([saved, ...reviews]);
            setContent('');
            setError('');
        } catch (e) {
            setError(e.message); // 400·401 백엔드 문구
        }
    }

    // 삭제: 확인 후 해당 id만 목록에서 제거
    const handleDelete = async (id) => {
        if(!window.confirm('리뷰를 삭제할까요?')) return;
        try {
            await deleteReview(id);
            setReviews(reviews.filter((r) => r.id !== id));
        } catch (e) {
            setError(e.message);
        }
    }

    return (
        <Paper sx={{ p: { xs: 3, md: 4 }, mt: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'secondary.main' }}>
                리뷰 ({reviews.length})
            </Typography>

            {/* 로그인했을 때만 입력창 */}
            {user ? (
                <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: 'flex-start' }}>
                    <TextField
                        size="small"
                        fullWidth
                        placeholder="리뷰를 입력하세요 (200자 이내)"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        slotProps={{ htmlInput: {maxLength: 200 } }}
                        helperText={`${content.length} / 200`}          // 글자 수 제한 (200자)
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleSubmit();
                        }}                                              // 엔터키로도 리뷰 등록
                    />
                    <Button
                        variant="contained"
                        color="secondary"
                        onClick={handleSubmit}
                        sx={{ flexShrink: 0, whiteSpace: 'nowrap', px: 3 }}   // 찌그러지지 않게, 한 줄로, 좌우 여백
                    >
                        등록
                    </Button>
                </Stack>
            ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    로그인 후 리뷰를 작성할 수 있습니다.
                </Typography>
            )}

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {reviews.length === 0 && (
                <Typography variant="body2" color="text.secondary">아직 리뷰가 없습니다.</Typography>
            )}

            {/* 리뷰 목록: 리뷰 사이에 구분선 */}
            <Stack divider={<Divider />} spacing={1.5}>
                {reviews.map((r) => (
                    <Stack key={r.id} direction="row" sx={{ alignItems: 'flex-start' }}>
                        <Stack sx={{ flexGrow: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                                {r.authorNickname}{' '}
                                <Typography component="span" variant="caption" color="text.secondary">
                                    {r.createdAt}
                                </Typography>
                            </Typography>
                            <Typography variant="body2">{r.content}</Typography>
                        </Stack>
                        {/* 본인 리뷰만 삭제 버튼 */}
                        {user && r.authorId === user.id && (
                            <Button size="small" color="error" onClick={() => handleDelete(r.id)}>
                                삭제
                            </Button>
                        )}
                    </Stack>
                ))}
            </Stack>
        </Paper>
    );
}

