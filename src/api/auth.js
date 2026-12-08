// 백엔드 Spring Boot 서버 기본 주소
const API_BASE_URL = "http://localhost:8080";

// HTTP 응답이 실패(status 400, 401, 409 등)일 때 백엔드가 보낸 에러 메시지를 꺼내는 함수
async function parseError(response) {
    try {
        const data = await response.json();
        // GlobalExceptionHandler에서 {"message": "..."} 형태로 내려준 경우
        if (data.message) {
            return data.message;
        }
        // MethodArgumentNotValidException처럼 {"필드명": "검증메시지"} 형태로 내려준 경우
        const fieldMessages = Object.values(data);
        if (fieldMessages.length > 0) {
            return fieldMessages.join(", ");
        }
    } catch (e) {
        // 응답 본문이 JSON이 아니거나 비어 있는 경우(예: 빈 401 응답) 아래 기본 문구로 진행
    }
    return `요청 처리에 실패했습니다. (상태 코드: ${response.status})`;
}

// 회원가입 요청 (POST /auth/signup)
// username, password, nickname을 JSON으로 보내고 생성된 회원 정보를 받음
export async function signup({ username, password, nickname }) {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // 세션 쿠키(JSESSIONID)를 함께 주고받기 위해 필수
        body: JSON.stringify({ username, password, nickname }),
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json();
}

// 로그인 요청 (POST /auth/login)
// 성공 시 백엔드에서 세션을 만들고 JSESSIONID 쿠키를 내려주며, 로그인한 회원 정보를 반환함
export async function login({ username, password }) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json();
}

// 로그아웃 요청 (POST /auth/logout)
// 백엔드에서 현재 세션을 무효화하며, 성공 시 보통 204 No Content를 반환함
export async function logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
    });

    if (!response.ok && response.status !== 204) {
        throw new Error(await parseError(response));
    }
}

// 현재 로그인된 내 정보 조회 (GET /auth/me)
// 페이지 새로고침이나 앱 첫 실행 시 세션이 살아 있는지 확인하는 용도
export async function getMe() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json();
}

// 내 정보 수정 요청 (PATCH /auth/me)
// nickname과 변경할 password(변경 시에만 입력)를 보내고 수정된 회원 정보를 반환함
export async function updateMe({ nickname, password }) {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nickname, password }),
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json();
}

// 회원 탈퇴 요청 (DELETE /auth/me)
// 기존 비밀번호를 JSON으로 보내 검증 후 탈퇴 처리함 (성공 시 204 No Content)
export async function deleteMe({ password }) {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
    });

    if (!response.ok && response.status !== 204) {
        throw new Error(await parseError(response));
    }
}