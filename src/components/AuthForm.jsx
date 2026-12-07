import {useState} from "react";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";


export default function AuthForm({ mode, onSubmit, onSwitch }) {
    const isSignup = mode === 'signup';   // 회원가입 화면인지 (제목, 닉네임 칸, 버튼 글자가 달라짐)
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [nickname, setNickname] = useState('');

    // 입력칸 아래 빨간 에러 문구 (비어 있으면 에러 없음)
    const [errors, setErrors] = useState({ username: '', password: '', nickname: '' });

    // 제출: 유효성 검사 → 통과하면 부모(App)에게 입력값 전달
    const handleSubmit = (e) => {
        e.preventDefault();   // form 기본 동작(새로고침) 막기

        // 유효성 검사 (백엔드 User 엔티티 규칙과 동일)
        const newErrors = {
            // 아이디: 공백 금지, 4-20자
            username: !username.trim() ? '아이디를 입력해 주세요.'
                : username.trim().length < 4 || username.trim().length > 20 ? '아이디는 4-20자로 입력해 주세요.'
                    : '',
            // 비밀번호: 8-20자 (공백만 입력해도 0자라서 여기서 걸림)
            password: password.trim().length < 8 || password.trim().length > 20 ? '비밀번호는 8-20자로 입력해 주세요.' : '',
            // 닉네임: 회원가입일 때만 검사 (공백 금지, 20자 이하)
            nickname: isSignup
                ? (!nickname.trim() ? '닉네임을 입력해 주세요.'
                    : nickname.trim().length > 20 ? '닉네임은 20자 이하로 입력해 주세요.'
                        : '')
                : '',   // 로그인일 땐 검사 안 함
        };

        setErrors(newErrors);
        // 에러가 하나라도 있으면 전송하지 않음
        if (newErrors.username || newErrors.password || newErrors.nickname) return;
        // 앞뒤 공백을 지우고 부모에게 전달 (로그인일 때 nickname은 ''로 가지만 백엔드에서 무시)
        onSubmit({ username: username.trim(), password: password.trim(), nickname: nickname.trim() });
    }

    return (
        // component="form": Paper를 <form>으로 그려서 Enter로도 제출되게 함
        // noValidate: 브라우저 기본 검사 말풍선 대신 위의 직접 만든 검사를 사용
        <Paper component="form" onSubmit={handleSubmit} noValidate
               sx={{ maxWidth: 420, mx: 'auto', p: { xs: 3, md: 5 } }}>
            {/* 제목: mode에 따라 로그인 / 회원가입 */}
            <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
                {isSignup? '회원가입' : '로그인'}
            </Typography>

            <Stack spacing={2}>
                {/* 아이디 입력 */}
                <TextField
                    label="아이디"
                    required   // 라벨에 * 표시
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value.slice(0, 20)); // 20자 제한
                        setErrors((prev) => ({ ...prev, username: '' })); // 다시 입력하면 에러 지우기
                    }}
                    error={Boolean(errors.username)}   // 에러가 있으면 빨간 테두리
                    helperText={errors.username || (isSignup ? '4-20자' : '')}   // 에러 문구, 없으면 회원가입일 때 길이 안내
                    slotProps={{ htmlInput: { maxLength: 20 } }}   // 20자 넘어가면 입력 막기
                    fullWidth
                />

                {/* 비밀번호 입력 */}
                <TextField
                    label="비밀번호"
                    type="password"   // 입력한 글자를 ●●●로 가리기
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

                {/* 닉네임 입력: 회원가입일 때만 보임 (조건 && 화면) */}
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

                {/* 제출 버튼: type="submit"이라 누르면 form의 handleSubmit 실행 */}
                <Button type="submit" variant="contained" fullWidth size="large">
                    {isSignup? '가입하기' : '로그인'}
                </Button>
                {/* 전환 링크: 반대 화면으로 이동 (onSwitch는 괄호 없이 넘겨야 클릭할 때만 실행) */}
                <Button onClick={onSwitch} fullWidth>
                    {isSignup? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
                </Button>
            </Stack>
        </Paper>
    );

}
