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

// 리뷰 목록 - GET /books/{bookId}/reviews  (로그인 불필요)
export async function getReviews(bookId) {
    const response = await fetch(`${API_BASE_URL}/books/${bookId}/reviews`);
    if(!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json(); // 리뷰 배열 [{id, content, authorId, authorNickname, createdAt}]
}

// 리뷰 작성 - POST /books/{bookId}/reviews  (로그인 필요 → credentials)
export async function createReview(bookId, content) {
    const response = await fetch(`${API_BASE_URL}/books/${bookId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
    });

    if (!response.ok) {
        throw new Error(await parseError(response));
    }
    return response.json();
}

// 리뷰 삭제 - DELETE /reviews/{id}  (작성자 본인 → credentials, 204라 json() 없음)
export async function deleteReview(reviewId) {
    const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
        method: "DELETE",
        credentials: "include",
    });
}