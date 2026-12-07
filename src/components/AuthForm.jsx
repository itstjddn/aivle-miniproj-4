import {useState} from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

export default function AuthForm({ mode, onSubmit, onSwitch }) {
    const isSignup = mode === 'signup';
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [nickname, setNickname] = useState('');
    const [errors, setErrors] = useState({ username: '', password: '', nickname: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        const newErrors = {
            username: !username.trim() ? '아이디를 입력해 주세요.'
                : username.trim().length < 4 || username.trim().length > 20 ? '아이디는 4-20자로 입력해 주세요.'
                    : '',
            password: password.trim().length < 8 || password.trim().length > 20 ? '비밀번호는 8-20자로 입력해 주세요.' : '',
            nickname: isSignup
                ? (!nickname.trim() ? '닉네임을 입력해 주세요.'
                    : nickname.trim().length > 20 ? '닉네임은 20자 이하로 입력해 주세요.'
                        : '')
                : '',   // 로그인일 땐 검사 안 함
        };

        setErrors(newErrors);
        if (newErrors.username || newErrors.password || newErrors.nickname) return;
        onSubmit({ username: username.trim(), password: password.trim(), nickname: nickname.trim() });
    }

    return (
        <Paper component="form" onSubmit={handleSubmit} noValidate
               sx={{ maxWidth: 420, mx: 'auto', p: { xs: 3, md: 5 } }}>
            <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
                {isSignup? '회원가입' : '로그인'}
            </Typography>

            <Stack spacing={2}>
                <TextField
                    label="아이디"
                    required
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value.slice(0, 20));
                        setErrors((prev) => ({ ...prev, username: '' }));
                    }}
                    error={Boolean(errors.username)}
                    helperText={errors.username || (isSignup ? '4-20자' : '')}
                    slotProps={{ htmlInput: { maxLength: 20 } }}
                    fullWidth
                />

                <TextField
                    label="비밀번호"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value.slice(0, 20));
                        setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    error={Boolean(errors.password)}
                    helperText={errors.password || (isSignup ? '8-20자' : '')}
                    slotProps={{ htmlInput: { maxLength: 20 } }}
                    fullWidth
                />

                {isSignup && (
                    <TextField
                        label="닉네임"
                        required
                        value={nickname}
                        onChange={(e) => {
                            setNickname(e.target.value.slice(0, 20));
                            setErrors((prev) => ({ ...prev, nickname: '' }));
                        }}
                        error={Boolean(errors.nickname)}
                        helperText={errors.nickname || (isSignup ? '20자 이하' : '')}
                        slotProps={{ htmlInput: { maxLength: 20 } }}
                        fullWidth
                    />
                )}

                <Button type="submit" variant="contained" fullWidth size="large">
                    {isSignup? '가입하기' : '로그인'}
                </Button>
                <Button onClick={onSwitch} fullWidth>
                    {isSignup? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
                </Button>
            </Stack>
        </Paper>
    );

}