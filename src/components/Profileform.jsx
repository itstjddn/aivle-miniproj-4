import { useState } from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Divider from "@mui/material/Divider";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";

export default function ProfileForm({ user, onSubmit, onCancel, onDelete }) {
    const [nickname, setNickname] = useState(user?.nickname || '');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({ nickname: '', password: '' });

    // 회원 탈퇴용 상태
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        const trimmedNickname = nickname.trim();
        const trimmedPassword = password.trim();

        const newErrors = {
            nickname: !trimmedNickname
                ? '닉네임을 입력해 주세요.'
                : trimmedNickname.length > 20
                    ? '닉네임은 20자 이하로 입력해 주세요.'
                    : '',
            password: trimmedPassword && (trimmedPassword.length < 8 || trimmedPassword.length > 20)
                ? '비밀번호는 8-20자로 입력해 주세요.'
                : '',
        };

        setErrors(newErrors);
        if (newErrors.nickname || newErrors.password) return;

        onSubmit({ nickname: trimmedNickname, password: trimmedPassword });
    };

    // 회원 탈퇴 버튼 클릭 시: 기존 비밀번호 입력 여부 확인 후 안내창 열기
    const handleOpenDeleteConfirm = () => {
        if (!deletePassword.trim()) {
            setDeleteError('탈퇴를 위해 기존 비밀번호를 입력해 주세요.');
            return;
        }
        setDeleteError('');
        setConfirmOpen(true);
    };

    // 안내창에서 최종 확인 클릭 시 탈퇴 실행
    const handleConfirmDelete = () => {
        setConfirmOpen(false);
        onDelete({ password: deletePassword.trim() });
    };

    return (
        <Paper
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{ maxWidth: 420, mx: 'auto', p: { xs: 3, md: 5 } }}
        >
            <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
                회원 정보 수정
            </Typography>

            <Stack spacing={2}>
                {/* 아이디는 수정 불가 (확인용) */}
                <TextField
                    label="아이디"
                    value={user?.username || ''}
                    disabled
                    helperText="아이디는 변경할 수 없습니다."
                    fullWidth
                />

                {/* 닉네임 수정 */}
                <TextField
                    label="닉네임"
                    required
                    value={nickname}
                    onChange={(e) => {
                        setNickname(e.target.value.slice(0, 20));
                        setErrors((prev) => ({ ...prev, nickname: '' }));
                    }}
                    error={Boolean(errors.nickname)}
                    helperText={errors.nickname || '20자 이하'}
                    slotProps={{ htmlInput: { maxLength: 20 } }}
                    fullWidth
                />

                {/* 새 비밀번호 수정 (선택) */}
                <TextField
                    label="새 비밀번호"
                    type="password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value.slice(0, 20));
                        setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    error={Boolean(errors.password)}
                    helperText={errors.password || '변경할 때만 입력 (8-20자)'}
                    slotProps={{ htmlInput: { maxLength: 20 } }}
                    fullWidth
                />

                <Button type="submit" variant="contained" fullWidth size="large">
                    저장하기
                </Button>
                <Button onClick={onCancel} fullWidth>
                    취소
                </Button>
            </Stack>

            {/* ───────── 회원 탈퇴 영역 ───────── */}
            <Divider sx={{ my: 3 }} />

            <Stack spacing={2}>
                <Typography variant="subtitle1" color="error" sx={{ fontWeight: 600 }}>
                    회원 탈퇴
                </Typography>
                <TextField
                    label="기존 비밀번호"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => {
                        setDeletePassword(e.target.value.slice(0, 20));
                        setDeleteError('');
                    }}
                    error={Boolean(deleteError)}
                    helperText={deleteError || '탈퇴하려면 현재 비밀번호를 입력해 주세요.'}
                    slotProps={{ htmlInput: { maxLength: 20 } }}
                    fullWidth
                />
                <Button
                    variant="outlined"
                    color="error"
                    onClick={handleOpenDeleteConfirm}
                    fullWidth
                >
                    회원 탈퇴
                </Button>
            </Stack>

            {/* 탈퇴 확인 안내 팝업 */}
            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                <DialogTitle>회원 탈퇴</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        회원 탈퇴를 진행하시겠습니까?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>취소</Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained">
                        탈퇴하기
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}